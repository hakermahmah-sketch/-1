/**
 * المنسق العام لتطبيق قدراتي (Router, Modals, Toasts, Hidden Admin Route)
 */
window.App = (function () {
  const mainEl = document.getElementById('appMain');
  const modalBackdrop = document.getElementById('modalBackdrop');
  const modalTitle = document.getElementById('modalTitle');
  const modalBody = document.getElementById('modalBody');
  const modalCloseBtn = document.getElementById('modalCloseBtn');
  const toastContainer = document.getElementById('toastContainer');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');

  function toast(message, type = 'info') {
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = message;
    toastContainer.appendChild(el);
    setTimeout(() => {
      el.remove();
    }, 3800);
  }

  function openModal(title, html) {
    modalTitle.textContent = title;
    modalBody.innerHTML = html;
    modalBackdrop.hidden = false;
  }

  function closeModal() {
    modalBackdrop.hidden = true;
    modalBody.innerHTML = '';
  }

  function setActiveNav(route) {
    document.querySelectorAll('[data-nav]').forEach((el) => {
      el.classList.toggle('active', el.dataset.nav === route);
    });
    mobileDrawer.classList.remove('open');
  }

  function refreshUserBadge() {
    const container = document.getElementById('userBadgeContainer');
    const user = window.StorageService.getCurrentUser();
    if (!container) return;
    if (user) {
      container.innerHTML = `
        <button type="button" class="user-pill" id="userBadgeBtn" title="بيانات الطالب">
          <span class="user-pill-dot"></span>
          <span>${user.name}</span>
        </button>
      `;
      document.getElementById('userBadgeBtn').addEventListener('click', () => {
        window.UIHome.openStudentAuthModal();
      });
    } else {
      container.innerHTML = `
        <button type="button" class="btn btn-outline btn-sm" id="userBadgeBtn">دخول الطالب</button>
      `;
      document.getElementById('userBadgeBtn').addEventListener('click', () => {
        window.UIHome.openStudentAuthModal();
      });
    }
  }

  function isHiddenAdminLocation() {
    const path = (window.location.pathname || '').replace(/\/+$/, '').toLowerCase();
    const hash = (window.location.hash || '').toLowerCase();
    return path.endsWith('/admin-login') || hash === '#admin-login' || hash === '#/admin-login';
  }

  function navigate(route) {
    window.UITest.clearTimer();
    setActiveNav(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (route === 'admin-login') {
      setActiveNav('');
      window.UIAdmin.renderAdminRoute(mainEl);
      return;
    }

    // عند الانتقال لأي صفحة عامة أثناء الوقوف على مسار /admin-login نحافظ على مسار المشروع (مثل /sketch/)
    const cleanPath = (window.location.pathname || '').replace(/\/+$/, '');
    if (cleanPath.toLowerCase().endsWith('/admin-login') && window.history && window.history.replaceState) {
      const basePath = cleanPath.replace(/\/admin-login$/i, '/') || '/';
      window.history.replaceState({}, '', basePath);
    }
    if (isHiddenAdminLocation() && window.history && window.history.replaceState) {
      window.history.replaceState({}, '', window.location.pathname + window.location.search);
    }

    if (route === 'history') {
      window.UIHome.renderHistory(mainEl);
    } else {
      window.UIHome.renderHome(mainEl);
    }
  }

  function startNewTestFlow() {
    window.UIHome.openStartTestModal();
  }

  function launchTest(user, track) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setActiveNav('');
    const session = window.TestEngine.createNewTestSession(user, track);
    window.UITest.startTestRunner(mainEl, session);
  }

  function bindEvents() {
    document.querySelectorAll('[data-nav]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        navigate(el.dataset.nav);
      });
    });

    document.getElementById('navStartBtn').addEventListener('click', startNewTestFlow);
    document.getElementById('mobileStartBtn').addEventListener('click', () => {
      mobileDrawer.classList.remove('open');
      startNewTestFlow();
    });

    mobileMenuBtn.addEventListener('click', () => {
      mobileDrawer.classList.toggle('open');
    });

    modalCloseBtn.addEventListener('click', closeModal);
    modalBackdrop.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) closeModal();
    });

    window.addEventListener('hashchange', () => {
      if (isHiddenAdminLocation()) navigate('admin-login');
    });
  }

  function init() {
    bindEvents();
    refreshUserBadge();
    const yearEl = document.getElementById('footerYear');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    if (isHiddenAdminLocation()) {
      navigate('admin-login');
    } else {
      navigate('home');
    }
  }

  document.addEventListener('DOMContentLoaded', init);

  return {
    navigate,
    startNewTestFlow,
    launchTest,
    refreshUserBadge,
    openModal,
    closeModal,
    toast
  };
})();
