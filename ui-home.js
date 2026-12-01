/**
 * واجهة الصفحة الرئيسية المجانية + اختيار المسار (علمي / أدبي) + نتائج الطالب السابقة
 */
window.UIHome = (function () {
  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatDateAr(iso) {
    try {
      return new Date(iso).toLocaleString('ar-SA', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return iso;
    }
  }

  function renderHome(container) {
    const totalTestsTaken = window.StorageService.getTests().length;

    container.innerHTML = `
      <section class="hero-section">
        <div class="hero-pattern"></div>
        <div class="container hero-grid">
          <div>
            <div class="hero-badge">
              <span>🇸🇦</span>
              <span>منصة مجانية 100% لطلاب وطالبات المملكة — محاكاة قياس الحقيقية</span>
            </div>
            <h1 class="hero-title">اختبر قدراتك وفق النظام الفعلي لقياس: 120 سؤالاً في 125 دقيقة</h1>
            <p class="hero-desc">
              محاكاة دقيقة لاختبار القدرات العامة للمسارين <strong>العلمي والأدبي</strong> عبر <strong>5 أقسام</strong>، كل قسم يضم <strong>24 سؤالاً في 25 دقيقة</strong> (دقيقة تقريباً لكل سؤال، وبدون آلة حاسبة) مع انتقال تلقائي عند انتهاء وقت القسم وتصحيح فوري بالشرح.
            </p>
            <div class="hero-cta-group">
              <button type="button" class="btn btn-hero" id="heroStartTestBtn">
                <span>🚀</span>
                <span>ابدأ اختبار جديد</span>
              </button>
              <button type="button" class="btn btn-hero-ghost" id="heroHistoryBtn">
                نتائجي السابقة
              </button>
            </div>
            <div class="hero-stats">
              <div class="hero-stat">
                <strong>120 سؤالاً</strong>
                <span>5 أقسام × 24 سؤالاً</span>
              </div>
              <div class="hero-stat">
                <strong>125 دقيقة</strong>
                <span>25 دقيقة لكل قسم (بدون حاسبة)</span>
              </div>
              <div class="hero-stat">
                <strong>مجاني 100%</strong>
                <span>${totalTestsTaken > 0 ? `${totalTestsTaken} اختباراً مكتملًا` : 'بنك أسئلة متجدد دائماً'}</span>
              </div>
            </div>
          </div>

          <div class="hero-card">
            <div class="hero-card-header">
              <span class="hero-card-title">هيكلة الاختبار الحقيقي</span>
              <span class="price-tag" style="background:var(--success-bg); color:var(--success);">مجاني بالكامل</span>
            </div>
            <div class="hero-spec-list">
              <div class="hero-spec-item">
                <div class="spec-icon">🔬</div>
                <div>
                  <h4>المسار العلمي (120 سؤالاً)</h4>
                  <p>66 سؤالاً لفظياً + 54 سؤالاً كمياً موزعة على 5 أقسام</p>
                </div>
              </div>
              <div class="hero-spec-item">
                <div class="spec-icon">📖</div>
                <div>
                  <h4>المسار الأدبي (120 سؤالاً)</h4>
                  <p>90 سؤالاً لفظياً + 30 سؤالاً كمياً موزعة على 5 أقسام</p>
                </div>
              </div>
              <div class="hero-spec-item">
                <div class="spec-icon">⏱</div>
                <div>
                  <h4>5 أقسام × 25 دقيقة (125 دقيقة)</h4>
                  <p>24 سؤالاً لكل قسم، انتقال تلقائي عند انتهاء الوقت، وبدون آلة حاسبة</p>
                </div>
              </div>
            </div>
            <button type="button" class="btn btn-primary btn-block" id="heroCardStartBtn">
              ابدأ اختبار جديد الآن
            </button>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="section-header">
            <h2>تجربة مطابقة لاختبار القدرات الفعلي</h2>
            <p>تدرّب مجاناً في أي وقت مع نظام أقسام وتوقيت واقعي يمنحك جاهزية كاملة يوم الاختبار.</p>
          </div>
          <div class="cards-grid-3">
            <div class="card feature-card">
              <div class="feature-icon">⏱️</div>
              <h3>5 أقسام بتوقيت مستقل</h3>
              <p>كل قسم يضم 24 سؤالاً لمدة 25 دقيقة، وعند انتهاء الوقت ينتقل الاختبار تلقائياً للقسم التالي تماماً كالاختبار الفعلي.</p>
            </div>
            <div class="card feature-card">
              <div class="feature-icon">🎲</div>
              <h3>بنك متجدد غير مكرر</h3>
              <p>أسئلة متنوعة في الكمي واللفظي تتجدد تلقائياً في كل محاولة بحيث لا يتكرر الاختبار لأي طالب.</p>
            </div>
            <div class="card feature-card">
              <div class="feature-icon">📊</div>
              <h3>تحليل وشرح لكل سؤال</h3>
              <p>نتيجة فورية بالنسبة المئوية للقسمين الكمي واللفظي ولكل محور مع عرض الإجابة الصحيحة والشرح المفصّل.</p>
            </div>
          </div>
        </div>
      </section>

      <section class="section" style="padding-top: 0;">
        <div class="container">
          <div class="tracks-box">
            <div class="cards-grid-2">
              <div>
                <span class="track-badge track-quant">المسار العلمي — 120 سؤالاً</span>
                <h3 style="margin: 0 0 8px; font-weight: 900; color: var(--blue-900);">66 لفظي + 54 كمي</h3>
                <p class="text-muted" style="margin: 0;">مخصص لطلاب التخصصات العلمية، يوازن بين المهارات الرياضية والاستيعاب اللغوي عبر 5 أقسام متدرجة.</p>
                <div class="topic-chips">
                  <span class="topic-chip">54 سؤالاً كمياً</span>
                  <span class="topic-chip">66 سؤالاً لفظياً</span>
                  <span class="topic-chip">5 أقسام × 24 سؤال</span>
                  <span class="topic-chip">125 دقيقة • بدون آلة حاسبة</span>
                </div>
              </div>
              <div>
                <span class="track-badge track-verbal">المسار الأدبي — 120 سؤالاً</span>
                <h3 style="margin: 0 0 8px; font-weight: 900; color: var(--blue-900);">90 لفظي + 30 كمي</h3>
                <p class="text-muted" style="margin: 0;">مخصص لطلاب التخصصات الأدبية والشرعية، يركز على التناظر وإكمال الجمل واستيعاب المقروء والخطأ السياقي.</p>
                <div class="topic-chips">
                  <span class="topic-chip">90 سؤالاً لفظياً</span>
                  <span class="topic-chip">30 سؤالاً كمياً</span>
                  <span class="topic-chip">5 أقسام × 24 سؤال</span>
                  <span class="topic-chip">125 دقيقة • بدون آلة حاسبة</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    `;

    document.getElementById('heroStartTestBtn').addEventListener('click', () => window.App.startNewTestFlow());
    document.getElementById('heroCardStartBtn').addEventListener('click', () => window.App.startNewTestFlow());
    document.getElementById('heroHistoryBtn').addEventListener('click', () => window.App.navigate('history'));
  }

  function openStartTestModal() {
    const current = window.StorageService.getCurrentUser();
    const defaultTrack = (current && current.track) || 'science';

    const html = `
      <p class="text-muted" style="margin-top:0;">اختر مسارك الدراسي لبدء الاختبار المحاكي الكامل (<strong>120 سؤالاً</strong> في <strong>5 أقسام</strong>، مدة كل قسم <strong>25 دقيقة</strong>، بإجمالي <strong>125 دقيقة</strong> ومجاناً بالكامل).</p>
      <form id="startTestSetupForm">
        <div class="form-group">
          <label class="form-label" for="startStuName">اسم الطالب / الطالبة</label>
          <input class="form-control" id="startStuName" required placeholder="مثال: عبدالله القحطاني" value="${escapeHtml(current ? current.name : '')}" />
        </div>

        <div class="form-group">
          <label class="form-label">اختر المسار</label>
          <div style="display:grid; gap:10px;">
            <label style="display:flex; align-items:flex-start; gap:10px; padding:12px 14px; border:1.5px solid var(--border-blue); border-radius:12px; background:var(--blue-50); cursor:pointer;">
              <input type="radio" name="trackChoice" value="science" ${defaultTrack === 'science' ? 'checked' : ''} style="margin-top:5px;" />
              <div>
                <strong style="color:var(--blue-900);">المسار العلمي (120 سؤالاً)</strong>
                <div style="font-size:0.85rem; color:var(--text-secondary);">66 سؤالاً لفظياً + 54 سؤالاً كمياً • 5 أقسام × 24 سؤالاً</div>
              </div>
            </label>
            <label style="display:flex; align-items:flex-start; gap:10px; padding:12px 14px; border:1.5px solid var(--border-color); border-radius:12px; background:var(--white); cursor:pointer;">
              <input type="radio" name="trackChoice" value="literary" ${defaultTrack === 'literary' ? 'checked' : ''} style="margin-top:5px;" />
              <div>
                <strong style="color:var(--blue-900);">المسار الأدبي (120 سؤالاً)</strong>
                <div style="font-size:0.85rem; color:var(--text-secondary);">90 سؤالاً لفظياً + 30 سؤالاً كمياً • 5 أقسام × 24 سؤالاً</div>
              </div>
            </label>
          </div>
        </div>

        <div class="badge badge-amber" style="width:100%; justify-content:center; padding:10px; border-radius:10px; margin-bottom:16px;">
          🚫 يُمنع استخدام الآلة الحاسبة • ينتقل الاختبار تلقائياً عند انتهاء وقت كل قسم
        </div>

        <button type="submit" class="btn btn-primary btn-lg btn-block">
          ابدأ الاختبار الآن مجاناً
        </button>
      </form>
    `;

    window.App.openModal('إعداد الاختبار الجديد', html);

    document.getElementById('startTestSetupForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('startStuName').value.trim();
      const trackInput = document.querySelector('input[name="trackChoice"]:checked');
      const track = trackInput ? trackInput.value : 'science';
      if (!name) {
        window.App.toast('الرجاء إدخال اسم الطالب', 'error');
        return;
      }
      const user = window.StorageService.upsertUser({
        name,
        phone: current ? current.phone : '',
        email: current ? current.email : '',
        track
      });
      window.App.closeModal();
      window.App.refreshUserBadge();
      window.App.launchTest(user, track);
    });
  }

  function openStudentAuthModal(onSuccess) {
    const current = window.StorageService.getCurrentUser();
    const html = `
      <p class="text-muted" style="margin-top: 0;">أدخل بياناتك لحفظ اختباراتك ونتائجك ومتابعة تقدمك في أي وقت.</p>
      <form id="studentAuthForm">
        <div class="form-group">
          <label class="form-label" for="stuName">الاسم الكامل</label>
          <input class="form-control" id="stuName" required placeholder="مثال: عبدالله القحطاني" value="${escapeHtml(current ? current.name : '')}" />
        </div>
        <div class="form-group">
          <label class="form-label" for="stuPhone">رقم الجوال (اختياري)</label>
          <input class="form-control" id="stuPhone" dir="ltr" placeholder="05XXXXXXXX" value="${escapeHtml(current ? current.phone : '')}" />
        </div>
        <div class="form-group">
          <label class="form-label" for="stuEmail">البريد الإلكتروني (اختياري)</label>
          <input class="form-control" id="stuEmail" type="email" dir="ltr" placeholder="student@example.com" value="${escapeHtml(current ? current.email : '')}" />
        </div>
        <div style="display: flex; gap: 10px; justify-content: flex-end; margin-top: 18px;">
          ${current ? `<button type="button" class="btn btn-danger-outline" id="stuLogoutBtn">تسجيل الخروج</button>` : ''}
          <button type="submit" class="btn btn-primary">حفظ والمتابعة</button>
        </div>
      </form>
    `;

    window.App.openModal(current ? 'بيانات الطالب' : 'تسجيل دخول الطالب', html);

    document.getElementById('studentAuthForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('stuName').value.trim();
      const phone = document.getElementById('stuPhone').value.trim();
      const email = document.getElementById('stuEmail').value.trim();
      if (!name) {
        window.App.toast('الرجاء كتابة الاسم الكامل', 'error');
        return;
      }
      const user = window.StorageService.upsertUser({ name, phone, email });
      window.App.closeModal();
      window.App.refreshUserBadge();
      window.App.toast(`أهلاً بك يا ${user.name}!`, 'success');
      if (typeof onSuccess === 'function') onSuccess(user);
    });

    const logoutBtn = document.getElementById('stuLogoutBtn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        window.StorageService.logoutUser();
        window.App.closeModal();
        window.App.refreshUserBadge();
        window.App.toast('تم تسجيل الخروج');
        window.App.navigate('home');
      });
    }
  }

  function renderHistory(container) {
    const user = window.StorageService.getCurrentUser();
    const allTests = user ? window.StorageService.getUserTests(user.id) : window.StorageService.getTests();

    container.innerHTML = `
      <div class="container">
        <div class="page-header-bar" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:14px;">
          <div>
            <h1>نتائجي السابقة</h1>
            <p>${user ? `سجل اختبارات الطالب: <strong>${escapeHtml(user.name)}</strong>` : 'سجل الاختبارات المحفوظة على هذا الجهاز'}</p>
          </div>
          <div style="display:flex; gap:10px; flex-wrap:wrap;">
            ${!user ? `<button class="btn btn-outline" id="histLoginBtn" type="button">تسجيل حساب الطالب</button>` : ''}
            <button class="btn btn-primary" id="histStartBtn" type="button">ابدأ اختبار جديد</button>
          </div>
        </div>

        ${
          allTests.length === 0
            ? `
          <div class="card text-center" style="padding: 48px 24px;">
            <div style="font-size: 2.5rem; margin-bottom: 10px;">📝</div>
            <h3 style="margin: 0 0 8px;">لا توجد اختبارات مكتملة بعد</h3>
            <p class="text-muted" style="margin: 0 0 20px;">ابدأ اختبار قدرات مجاني كامل الآن (120 سؤالاً في 5 أقسام) واحصل على تقرير تفصيلي وشرح لجميع الأسئلة.</p>
            <button class="btn btn-primary" id="emptyStartBtn" type="button">ابدأ اختبار جديد</button>
          </div>
        `
            : `
          <div class="cards-grid-2">
            ${allTests
              .map(
                (t) => `
              <div class="card">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; margin-bottom:12px;">
                  <div>
                    <strong style="font-size:1.05rem; color:var(--blue-900);">${escapeHtml(t.userName || 'طالب قدراتي')}</strong>
                    <div class="text-muted" style="font-size:0.82rem;">${escapeHtml(t.trackLabel || 'المسار العلمي')} • ${formatDateAr(t.createdAt)}</div>
                  </div>
                  <span class="badge ${t.totalScore >= 75 ? 'badge-green' : t.totalScore >= 50 ? 'badge-blue' : 'badge-amber'}" style="font-size:0.95rem; padding:6px 14px;">
                    الدرجة: ${t.totalScore}%
                  </span>
                </div>
                <div style="display:flex; gap:14px; flex-wrap:wrap; font-size:0.9rem; margin-bottom:14px;">
                  <span>كمي: <strong>${t.quantScore}%</strong> (${t.quantCorrect}/${t.quantTotal})</span>
                  <span>•</span>
                  <span>لفظي: <strong>${t.verbalScore}%</strong> (${t.verbalCorrect}/${t.verbalTotal})</span>
                  <span>•</span>
                  <span>صحيح: <strong>${t.correctCount}/${t.totalQuestions}</strong></span>
                </div>
                <button class="btn btn-secondary btn-sm view-result-btn" data-result-id="${t.id}" type="button">
                  عرض التفاصيل والشرح
                </button>
              </div>
            `
              )
              .join('')}
          </div>
        `
        }
      </div>
    `;

    const startBtn = document.getElementById('histStartBtn');
    if (startBtn) startBtn.addEventListener('click', () => window.App.startNewTestFlow());

    const emptyStartBtn = document.getElementById('emptyStartBtn');
    if (emptyStartBtn) emptyStartBtn.addEventListener('click', () => window.App.startNewTestFlow());

    const loginBtn = document.getElementById('histLoginBtn');
    if (loginBtn) loginBtn.addEventListener('click', () => openStudentAuthModal(() => renderHistory(container)));

    container.querySelectorAll('.view-result-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const res = window.StorageService.getTests().find((x) => x.id === btn.dataset.resultId);
        if (res) window.UITest.renderResultView(container, res);
      });
    });
  }

  return {
    renderHome,
    renderHistory,
    openStartTestModal,
    openStudentAuthModal
  };
})();
