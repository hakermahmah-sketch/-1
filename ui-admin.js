/**
 * لوحة الإدارة المخفية (Hidden Admin Login & Dashboard)
 * لا تظهر لأي زائر، ولا يتم الوصول إليها إلا عبر الرابط المخفي /admin-login وبعد تسجيل الدخول.
 */
window.UIAdmin = (function () {
  const QUANT_CATS = ['الحساب والجبر', 'الأنماط العددية', 'الهندسة', 'المسائل اللفظية والنسب', 'المقارنات الكمية'];
  const VERBAL_CATS = ['التناظر اللفظي', 'إكمال الجمل', 'استيعاب المقروء', 'الخطأ السياقي'];

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatDateShort(iso) {
    try {
      return new Date(iso).toLocaleDateString('ar-SA', { year: 'numeric', month: 'short', day: 'numeric' });
    } catch (e) {
      return iso;
    }
  }

  function renderAdminLogin(container) {
    container.innerHTML = `
      <div class="container" style="max-width:460px; padding-top:56px;">
        <div class="card">
          <div style="text-align:center; margin-bottom:20px;">
            <div class="feature-icon" style="margin:0 auto 12px;">🔐</div>
            <h1 style="margin:0 0 6px; font-size:1.45rem; color:var(--blue-900);">تسجيل دخول المدير</h1>
            <p class="text-muted" style="margin:0; font-size:0.9rem;">منطقة مخصصة لإدارة المنصة وبنك الأسئلة فقط.</p>
          </div>
          <form id="adminLoginForm">
            <div class="form-group">
              <label class="form-label" for="adminPassInput">رمز مرور المدير</label>
              <input class="form-control" id="adminPassInput" type="password" dir="ltr" required placeholder="••••••••" autocomplete="current-password" />
            </div>
            <button type="submit" class="btn btn-primary btn-block">تسجيل الدخول</button>
          </form>
        </div>
      </div>
    `;

    document.getElementById('adminLoginForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const val = document.getElementById('adminPassInput').value;
      if (window.StorageService.authenticateAdmin(val)) {
        window.App.toast('تم تسجيل الدخول إلى لوحة الإدارة بنجاح', 'success');
        renderDashboard(container);
      } else {
        window.App.toast('رمز المرور غير صحيح', 'error');
      }
    });
  }

  function renderAdminRoute(container) {
    if (!window.StorageService.isAdminAuthenticated()) {
      renderAdminLogin(container);
      return;
    }
    renderDashboard(container);
  }

  function renderDashboard(container) {
    let activeTab = 'questions'; // questions | users | settings
    let qFilterSection = 'all';
    let qSearch = '';

    function draw() {
      const questions = window.StorageService.getQuestions();
      const users = window.StorageService.getUsers();
      const tests = window.StorageService.getTests();
      const settings = window.StorageService.getSettings();

      const quantCount = questions.filter((q) => q.section === 'quant').length;
      const verbalCount = questions.filter((q) => q.section === 'verbal').length;
      const scienceTests = tests.filter((t) => t.track !== 'literary').length;
      const literaryTests = tests.filter((t) => t.track === 'literary').length;

      container.innerHTML = `
        <div class="container">
          <div class="page-header-bar" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px;">
            <div>
              <h1>لوحة تحكم المدير</h1>
              <p>إدارة بنك الأسئلة، التجديد التلقائي، ومتابعة الطلاب والاختبارات.</p>
            </div>
            <button type="button" class="btn btn-danger-outline btn-sm" id="adminLogoutBtn">تسجيل خروج المدير</button>
          </div>

          <div class="stats-row-4">
            <div class="kpi-card">
              <div class="kpi-label">إجمالي بنك الأسئلة</div>
              <div class="kpi-val">${questions.length}</div>
              <div class="text-muted" style="font-size:0.82rem;">كمي: ${quantCount} • لفظي: ${verbalCount}</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-label">الطلاب المسجلون</div>
              <div class="kpi-val">${users.length}</div>
              <div class="text-muted" style="font-size:0.82rem;">حسابات محفوظة</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-label">الاختبارات المكتملة</div>
              <div class="kpi-val">${tests.length}</div>
              <div class="text-muted" style="font-size:0.82rem;">علمي: ${scienceTests} • أدبي: ${literaryTests}</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-label">التجديد التلقائي</div>
              <div class="kpi-val" style="font-size:1.15rem; color:${settings.autoRenewEnabled ? 'var(--success)' : 'var(--warning)'};">
                ${settings.autoRenewEnabled ? 'مفعّل تلقائياً' : 'متوقف'}
              </div>
              <div class="text-muted" style="font-size:0.82rem;">5 أقسام × 24 سؤال (120)</div>
            </div>
          </div>

          <div class="admin-tabs">
            <button type="button" class="tab-btn ${activeTab === 'questions' ? 'active' : ''}" data-tab="questions">📚 بنك الأسئلة والتجديد التلقائي</button>
            <button type="button" class="tab-btn ${activeTab === 'users' ? 'active' : ''}" data-tab="users">👥 الطلاب والنتائج</button>
            <button type="button" class="tab-btn ${activeTab === 'settings' ? 'active' : ''}" data-tab="settings">⚙️ إعدادات الاختبار والمدير</button>
          </div>

          <div id="adminTabBody"></div>
        </div>
      `;

      document.getElementById('adminLogoutBtn').addEventListener('click', () => {
        window.StorageService.logoutAdmin();
        window.App.toast('تم تسجيل خروج المدير');
        renderAdminLogin(container);
      });

      container.querySelectorAll('[data-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeTab = btn.dataset.tab;
          draw();
        });
      });

      const tabBody = document.getElementById('adminTabBody');
      if (activeTab === 'questions') renderQuestionsTab(tabBody, questions, settings);
      else if (activeTab === 'users') renderUsersTab(tabBody, users, tests);
      else renderSettingsTab(tabBody, settings);
    }

    function renderQuestionsTab(el, questions, settings) {
      const filtered = questions.filter((q) => {
        if (qFilterSection === 'quant' && q.section !== 'quant') return false;
        if (qFilterSection === 'verbal' && q.section !== 'verbal') return false;
        if (qFilterSection === 'auto' && !q.isAutoGenerated) return false;
        if (qSearch) {
          const s = qSearch.toLowerCase();
          return (
            (q.question || '').toLowerCase().includes(s) ||
            (q.category || '').toLowerCase().includes(s)
          );
        }
        return true;
      });

      el.innerHTML = `
        <div class="card mb-2" style="background: var(--blue-50); border-color: var(--border-blue);">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:14px;">
            <div>
              <h3 style="margin:0 0 4px; color:var(--blue-900);">🔄 نظام التجديد التلقائي لبنك الأسئلة</h3>
              <p style="margin:0; font-size:0.88rem; color:var(--text-secondary);">
                يولّد تلقائياً أسئلة قدرات جديدة مع كل اختبار لضمان عدم تكرار الأسئلة عبر الـ 120 سؤالاً.
              </p>
            </div>
            <div style="display:flex; gap:10px; align-items:center; flex-wrap:wrap;">
              <label class="toggle-switch">
                <input type="checkbox" id="autoRenewCheckbox" ${settings.autoRenewEnabled ? 'checked' : ''} />
                <span>تفعيل التجديد التلقائي</span>
              </label>
              <button type="button" class="btn btn-primary btn-sm" id="autoGenerateNowBtn">
                ⚡ توليد 10 أسئلة جديدة الآن
              </button>
            </div>
          </div>
        </div>

        <div class="card mb-2">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; margin-bottom:14px;">
            <h3 style="margin:0; color:var(--blue-900);">إضافة أو تحديث الأسئلة</h3>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button type="button" class="btn btn-primary btn-sm" id="openAddQuestionModalBtn">+ إضافة سؤال جديد</button>
              <button type="button" class="btn btn-outline btn-sm" id="importJsonBtn">استيراد JSON</button>
              <button type="button" class="btn btn-outline btn-sm" id="exportJsonBtn">تصدير البنك JSON</button>
            </div>
          </div>

          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px;">
            <div class="filter-pills" style="margin:0;">
              <button type="button" class="tab-btn ${qFilterSection === 'all' ? 'active' : ''}" data-qfilter="all">الكل (${questions.length})</button>
              <button type="button" class="tab-btn ${qFilterSection === 'quant' ? 'active' : ''}" data-qfilter="quant">كمي (${questions.filter((x) => x.section === 'quant').length})</button>
              <button type="button" class="tab-btn ${qFilterSection === 'verbal' ? 'active' : ''}" data-qfilter="verbal">لفظي (${questions.filter((x) => x.section === 'verbal').length})</button>
              <button type="button" class="tab-btn ${qFilterSection === 'auto' ? 'active' : ''}" data-qfilter="auto">متجدد تلقائياً</button>
            </div>
            <input class="form-control" id="qSearchInput" style="max-width:280px;" placeholder="ابحث في نص السؤال أو المحور..." value="${escapeHtml(qSearch)}" />
          </div>

          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>القسم</th>
                  <th>المحور</th>
                  <th>السؤال</th>
                  <th>الإجابة الصحيحة</th>
                  <th>إجراءات</th>
                </tr>
              </thead>
              <tbody>
                ${
                  filtered.length === 0
                    ? `<tr><td colspan="5" class="text-center text-muted">لا توجد أسئلة مطابقة للبحث</td></tr>`
                    : filtered
                        .slice(0, 60)
                        .map(
                          (q) => `
                    <tr>
                      <td>
                        <span class="badge ${q.section === 'quant' ? 'badge-blue' : 'badge-amber'}">
                          ${q.section === 'quant' ? 'كمي' : 'لفظي'}
                        </span>
                      </td>
                      <td style="white-space:nowrap;">${escapeHtml(q.category)}</td>
                      <td style="max-width:380px;">${escapeHtml((q.question || '').slice(0, 95))}${(q.question || '').length > 95 ? '...' : ''}</td>
                      <td>${escapeHtml(q.options && q.options[q.correctIndex] ? q.options[q.correctIndex] : '')}</td>
                      <td>
                        <div style="display:flex; gap:6px;">
                          <button type="button" class="btn btn-outline btn-sm edit-q-btn" data-qid="${q.id}">تعديل</button>
                          <button type="button" class="btn btn-danger-outline btn-sm del-q-btn" data-qid="${q.id}">حذف</button>
                        </div>
                      </td>
                    </tr>
                  `
                        )
                        .join('')
                }
              </tbody>
            </table>
          </div>
          ${filtered.length > 60 ? `<p class="text-muted mt-1" style="font-size:0.84rem;">يتم عرض أول 60 سؤالاً من أصل ${filtered.length}. استخدم البحث لتضييق النتائج.</p>` : ''}
        </div>
      `;

      document.getElementById('autoRenewCheckbox').addEventListener('change', (e) => {
        window.StorageService.updateSettings({ autoRenewEnabled: e.target.checked });
        window.App.toast(e.target.checked ? 'تم تفعيل التجديد التلقائي للأسئلة' : 'تم إيقاف التجديد التلقائي');
      });

      document.getElementById('autoGenerateNowBtn').addEventListener('click', () => {
        const added = window.StorageService.appendAutoGeneratedQuestions(5, 5);
        window.App.toast(`تم توليد وإضافة ${added.length} أسئلة جديدة بنجاح!`, 'success');
        draw();
      });

      el.querySelectorAll('[data-qfilter]').forEach((btn) => {
        btn.addEventListener('click', () => {
          qFilterSection = btn.dataset.qfilter;
          draw();
        });
      });

      const searchEl = document.getElementById('qSearchInput');
      searchEl.addEventListener('input', () => {
        qSearch = searchEl.value;
        draw();
        const nextSearch = document.getElementById('qSearchInput');
        if (nextSearch) {
          nextSearch.focus();
          nextSearch.setSelectionRange(qSearch.length, qSearch.length);
        }
      });

      document.getElementById('openAddQuestionModalBtn').addEventListener('click', () => openQuestionModal(null));

      el.querySelectorAll('.edit-q-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const item = window.StorageService.getQuestions().find((x) => x.id === btn.dataset.qid);
          if (item) openQuestionModal(item);
        });
      });

      el.querySelectorAll('.del-q-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          window.StorageService.deleteQuestion(btn.dataset.qid);
          window.App.toast('تم حذف السؤال من البنك');
          draw();
        });
      });

      document.getElementById('exportJsonBtn').addEventListener('click', () => {
        const data = JSON.stringify(window.StorageService.getQuestions(), null, 2);
        const blob = new Blob([data], { type: 'application/json;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `qudurat-questions-${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        URL.revokeObjectURL(url);
      });

      document.getElementById('importJsonBtn').addEventListener('click', () => {
        window.App.openModal(
          'استيراد أسئلة JSON',
          `
            <p class="text-muted" style="margin-top:0;">ألصق مصفوفة JSON للأسئلة لإضافتها مباشرة إلى البنك:</p>
            <textarea class="form-control" id="importJsonText" rows="7" dir="ltr" placeholder='[{"section":"quant","category":"الحساب والجبر","question":"...","options":["أ","ب","ج","د"],"correctIndex":0,"explanation":"..."}]'></textarea>
            <div style="display:flex; justify-content:flex-end; gap:10px; margin-top:14px;">
              <button type="button" class="btn btn-primary" id="confirmImportBtn">استيراد وإضافة للبنك</button>
            </div>
          `
        );
        document.getElementById('confirmImportBtn').addEventListener('click', () => {
          try {
            const parsed = JSON.parse(document.getElementById('importJsonText').value);
            if (!Array.isArray(parsed)) throw new Error('يجب أن يكون الملف مصفوفة JSON');
            let count = 0;
            parsed.forEach((item) => {
              if (item && item.question && Array.isArray(item.options) && item.options.length >= 2) {
                window.StorageService.addQuestion({
                  section: item.section === 'verbal' ? 'verbal' : 'quant',
                  category: item.category || 'عام',
                  difficulty: item.difficulty || 'متوسط',
                  passage: item.passage || '',
                  question: item.question,
                  options: item.options.slice(0, 4),
                  correctIndex: Number(item.correctIndex) || 0,
                  explanation: item.explanation || ''
                });
                count++;
              }
            });
            window.App.closeModal();
            window.App.toast(`تم استيراد ${count} سؤالاً بنجاح!`, 'success');
            draw();
          } catch (err) {
            window.App.toast('صيغة JSON غير صحيحة: ' + err.message, 'error');
          }
        });
      });
    }

    function openQuestionModal(existing) {
      const isEdit = Boolean(existing);
      const sec = existing ? existing.section : 'quant';
      const cats = sec === 'verbal' ? VERBAL_CATS : QUANT_CATS;

      window.App.openModal(
        isEdit ? 'تعديل السؤال' : 'إضافة سؤال قدرات جديد',
        `
          <form id="questionModalForm">
            <div class="form-row-3">
              <div class="form-group">
                <label class="form-label" for="qmSection">القسم</label>
                <select class="form-control" id="qmSection">
                  <option value="quant" ${sec === 'quant' ? 'selected' : ''}>كمي</option>
                  <option value="verbal" ${sec === 'verbal' ? 'selected' : ''}>لفظي</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label" for="qmCategory">المحور</label>
                <select class="form-control" id="qmCategory">
                  ${cats.map((c) => `<option value="${c}" ${existing && existing.category === c ? 'selected' : ''}>${c}</option>`).join('')}
                </select>
              </div>
              <div class="form-group">
                <label class="form-label" for="qmDifficulty">المستوى</label>
                <select class="form-control" id="qmDifficulty">
                  ${['سهل', 'متوسط', 'صعب'].map((d) => `<option value="${d}" ${existing && existing.difficulty === d ? 'selected' : ''}>${d}</option>`).join('')}
                </select>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label" for="qmPassage">نص القراءة (اختياري — لأسئلة استيعاب المقروء)</label>
              <textarea class="form-control" id="qmPassage" rows="2">${escapeHtml(existing ? existing.passage || '' : '')}</textarea>
            </div>

            <div class="form-group">
              <label class="form-label" for="qmQuestion">نص السؤال</label>
              <textarea class="form-control" id="qmQuestion" rows="2" required>${escapeHtml(existing ? existing.question : '')}</textarea>
            </div>

            <div class="form-row-2">
              <div class="form-group">
                <label class="form-label" for="qmOpt0">الخيار أ</label>
                <input class="form-control" id="qmOpt0" required value="${escapeHtml(existing ? existing.options[0] : '')}" />
              </div>
              <div class="form-group">
                <label class="form-label" for="qmOpt1">الخيار ب</label>
                <input class="form-control" id="qmOpt1" required value="${escapeHtml(existing ? existing.options[1] : '')}" />
              </div>
              <div class="form-group">
                <label class="form-label" for="qmOpt2">الخيار ج</label>
                <input class="form-control" id="qmOpt2" required value="${escapeHtml(existing ? existing.options[2] : '')}" />
              </div>
              <div class="form-group">
                <label class="form-label" for="qmOpt3">الخيار د</label>
                <input class="form-control" id="qmOpt3" required value="${escapeHtml(existing ? existing.options[3] : '')}" />
              </div>
            </div>

            <div class="form-group">
              <label class="form-label" for="qmCorrect">الإجابة الصحيحة</label>
              <select class="form-control" id="qmCorrect">
                <option value="0" ${existing && existing.correctIndex === 0 ? 'selected' : ''}>الخيار أ</option>
                <option value="1" ${existing && existing.correctIndex === 1 ? 'selected' : ''}>الخيار ب</option>
                <option value="2" ${existing && existing.correctIndex === 2 ? 'selected' : ''}>الخيار ج</option>
                <option value="3" ${existing && existing.correctIndex === 3 ? 'selected' : ''}>الخيار د</option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label" for="qmExplanation">الشرح التفصيلي</label>
              <textarea class="form-control" id="qmExplanation" rows="2" required>${escapeHtml(existing ? existing.explanation : '')}</textarea>
            </div>

            <button type="submit" class="btn btn-primary btn-block">${isEdit ? 'حفظ التعديلات' : 'إضافة السؤال إلى البنك'}</button>
          </form>
        `
      );

      const secEl = document.getElementById('qmSection');
      const catEl = document.getElementById('qmCategory');
      secEl.addEventListener('change', () => {
        const list = secEl.value === 'verbal' ? VERBAL_CATS : QUANT_CATS;
        catEl.innerHTML = list.map((c) => `<option value="${c}">${c}</option>`).join('');
      });

      document.getElementById('questionModalForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const payload = {
          section: secEl.value,
          category: catEl.value,
          difficulty: document.getElementById('qmDifficulty').value,
          passage: document.getElementById('qmPassage').value.trim(),
          question: document.getElementById('qmQuestion').value.trim(),
          options: [
            document.getElementById('qmOpt0').value.trim(),
            document.getElementById('qmOpt1').value.trim(),
            document.getElementById('qmOpt2').value.trim(),
            document.getElementById('qmOpt3').value.trim()
          ],
          correctIndex: Number(document.getElementById('qmCorrect').value),
          explanation: document.getElementById('qmExplanation').value.trim()
        };

        if (isEdit) {
          window.StorageService.updateQuestion(existing.id, payload);
          window.App.toast('تم تحديث السؤال بنجاح', 'success');
        } else {
          window.StorageService.addQuestion(payload);
          window.App.toast('تمت إضافة السؤال إلى البنك بنجاح', 'success');
        }
        window.App.closeModal();
        draw();
      });
    }

    function renderUsersTab(el, users, tests) {
      el.innerHTML = `
        <div class="card mb-2">
          <h3 style="margin:0 0 12px; color:var(--blue-900);">الاختبارات المكتملة (${tests.length})</h3>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>الطالب</th>
                  <th>المسار</th>
                  <th>الدرجة الكلية</th>
                  <th>كمي</th>
                  <th>لفظي</th>
                  <th>التاريخ</th>
                </tr>
              </thead>
              <tbody>
                ${
                  tests.length === 0
                    ? `<tr><td colspan="6" class="text-center text-muted">لا توجد اختبارات مكتملة بعد</td></tr>`
                    : tests
                        .map(
                          (t) => `
                    <tr>
                      <td><strong>${escapeHtml(t.userName)}</strong></td>
                      <td>${escapeHtml(t.trackLabel || 'المسار العلمي')}</td>
                      <td><strong>${t.totalScore}%</strong></td>
                      <td>${t.quantCorrect}/${t.quantTotal} (${t.quantScore}%)</td>
                      <td>${t.verbalCorrect}/${t.verbalTotal} (${t.verbalScore}%)</td>
                      <td>${formatDateShort(t.createdAt)}</td>
                    </tr>
                  `
                        )
                        .join('')
                }
              </tbody>
            </table>
          </div>
        </div>

        <div class="card">
          <h3 style="margin:0 0 12px; color:var(--blue-900);">الطلاب المسجلون (${users.length})</h3>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>الاسم</th>
                  <th>المسار المفضل</th>
                  <th>الاختبارات المكتملة</th>
                  <th>الأسئلة المحلولة</th>
                  <th>تاريخ التسجيل</th>
                </tr>
              </thead>
              <tbody>
                ${
                  users.length === 0
                    ? `<tr><td colspan="5" class="text-center text-muted">لا يوجد طلاب مسجلون بعد</td></tr>`
                    : users
                        .map((u) => {
                          const uTests = tests.filter((t) => t.userId === u.id);
                          return `
                      <tr>
                        <td><strong>${escapeHtml(u.name)}</strong></td>
                        <td>${u.track === 'literary' ? 'أدبي' : 'علمي'}</td>
                        <td>${uTests.length}</td>
                        <td>${(u.seenQuestionIds || []).length} سؤال</td>
                        <td>${formatDateShort(u.createdAt)}</td>
                      </tr>
                    `;
                        })
                        .join('')
                }
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    function renderSettingsTab(el, settings) {
      el.innerHTML = `
        <div class="card" style="max-width:640px;">
          <h3 style="margin:0 0 14px; color:var(--blue-900);">إعدادات الاختبار والمدير</h3>
          <form id="adminSettingsForm">
            <div class="form-row-2">
              <div class="form-group">
                <label class="form-label" for="setSectionDuration">مدة كل قسم (بالدقائق)</label>
                <input class="form-control" id="setSectionDuration" type="number" min="1" max="60" value="${settings.sectionDurationMinutes}" />
              </div>
              <div class="form-group">
                <label class="form-label" for="setAdminPass">رمز مرور المدير</label>
                <input class="form-control" id="setAdminPass" dir="ltr" value="${escapeHtml(settings.adminPasscode)}" />
              </div>
            </div>
            <div style="display:flex; gap:10px; flex-wrap:wrap;">
              <button type="submit" class="btn btn-primary">حفظ الإعدادات</button>
              <button type="button" class="btn btn-danger-outline" id="resetDemoDataBtn">إعادة ضبط البيانات الافتراضية</button>
            </div>
          </form>
        </div>
      `;

      document.getElementById('adminSettingsForm').addEventListener('submit', (e) => {
        e.preventDefault();
        window.StorageService.updateSettings({
          sectionDurationMinutes: Number(document.getElementById('setSectionDuration').value) || 25,
          adminPasscode: document.getElementById('setAdminPass').value.trim() || 'admin1234'
        });
        window.App.toast('تم حفظ الإعدادات بنجاح', 'success');
      });

      document.getElementById('resetDemoDataBtn').addEventListener('click', () => {
        window.StorageService.resetAllDemoData();
        window.App.refreshUserBadge();
        window.App.toast('تمت استعادة البيانات الافتراضية للمنصة', 'success');
        draw();
      });
    }

    draw();
  }

  return {
    renderAdminRoute
  };
})();
