/**
 * واجهة خوض الاختبار الحقيقي:
 * 5 أقسام، كل قسم 24 سؤالاً في 25 دقيقة (120 سؤالاً في 125 دقيقة)، بدون آلة حاسبة،
 * مع انتقال تلقائي عند انتهاء وقت القسم + صفحة النتيجة والشرح التفصيلي.
 */
window.UITest = (function () {
  const LETTERS = ['أ', 'ب', 'ج', 'د'];
  let activeInterval = null;
  let activeSession = null;

  function clearTimer() {
    if (activeInterval) {
      clearInterval(activeInterval);
      activeInterval = null;
    }
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatSec(sec) {
    const s = Math.max(0, Math.floor(sec));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const r = s % 60;
    if (h > 0) {
      return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
    }
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function startTestRunner(container, session) {
    clearTimer();
    activeSession = session;
    let currentQIdxInSection = 0;

    function finishFullTest(reasonText, isErrorToast) {
      clearTimer();
      const result = window.TestEngine.gradeSession(session);
      activeSession = null;
      window.App.toast(reasonText, isErrorToast ? 'error' : 'success');
      renderResultView(container, result);
    }

    function advanceToNextSection(autoTriggered) {
      const curSec = session.sections[session.currentSectionIndex];
      curSec.completed = true;
      curSec.timeSpentSec = curSec.durationSec - curSec.remainingSec;

      if (session.currentSectionIndex < session.sections.length - 1) {
        const finishedTitle = curSec.title;
        session.currentSectionIndex++;
        currentQIdxInSection = 0;
        const nextTitle = session.sections[session.currentSectionIndex].title;
        window.App.toast(
          autoTriggered
            ? `⏱ انتهى وقت ${finishedTitle}! تم الانتقال تلقائياً إلى ${nextTitle}.`
            : `تم إغلاق ${finishedTitle} والانتقال إلى ${nextTitle}.`,
          autoTriggered ? 'error' : 'success'
        );
        window.scrollTo({ top: 0, behavior: 'smooth' });
        renderFrame();
      } else {
        finishFullTest(
          autoTriggered
            ? 'انتهى وقت القسم الخامس! تم تسليم الاختبار بالكامل تلقائياً.'
            : 'تم تسليم الاختبار وحفظ النتيجة بنجاح!',
          autoTriggered
        );
      }
    }

    function renderFrame() {
      if (!activeSession) return;
      const secIdx = session.currentSectionIndex;
      const sec = session.sections[secIdx];
      const q = sec.questions[currentQIdxInSection];
      const secTotal = sec.questions.length;

      const secAnswered = sec.questions.filter((item) => typeof session.answers[item.id] === 'number').length;
      const totalAnswered = Object.keys(session.answers).length;

      const selectedIdx = session.answers[q.id];
      const isFlagged = Boolean(session.flagged[q.id]);
      const pctDone = Math.round(((currentQIdxInSection + 1) / secTotal) * 100);
      const isLastSection = secIdx === session.sections.length - 1;

      container.innerHTML = `
        <div class="test-topbar">
          <div class="container">
            <div class="test-topbar-inner">
              <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                <span class="section-pill">${escapeHtml(sec.title)} (${secIdx + 1} من ${session.sections.length})</span>
                <span class="badge badge-blue">${escapeHtml(session.trackLabel)}</span>
                <span class="badge badge-gray">سؤال ${currentQIdxInSection + 1} من ${secTotal}</span>
                <span class="badge badge-amber">🚫 بدون آلة حاسبة</span>
              </div>
              <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
                <div class="timer-box ${sec.remainingSec <= 60 ? 'danger' : sec.remainingSec <= 300 ? 'warning' : ''}" id="liveTimerBox" title="الوقت المتبقي لهذا القسم">
                  <span>⏱</span>
                  <span id="liveTimerText">${formatSec(sec.remainingSec)}</span>
                </div>
                <button type="button" class="btn ${isLastSection ? 'btn-success' : 'btn-primary'} btn-sm" id="topAdvanceBtn">
                  ${isLastSection ? 'تسليم الاختبار النهائي' : 'إنهاء القسم للتالي'}
                </button>
              </div>
            </div>
            <div class="progress-track">
              <div class="progress-fill" style="width:${pctDone}%"></div>
            </div>
          </div>
        </div>

        <div class="container">
          <!-- شريط الأقسام الخمسة -->
          <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:16px;">
            ${session.sections
              .map((s, i) => {
                const stateBadge =
                  i < secIdx
                    ? 'badge-green'
                    : i === secIdx
                    ? 'badge-blue'
                    : 'badge-gray';
                const icon = i < secIdx ? '✓' : i === secIdx ? '●' : '🔒';
                return `<span class="badge ${stateBadge}" style="padding:6px 12px;">${icon} ${escapeHtml(s.title)} (24 سؤال / 25 د)</span>`;
              })
              .join('')}
          </div>

          <div class="test-workspace">
            <!-- بطاقة السؤال -->
            <div class="question-card">
              <div class="question-meta">
                <div class="q-badges">
                  <span class="badge ${q.section === 'quant' ? 'badge-blue' : 'badge-amber'}">
                    ${q.section === 'quant' ? 'القسم الكمي' : 'القسم اللفظي'}
                  </span>
                  <span class="badge badge-gray">${escapeHtml(q.category)}</span>
                  <span class="badge badge-gray">الإجمالي: ${totalAnswered}/${session.totalQuestions}</span>
                </div>
                <button type="button" class="btn btn-sm ${isFlagged ? 'btn-primary' : 'btn-outline'}" id="flagQuestionBtn">
                  ${isFlagged ? '★ مُعلَّم للمراجعة' : '☆ تعليم للمراجعة'}
                </button>
              </div>

              ${
                q.passage
                  ? `
                <div class="passage-box">
                  <div class="passage-title">📖 اقرأ النص التالي ثم أجب عن السؤال:</div>
                  <div>${escapeHtml(q.passage)}</div>
                </div>
              `
                  : ''
              }

              <h2 class="question-stem">${escapeHtml(q.question)}</h2>

              <div class="options-list">
                ${q.options
                  .map(
                    (opt, idx) => `
                  <button
                    type="button"
                    class="option-btn ${selectedIdx === idx ? 'selected' : ''}"
                    data-opt-idx="${idx}"
                  >
                    <span class="option-letter">${LETTERS[idx] || idx + 1}</span>
                    <span>${escapeHtml(opt)}</span>
                  </button>
                `
                  )
                  .join('')}
              </div>

              <div class="question-footer">
                <button type="button" class="btn btn-outline" id="prevQBtn" ${currentQIdxInSection === 0 ? 'disabled' : ''}>
                  → السؤال السابق
                </button>
                <div style="display:flex; gap:10px; flex-wrap:wrap;">
                  ${
                    currentQIdxInSection < secTotal - 1
                      ? `<button type="button" class="btn btn-primary" id="nextQBtn">السؤال التالي ←</button>`
                      : `<button type="button" class="btn ${isLastSection ? 'btn-success' : 'btn-primary'}" id="finishSecBtn">
                          ${isLastSection ? 'إنهاء وتسليم الاختبار ✓' : 'إنهاء القسم والانتقال للتالي ←'}
                        </button>`
                  }
                </div>
              </div>
            </div>

            <!-- لوحة التنقل داخل القسم الحالي -->
            <aside class="nav-panel">
              <h3>أسئلة ${escapeHtml(sec.title)}</h3>
              <div class="text-muted" style="font-size:0.82rem; margin-bottom:10px;">
                المجاب عنها في القسم: <strong>${secAnswered}/${secTotal}</strong> (كمي: ${sec.quantCount} • لفظي: ${sec.verbalCount})
              </div>
              <div class="q-grid">
                ${sec.questions
                  .map((item, i) => {
                    const ans = typeof session.answers[item.id] === 'number';
                    const flg = Boolean(session.flagged[item.id]);
                    return `<button type="button" class="q-dot ${i === currentQIdxInSection ? 'current' : ''} ${ans ? 'answered' : ''} ${flg ? 'flagged' : ''}" data-jump-idx="${i}">${i + 1}</button>`;
                  })
                  .join('')}
              </div>

              <div class="legend-list">
                <div>🟦 تمت الإجابة | ⬜ لم يُجب | 🟡 للمراجعة</div>
                <div style="font-size:0.78rem;">ملاحظة: عند انتهاء الـ 25 دقيقة ينتقل الاختبار تلقائياً للقسم التالي ولا يمكن الرجوع للأقسام السابقة.</div>
              </div>

              <button type="button" class="btn ${isLastSection ? 'btn-success' : 'btn-secondary'} btn-block" id="sideAdvanceBtn">
                ${isLastSection ? 'تسليم الاختبار النهائي' : 'الانتقال للقسم التالي'}
              </button>
            </aside>
          </div>
        </div>
      `;

      container.querySelectorAll('.option-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.optIdx);
          session.answers[q.id] = idx;
          renderFrame();
        });
      });

      document.getElementById('flagQuestionBtn').addEventListener('click', () => {
        if (session.flagged[q.id]) delete session.flagged[q.id];
        else session.flagged[q.id] = true;
        renderFrame();
      });

      document.getElementById('prevQBtn').addEventListener('click', () => {
        if (currentQIdxInSection > 0) {
          currentQIdxInSection--;
          renderFrame();
        }
      });

      const nextBtn = document.getElementById('nextQBtn');
      if (nextBtn) {
        nextBtn.addEventListener('click', () => {
          if (currentQIdxInSection < secTotal - 1) {
            currentQIdxInSection++;
            renderFrame();
          }
        });
      }

      function confirmAdvanceOrSubmit() {
        const unansweredInSec = secTotal - secAnswered;
        const actionWord = isLastSection ? 'تسليم الاختبار النهائي' : `الانتقال إلى ${session.sections[secIdx + 1].title}`;
        window.App.openModal(
          isLastSection ? 'تأكيد تسليم الاختبار' : `تأكيد إنهاء ${sec.title}`,
          `
            <p>
              ${
                unansweredInSec > 0
                  ? `لديك <strong>${unansweredInSec}</strong> سؤالاً غير مجاب عنه في <strong>${escapeHtml(sec.title)}</strong>.`
                  : `أجبت عن جميع أسئلة <strong>${escapeHtml(sec.title)}</strong>.`
              }
              <br />
              ${isLastSection ? 'هل تريد تسليم الاختبار وعرض النتيجة الآن؟' : 'تنبيه: بعد الانتقال للقسم التالي لن تتمكن من العودة لهذا القسم.'}
            </p>
            <div style="display:flex; gap:10px; justify-content:flex-end; margin-top:16px;">
              <button type="button" class="btn btn-outline" id="cancelSecModal">العودة للقسم</button>
              <button type="button" class="btn ${isLastSection ? 'btn-success' : 'btn-primary'}" id="confirmSecModal">${actionWord}</button>
            </div>
          `
        );
        document.getElementById('cancelSecModal').addEventListener('click', () => window.App.closeModal());
        document.getElementById('confirmSecModal').addEventListener('click', () => {
          window.App.closeModal();
          advanceToNextSection(false);
        });
      }

      const finishSecBtn = document.getElementById('finishSecBtn');
      if (finishSecBtn) finishSecBtn.addEventListener('click', confirmAdvanceOrSubmit);
      document.getElementById('topAdvanceBtn').addEventListener('click', confirmAdvanceOrSubmit);
      document.getElementById('sideAdvanceBtn').addEventListener('click', confirmAdvanceOrSubmit);

      container.querySelectorAll('.q-dot').forEach((dot) => {
        dot.addEventListener('click', () => {
          currentQIdxInSection = Number(dot.dataset.jumpIdx);
          renderFrame();
        });
      });
    }

    renderFrame();

    // مؤقت مستقل لكل قسم (25 دقيقة) ينتقل تلقائياً للقسم التالي عند انتهائه
    activeInterval = setInterval(() => {
      if (!activeSession) {
        clearTimer();
        return;
      }
      const sec = session.sections[session.currentSectionIndex];
      sec.remainingSec--;

      const timerText = document.getElementById('liveTimerText');
      const timerBox = document.getElementById('liveTimerBox');
      if (timerText) timerText.textContent = formatSec(sec.remainingSec);
      if (timerBox) {
        timerBox.classList.toggle('warning', sec.remainingSec <= 300 && sec.remainingSec > 60);
        timerBox.classList.toggle('danger', sec.remainingSec <= 60);
      }

      if (sec.remainingSec <= 0) {
        advanceToNextSection(true);
      }
    }, 1000);
  }

  function renderResultView(container, result) {
    clearTimer();
    let activeFilter = 'all';
    let sectionFilter = 'all';

    function draw() {
      const filtered = result.items.filter((item) => {
        if (activeFilter === 'correct' && !item.isCorrect) return false;
        if (activeFilter === 'wrong' && item.isCorrect) return false;
        if (sectionFilter !== 'all' && item.sectionTitle !== sectionFilter) return false;
        return true;
      });

      const catEntries = Object.entries(result.categoryStats || {});
      const secSummaries = result.sectionSummaries || [];

      container.innerHTML = `
        <div class="container" style="padding-top: 28px;">
          <div class="results-hero">
            <div class="score-circle">
              <strong>${result.totalScore}%</strong>
              <span>الدرجة الكلية</span>
            </div>
            <div>
              <div class="badge" style="background:rgba(255,255,255,0.2); color:#fff; margin-bottom:8px;">
                ${escapeHtml(result.trackLabel || 'المسار العلمي')} • ${result.totalQuestions} سؤالاً
              </div>
              <h1 style="margin:0 0 8px; font-size:1.7rem; font-weight:900;">
                ${result.totalScore >= 85 ? 'أداء ممتاز يا بطل! 🌟' : result.totalScore >= 65 ? 'نتيجة جيدة جداً، واصل التدريب! 💪' : 'بداية موفقة، راجع الأخطاء وستتحسن سريعاً! 📘'}
              </h1>
              <p style="margin:0 0 16px; opacity:0.92;">
                الطالب: <strong>${escapeHtml(result.userName || 'طالب قدراتي')}</strong> • الزمن المستغرق: <strong>${formatSec(result.elapsedSec)}</strong>
              </p>
              <div style="display:flex; gap:10px; flex-wrap:wrap;">
                <button type="button" class="btn btn-hero" style="padding:10px 22px; font-size:0.96rem;" id="resNewTestBtn">ابدأ اختبار جديد</button>
                <button type="button" class="btn btn-hero-ghost" id="resHistoryBtn">نتائجي السابقة</button>
              </div>
            </div>
          </div>

          <div class="stats-row-4">
            <div class="kpi-card">
              <div class="kpi-label">القسم الكمي</div>
              <div class="kpi-val">${result.quantScore}%</div>
              <div class="text-muted" style="font-size:0.82rem;">${result.quantCorrect} من ${result.quantTotal} صحيح</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-label">القسم اللفظي</div>
              <div class="kpi-val">${result.verbalScore}%</div>
              <div class="text-muted" style="font-size:0.82rem;">${result.verbalCorrect} من ${result.verbalTotal} صحيح</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-label">إجابات صحيحة</div>
              <div class="kpi-val" style="color:var(--success);">${result.correctCount}</div>
              <div class="text-muted" style="font-size:0.82rem;">من أصل ${result.totalQuestions} سؤال</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-label">أخطاء / غير مجاب</div>
              <div class="kpi-val" style="color:var(--danger);">${result.wrongCount + result.unansweredCount}</div>
              <div class="text-muted" style="font-size:0.82rem;">خطأ: ${result.wrongCount} • متروك: ${result.unansweredCount}</div>
            </div>
          </div>

          ${
            secSummaries.length
              ? `
            <div class="card mb-2">
              <h3 style="margin:0 0 12px; color:var(--blue-900);">نتائج الأقسام الخمسة</h3>
              <div style="display:flex; flex-wrap:wrap; gap:10px;">
                ${secSummaries
                  .map(
                    (s) => `
                  <div style="padding:10px 14px; border-radius:10px; background:var(--blue-50); border:1px solid var(--border-blue); min-width:170px;">
                    <div style="font-weight:800; font-size:0.9rem; color:var(--blue-900);">${escapeHtml(s.title)}</div>
                    <div style="font-size:0.84rem; color:var(--blue-700); font-weight:700;">${s.correct} / ${s.total} صحيح (${Math.round((s.correct / s.total) * 100)}%)</div>
                  </div>
                `
                  )
                  .join('')}
              </div>
            </div>
          `
              : ''
          }

          ${
            catEntries.length
              ? `
            <div class="card mb-2">
              <h3 style="margin:0 0 12px; color:var(--blue-900);">الأداء حسب المحاور</h3>
              <div style="display:flex; flex-wrap:wrap; gap:10px;">
                ${catEntries
                  .map(([cat, st]) => {
                    const pct = Math.round((st.correct / st.total) * 100);
                    return `
                    <div style="padding:10px 14px; border-radius:10px; background:var(--bg-subtle); border:1px solid var(--border-color); min-width:170px;">
                      <div style="font-weight:800; font-size:0.88rem;">${escapeHtml(cat)}</div>
                      <div style="font-size:0.84rem; color:var(--blue-700); font-weight:700;">${st.correct}/${st.total} (${pct}%)</div>
                    </div>
                  `;
                  })
                  .join('')}
              </div>
            </div>
          `
              : ''
          }

          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; margin:22px 0 14px;">
            <h2 style="margin:0; color:var(--blue-900); font-size:1.35rem;">مراجعة الأسئلة والشرح التفصيلي</h2>
            <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
              <select class="form-control" id="resSectionFilter" style="width:auto; min-width:160px;">
                <option value="all" ${sectionFilter === 'all' ? 'selected' : ''}>كل الأقسام</option>
                ${secSummaries.map((s) => `<option value="${escapeHtml(s.title)}" ${sectionFilter === s.title ? 'selected' : ''}>${escapeHtml(s.title)}</option>`).join('')}
              </select>
              <div class="filter-pills" style="margin:0;">
                <button type="button" class="tab-btn ${activeFilter === 'all' ? 'active' : ''}" data-res-filter="all">الكل (${result.items.length})</button>
                <button type="button" class="tab-btn ${activeFilter === 'correct' ? 'active' : ''}" data-res-filter="correct">الصحيحة (${result.correctCount})</button>
                <button type="button" class="tab-btn ${activeFilter === 'wrong' ? 'active' : ''}" data-res-filter="wrong">الخاطئة (${result.wrongCount + result.unansweredCount})</button>
              </div>
            </div>
          </div>

          <div>
            ${filtered
              .map(
                (item) => `
              <div class="review-card ${item.isCorrect ? 'is-correct' : 'is-wrong'}">
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
                  <div class="q-badges">
                    <span class="badge badge-gray">${escapeHtml(item.sectionTitle || '')} • سؤال ${item.index}</span>
                    <span class="badge badge-blue">${item.section === 'quant' ? 'كمي' : 'لفظي'} • ${escapeHtml(item.category)}</span>
                  </div>
                  <span class="badge ${item.isCorrect ? 'badge-green' : 'badge-red'}">
                    ${item.isCorrect ? '✓ إجابة صحيحة' : item.userAnswer === null ? '✕ لم تتم الإجابة' : '✕ إجابة خاطئة'}
                  </span>
                </div>

                ${
                  item.passage
                    ? `<div class="passage-box" style="font-size:0.9rem; margin-bottom:12px;">${escapeHtml(item.passage)}</div>`
                    : ''
                }

                <div style="font-weight:800; font-size:1.05rem; margin-bottom:12px; white-space:pre-line;">${escapeHtml(item.question)}</div>

                <div style="display:grid; gap:8px;">
                  ${item.options
                    .map((opt, idx) => {
                      const isRight = idx === item.correctIndex;
                      const isChosen = idx === item.userAnswer;
                      let bg = 'var(--bg-subtle)';
                      let border = 'var(--border-color)';
                      let label = '';
                      if (isRight) {
                        bg = 'var(--success-bg)';
                        border = '#86efac';
                        label = ' (الإجابة الصحيحة)';
                      } else if (isChosen && !isRight) {
                        bg = 'var(--danger-bg)';
                        border = '#fca5a5';
                        label = ' (إجابتك)';
                      }
                      return `
                      <div style="padding:10px 14px; border-radius:10px; background:${bg}; border:1.5px solid ${border}; font-weight:${isRight || isChosen ? '800' : '500'};">
                        ${LETTERS[idx] || idx + 1}) ${escapeHtml(opt)} <span style="font-size:0.82rem;">${label}</span>
                      </div>
                    `;
                    })
                    .join('')}
                </div>

                <div class="explanation-box">
                  <strong>💡 الشرح:</strong> ${escapeHtml(item.explanation)}
                </div>
              </div>
            `
              )
              .join('')}
          </div>
        </div>
      `;

      document.getElementById('resNewTestBtn').addEventListener('click', () => window.App.startNewTestFlow());
      document.getElementById('resHistoryBtn').addEventListener('click', () => window.App.navigate('history'));
      document.getElementById('resSectionFilter').addEventListener('change', (e) => {
        sectionFilter = e.target.value;
        draw();
      });
      container.querySelectorAll('[data-res-filter]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeFilter = btn.dataset.resFilter;
          draw();
        });
      });
    }

    draw();
  }

  return {
    startTestRunner,
    renderResultView,
    clearTimer
  };
})();
