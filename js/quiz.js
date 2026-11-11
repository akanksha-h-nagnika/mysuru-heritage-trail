// Mysuru's Heritage Trail - Interactive Quiz Engine
// Classic script for file:// and HTTP compatibility

(function () {
  'use strict';

  var activeQuiz = {
    placeId: null,
    currentQuestionIndex: 0,
    score: 0,
    questions: []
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

  function awardQuizStamp(placeId) {
    try {
      var raw = localStorage.getItem('mysuruStamps');
      var data = {};
      if (raw) {
        var parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          parsed.forEach(function (id) { data[id] = true; });
        } else if (typeof parsed === 'object' && parsed !== null) {
          data = Object.assign({}, parsed);
        }
      }

      data[placeId] = true;
      localStorage.setItem('mysuruStamps', JSON.stringify(data));

      // Notify trail controller to re-render progress & visited badges
      if (typeof window.renderTrail === 'function') {
        window.renderTrail();
      }
    } catch (e) {
      console.error('Error saving stamp from quiz:', e);
    }
  }

  function openPlaceQuiz(placeId) {
    var list = getPlacesList();
    var place = list.find(function (p) { return p.id === placeId; });
    if (!place || !place.quiz || !place.quiz.length) {
      return;
    }

    activeQuiz.placeId = place.id;
    activeQuiz.currentQuestionIndex = 0;
    activeQuiz.score = 0;
    activeQuiz.questions = place.quiz;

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
      if (passed) {
        awardQuizStamp(activeQuiz.placeId);
      }

      container.innerHTML = [
        '<div class="text-center py-4">',
        '  <div class="mb-3 fs-1">' + (passed ? '🏆' : '📚') + '</div>',
        '  <h4 class="text-maroon fw-bold mb-2">' + (passed ? 'Congratulations, Heritage Explorer!' : 'Nice Attempt!') + '</h4>',
        '  <p class="text-muted mb-3">You answered <strong>' + activeQuiz.score + ' out of ' + totalQ + '</strong> questions correctly.</p>',
        '  ' + (passed
          ? '<div class="alert alert-success d-inline-block px-4 py-2 rounded-pill shadow-sm"><i class="bi bi-patch-check-fill me-1"></i> Official Passport Stamp Earned!</div>'
          : '<div class="alert alert-warning d-inline-block px-4 py-2 rounded-pill">Score at least 2/' + totalQ + ' to earn this stamp. Explore the landmark details and try again!</div>'
        ),
        '  <div class="mt-4 d-flex justify-content-center gap-2">',
        (!passed ? '<button type="button" id="btn-retry-quiz" class="btn btn-gold rounded-pill px-4">Try Again</button>' : ''),
        '    <button type="button" class="btn btn-outline-maroon rounded-pill px-4" data-bs-dismiss="modal">Continue Trail</button>',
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
      return;
    }

    var q = activeQuiz.questions[qIndex];
    var optionsHtml = q.options.map(function (opt, optIdx) {
      return [
        '<button type="button" class="btn btn-outline-secondary w-100 text-start p-3 rounded-3 mb-2 quiz-opt-btn" data-opt-idx="' + optIdx + '">',
        '  <span class="fw-bold me-2 text-maroon">' + String.fromCharCode(65 + optIdx) + '.</span> ' + opt,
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
      '  <button type="button" id="btn-next-quiz-q" class="btn btn-gold rounded-pill px-4">',
      (activeQuiz.currentQuestionIndex + 1 >= activeQuiz.questions.length ? 'See Results' : 'Next Question') + ' <i class="bi bi-arrow-right ms-1"></i>',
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
    // Ready for triggers via window.openPlaceQuiz
  }

  window.initQuiz = initQuiz;
  window.openPlaceQuiz = openPlaceQuiz;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initQuiz);
  } else {
    initQuiz();
  }

})();
