/**
 * طبقة التخزين المحلي (LocalStorage Persistence Layer)
 * مصممة ببنية نظيفة يسهل استبدالها مستقبلاً بـ Firebase Firestore.
 */
window.StorageService = (function () {
  const KEYS = {
    USERS: 'qudurat_v2_users',
    CURRENT_USER: 'qudurat_v2_current_user',
    QUESTIONS: 'qudurat_v2_questions',
    TESTS: 'qudurat_v2_tests',
    SETTINGS: 'qudurat_v2_settings',
    ADMIN_AUTH: 'qudurat_v2_admin_auth'
  };

  const DEFAULT_SETTINGS = {
    sectionsCount: 5,
    questionsPerSection: 24,
    sectionDurationMinutes: 25,
    totalQuestions: 120,
    totalDurationMinutes: 125,
    autoRenewEnabled: true,
    adminPasscode: 'admin1234'
  };

  function readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function writeJson(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function init() {
    if (!localStorage.getItem(KEYS.QUESTIONS)) {
      const seed = Array.isArray(window.QUDURAT_SEED_QUESTIONS)
        ? window.QUDURAT_SEED_QUESTIONS.slice()
        : [];
      const seenTexts = new Set(seed.map((q) => q.question));
      const quantCount = seed.filter((q) => q.section === 'quant').length;
      const verbalCount = seed.filter((q) => q.section === 'verbal').length;

      if (window.QuduratAutoGenerator) {
        const needQ = Math.max(0, 60 - quantCount);
        const needV = Math.max(0, 92 - verbalCount);
        const generated = window.QuduratAutoGenerator.generateMixedBatch(needQ, needV, seenTexts);
        seed.push(...generated);
      }
      writeJson(KEYS.QUESTIONS, seed);
    }
    if (!localStorage.getItem(KEYS.USERS)) {
      writeJson(KEYS.USERS, []);
    }
    if (!localStorage.getItem(KEYS.TESTS)) {
      writeJson(KEYS.TESTS, []);
    }
    if (!localStorage.getItem(KEYS.SETTINGS)) {
      writeJson(KEYS.SETTINGS, DEFAULT_SETTINGS);
    }
  }

  // Settings
  function getSettings() {
    return Object.assign({}, DEFAULT_SETTINGS, readJson(KEYS.SETTINGS, {}));
  }

  function updateSettings(patch) {
    const next = Object.assign({}, getSettings(), patch);
    writeJson(KEYS.SETTINGS, next);
    return next;
  }

  // Users
  function getUsers() {
    return readJson(KEYS.USERS, []);
  }

  function getCurrentUser() {
    const id = localStorage.getItem(KEYS.CURRENT_USER);
    if (!id) return null;
    return getUsers().find((u) => u.id === id) || null;
  }

  function upsertUser({ name, phone, email, track }) {
    const cleanPhone = (phone || '').trim();
    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanName = (name || '').trim();
    const users = getUsers();

    let existing = users.find(
      (u) =>
        (cleanPhone && u.phone === cleanPhone) ||
        (cleanEmail && u.email === cleanEmail) ||
        (!cleanPhone && !cleanEmail && cleanName && u.name === cleanName)
    );

    if (existing) {
      if (cleanName) existing.name = cleanName;
      if (cleanEmail) existing.email = cleanEmail;
      if (cleanPhone) existing.phone = cleanPhone;
      if (track) existing.track = track;
    } else {
      existing = {
        id: 'usr-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6),
        name: cleanName || 'طالب قدراتي',
        phone: cleanPhone,
        email: cleanEmail,
        track: track || 'science',
        seenQuestionIds: [],
        createdAt: new Date().toISOString()
      };
      users.unshift(existing);
    }

    writeJson(KEYS.USERS, users);
    localStorage.setItem(KEYS.CURRENT_USER, existing.id);
    return existing;
  }

  function logoutUser() {
    localStorage.removeItem(KEYS.CURRENT_USER);
  }

  function updateUser(userId, updater) {
    const users = getUsers();
    const idx = users.findIndex((u) => u.id === userId);
    if (idx === -1) return null;
    users[idx] = typeof updater === 'function' ? updater(users[idx]) : Object.assign({}, users[idx], updater);
    writeJson(KEYS.USERS, users);
    return users[idx];
  }

  function markQuestionsSeen(userId, questionIds) {
    if (!userId || !questionIds.length) return;
    updateUser(userId, (u) => {
      const seen = new Set(u.seenQuestionIds || []);
      questionIds.forEach((id) => seen.add(id));
      return Object.assign({}, u, { seenQuestionIds: Array.from(seen) });
    });
  }

  // Questions
  function getQuestions() {
    return readJson(KEYS.QUESTIONS, []);
  }

  function saveQuestions(list) {
    writeJson(KEYS.QUESTIONS, list);
    return list;
  }

  function addQuestion(q) {
    const list = getQuestions();
    const newQ = Object.assign(
      {
        id: 'q-adm-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 5),
        createdAt: new Date().toISOString()
      },
      q
    );
    list.unshift(newQ);
    saveQuestions(list);
    return newQ;
  }

  function updateQuestion(id, patch) {
    const list = getQuestions();
    const idx = list.findIndex((q) => q.id === id);
    if (idx === -1) return null;
    list[idx] = Object.assign({}, list[idx], patch);
    saveQuestions(list);
    return list[idx];
  }

  function deleteQuestion(id) {
    const list = getQuestions().filter((q) => q.id !== id);
    saveQuestions(list);
  }

  function appendAutoGeneratedQuestions(quantCount, verbalCount) {
    if (!window.QuduratAutoGenerator) return [];
    const current = getQuestions();
    const seenTexts = new Set(current.map((q) => q.question));
    const generated = window.QuduratAutoGenerator.generateMixedBatch(quantCount, verbalCount, seenTexts);
    const next = [...generated, ...current];
    saveQuestions(next);
    return generated;
  }

  // Tests History
  function getTests() {
    return readJson(KEYS.TESTS, []);
  }

  function getUserTests(userId) {
    return getTests().filter((t) => t.userId === userId);
  }

  function saveTestResult(result) {
    const list = getTests();
    list.unshift(result);
    writeJson(KEYS.TESTS, list);
    return result;
  }

  // Admin auth session
  function isAdminAuthenticated() {
    return sessionStorage.getItem(KEYS.ADMIN_AUTH) === '1';
  }

  function authenticateAdmin(passcode) {
    const ok = String(passcode || '') === String(getSettings().adminPasscode);
    if (ok) sessionStorage.setItem(KEYS.ADMIN_AUTH, '1');
    return ok;
  }

  function logoutAdmin() {
    sessionStorage.removeItem(KEYS.ADMIN_AUTH);
  }

  function resetAllDemoData() {
    Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
    init();
  }

  init();

  return {
    getSettings,
    updateSettings,
    getUsers,
    getCurrentUser,
    upsertUser,
    logoutUser,
    markQuestionsSeen,
    getQuestions,
    saveQuestions,
    addQuestion,
    updateQuestion,
    deleteQuestion,
    appendAutoGeneratedQuestions,
    getTests,
    getUserTests,
    saveTestResult,
    isAdminAuthenticated,
    authenticateAdmin,
    logoutAdmin,
    resetAllDemoData
  };
})();
