// Mysuru's Heritage Trail - Interactive Quiz Engine
// Classic script for file:// and HTTP compatibility

(function () {
  'use strict';

  var activeQuiz = {
    placeId: null,
    currentQuestionIndex: 0,
    score: 0,
    questions: [],
    pendingCelebrationResult: null,
    autoTimer: null
  };

  function getPlacesList() {
    if (typeof window !== 'undefined' && Array.isArray(window.places)) {
      return window.places;
    }
    if (typeof places !== 'undefined' && Array.isArray(places)) {
      return places;
    }
    return [];
  }

  function safeAwardStamp(placeId) {
    if (typeof window.awardStamp === 'function') {
      return window.awardStamp(placeId);
    }

    // Standalone fallback if loaded outside trail.html
    var dateStr = '';
    try {
      dateStr = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      var raw = localStorage.getItem('mysuruStamps');
      var data = raw ? JSON.parse(raw) : {};
      if (typeof data !== 'object' || data === null || Array.isArray(data)) data = {};

      if (data[placeId]) {
        return { awarded: false, alreadyStamped: true, date: data[placeId], total: Object.keys(data).length, allComplete: false };
      }

      data[placeId] = dateStr;
      localStorage.setItem('mysuruStamps', JSON.stringify(data));
      var count = Object.keys(data).filter(function (k) { return Boolean(data[k]); }).length;
      var total = getPlacesList().length || 10;
      return { awarded: true, alreadyStamped: false, date: dateStr, total: count, allComplete: count >= total };
    } catch (e) {
      return { awarded: false, alreadyStamped: false, date: dateStr, total: 0, allComplete: false };
    }
  }

  function triggerPendingCelebration() {
    if (activeQuiz.autoTimer) {
      clearTimeout(activeQuiz.autoTimer);
      activeQuiz.autoTimer = null;
    }

    var res = activeQuiz.pendingCelebrationResult;
    var pId = activeQuiz.placeId;
    activeQuiz.pendingCelebrationResult = null;

    if (!res || !res.awarded || !pId) return;

    var modalEl = document.getElementById('quizModal');
    var modalInst = (modalEl && window.bootstrap) ? bootstrap.Modal.getInstance(modalEl) : null;

    if (modalInst && modalEl.classList.contains('show')) {
      modalEl.addEventListener('hidden.bs.modal', function onHidden() {
        if (typeof window.celebrateStamp === 'function') {
          window.celebrateStamp(pId, res);
        }
      }, { once: true });
      modalInst.hide();
    } else if (typeof window.celebrateStamp === 'function') {
      window.celebrateStamp(pId, res);
    }
  }

  function openPlaceQuiz(placeId) {
    var list = getPlacesList();
    var place = list.find(function (p) { return p.id === placeId; });
    if (!place || !place.quiz || !place.quiz.length) return;

    if (activeQuiz.autoTimer) {
      clearTimeout(activeQuiz.autoTimer);
      activeQuiz.autoTimer = null;
    }

    activeQuiz.placeId = place.id;
    activeQuiz.currentQuestionIndex = 0;
    activeQuiz.score = 0;
    activeQuiz.questions = place.quiz;
    activeQuiz.pendingCelebrationResult = null;

    var modalEl = document.getElementById('quizModal');
    if (!modalEl) return;

    var titleEl = document.getElementById('quiz-place-title');
    if (titleEl) {
      titleEl.textContent = place.name + ' Heritage Quiz';
    }

    renderQuizQuestion();

    if (window.bootstrap && window.bootstrap.Modal) {
      var modalInstance = bootstrap.Modal.getOrCreateInstance(modalEl);
      modalInstance.show();
    }
  }

  function renderQuizQuestion() {
    var container = document.getElementById('quiz-content-area');
    if (!container) return;

    var qIndex = activeQuiz.currentQuestionIndex;
    var totalQ = activeQuiz.questions.length;

    if (qIndex >= totalQ) {
      var passed = (activeQuiz.score >= 2);
      var stampResult = passed ? safeAwardStamp(activeQuiz.placeId) : null;
      var statusBadgeHtml = '';

      if (!passed) {
        statusBadgeHtml = '<div class="alert alert-warning d-inline-block px-4 py-2 rounded-pill">Score at least 2/' + totalQ + ' to earn this stamp. Explore the landmark details and try again!</div>';
      } else if (stampResult && stampResult.alreadyStamped) {
        statusBadgeHtml = '<div class="alert alert-info d-inline-block px-4 py-2 rounded-pill"><i class="bi bi-patch-check-fill me-1"></i> Already Stamped on ' + stampResult.date + ' (No duplicate awarded)</div>';
      } else if (stampResult && stampResult.awarded) {
        statusBadgeHtml = '<div class="alert alert-success d-inline-block px-4 py-2 rounded-pill shadow-sm"><i class="bi bi-patch-check-fill me-1"></i> Stamp Earned! (' + stampResult.date + ')</div>';
        activeQuiz.pendingCelebrationResult = stampResult;
      }

      container.innerHTML = [
        '<div class="text-center py-4">',
        '  <div class="mb-3 fs-1">' + (passed ? '🏆' : '📚') + '</div>',
        '  <h4 class="text-maroon fw-bold mb-2">' + (passed ? 'Congratulations, Heritage Explorer!' : 'Nice Attempt!') + '</h4>',
        '  <p class="text-muted mb-3">You answered <strong>' + activeQuiz.score + ' out of ' + totalQ + '</strong> questions correctly.</p>',
        '  ' + statusBadgeHtml,
        '  <div class="mt-4 d-flex justify-content-center gap-2">',
        (!passed ? '<button type="button" id="btn-retry-quiz" class="btn btn-gold rounded-pill px-4" aria-label="Try quiz again">Try Again</button>' : ''),
        (passed && stampResult && stampResult.awarded
          ? '<button type="button" id="btn-claim-stamp" class="btn btn-gold rounded-pill px-4 fw-bold" aria-label="Claim stamp and celebrate"><i class="bi bi-patch-check-fill me-1" aria-hidden="true"></i> Stamp My Trail!</button>'
          : '<button type="button" class="btn btn-outline-maroon rounded-pill px-4" data-bs-dismiss="modal" aria-label="Continue exploring the trail">Continue Trail</button>'
        ),
        '  </div>',
        '</div>'
      ].join('\n');

      var retryBtn = document.getElementById('btn-retry-quiz');
      if (retryBtn) {
        retryBtn.addEventListener('click', function () {
          activeQuiz.currentQuestionIndex = 0;
          activeQuiz.score = 0;
          renderQuizQuestion();
        });
      }

      var claimBtn = document.getElementById('btn-claim-stamp');
      if (claimBtn) {
        claimBtn.addEventListener('click', triggerPendingCelebration);
      }

      // Automatically proceed into the ink-stamp celebration after a short beat on pass
      if (passed && stampResult && stampResult.awarded) {
        activeQuiz.autoTimer = setTimeout(triggerPendingCelebration, 900);
      }
      return;
    }

    var q = activeQuiz.questions[qIndex];
    var optionsHtml = q.options.map(function (opt, optIdx) {
      var letter = String.fromCharCode(65 + optIdx);
      return [
        '<button type="button" class="btn btn-outline-secondary w-100 text-start p-3 rounded-3 mb-2 quiz-opt-btn" data-opt-idx="' + optIdx + '" aria-label="Option ' + letter + ': ' + opt.replace(/"/g, '&quot;') + '">',
        '  <span class="fw-bold me-2 text-maroon">' + letter + '.</span> ' + opt,
        '</button>'
      ].join('');
    }).join('\n');

    container.innerHTML = [
      '<div class="quiz-step">',
      '  <div class="d-flex justify-content-between align-items-center mb-3 small text-muted">',
      '    <span class="fw-semibold">Question ' + (qIndex + 1) + ' of ' + totalQ + '</span>',
      '    <span class="badge bg-cream-subtle text-maroon border border-warning-subtle px-2 py-1">Score: ' + activeQuiz.score + '</span>',
      '  </div>',
      '  <h5 class="fw-bold text-dark mb-4">' + q.question + '</h5>',
      '  <div class="quiz-options-group">' + optionsHtml + '</div>',
      '  <div id="quiz-feedback" class="mt-3" style="display: none;"></div>',
      '</div>'
    ].join('\n');

    container.querySelectorAll('.quiz-opt-btn').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        var chosenIdx = parseInt(e.currentTarget.getAttribute('data-opt-idx'), 10);
        handleQuizAnswer(chosenIdx, q);
      });
    });
  }

  function handleQuizAnswer(chosenIdx, questionObj) {
    var container = document.getElementById('quiz-content-area');
    var feedbackEl = document.getElementById('quiz-feedback');
    if (!container || !feedbackEl) return;

    var buttons = container.querySelectorAll('.quiz-opt-btn');
    buttons.forEach(function (b) { b.disabled = true; });

    var isCorrect = (chosenIdx === questionObj.correctIndex);
    if (isCorrect) {
      activeQuiz.score++;
      buttons[chosenIdx].classList.remove('btn-outline-secondary');
      buttons[chosenIdx].classList.add('btn-success', 'text-white');
    } else {
      buttons[chosenIdx].classList.remove('btn-outline-secondary');
      buttons[chosenIdx].classList.add('btn-danger', 'text-white');
      if (buttons[questionObj.correctIndex]) {
        buttons[questionObj.correctIndex].classList.remove('btn-outline-secondary');
        buttons[questionObj.correctIndex].classList.add('btn-success', 'text-white');
      }
    }

    feedbackEl.style.display = 'block';
    feedbackEl.innerHTML = [
      '<div class="p-3 rounded-3 ' + (isCorrect ? 'bg-success-subtle text-success' : 'bg-danger-subtle text-danger') + ' mb-3 small">',
      '  <strong>' + (isCorrect ? 'Correct!' : 'Not quite.') + '</strong> ' + (questionObj.explanation || ''),
      '</div>',
      '<div class="text-end">',
      '  <button type="button" id="btn-next-quiz-q" class="btn btn-gold rounded-pill px-4" aria-label="' + (activeQuiz.currentQuestionIndex + 1 >= activeQuiz.questions.length ? 'See quiz results' : 'Go to next question') + '">',
      (activeQuiz.currentQuestionIndex + 1 >= activeQuiz.questions.length ? 'See Results' : 'Next Question') + ' <i class="bi bi-arrow-right ms-1" aria-hidden="true"></i>',
      '  </button>',
      '</div>'
    ].join('\n');

    var nextBtn = document.getElementById('btn-next-quiz-q');
    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        activeQuiz.currentQuestionIndex++;
        renderQuizQuestion();
      });
    }
  }

  function initQuiz() {
    var modalEl = document.getElementById('quizModal');
    if (modalEl) {
      modalEl.addEventListener('hidden.bs.modal', function () {
        if (activeQuiz.pendingCelebrationResult) {
          triggerPendingCelebration();
        }
      });
    }
  }

  window.initQuiz = initQuiz;
  window.openPlaceQuiz = openPlaceQuiz;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initQuiz);
  } else {
    initQuiz();
  }

})();
