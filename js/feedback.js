// Mysuru's Heritage Trail - Feedback Form & Recent Reviews
// Classic script for direct file:// and HTTP compatibility

(function () {
  'use strict';

  var STORAGE_KEY = 'mysuruFeedback';
  var inMemoryFeedback = [];
  var isSubmitting = false;
  var currentRating = 0;

  var NAME_REGEX = /^[a-zA-Z\s'.,\-]+$/;
  var EMAIL_REGEX = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

  var ratingDescriptions = {
    1: '1 / 5 • Poor',
    2: '2 / 5 • Fair',
    3: '3 / 5 • Good',
    4: '4 / 5 • Very Good',
    5: '5 / 5 • Excellent'
  };

  function prefersReducedMotion() {
    return Boolean(
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  function getStoredFeedback() {
    try {
      if (typeof window.localStorage === 'undefined' || !window.localStorage) {
        return inMemoryFeedback.slice();
      }
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return inMemoryFeedback.slice();
      }
      var parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed;
      }
      return inMemoryFeedback.slice();
    } catch (err) {
      return inMemoryFeedback.slice();
    }
  }

  function saveFeedback(entry) {
    var list = getStoredFeedback();
    list.unshift(entry);
    inMemoryFeedback = list.slice();
    try {
      if (window.localStorage) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
      }
    } catch (err) {
      // Storage unavailable or quota exceeded; continues in memory
    }
    return list;
  }

  function formatDate(isoStr) {
    try {
      var d = new Date(isoStr);
      if (isNaN(d.getTime())) {
        return 'Recently';
      }
      return d.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch (e) {
      return 'Recently';
    }
  }

  function populateFavouriteStops() {
    var select = document.getElementById('feedback-favourite-stop');
    if (!select) return;

    var placesList = Array.isArray(window.places) ? window.places : [];
    for (var i = 0; i < placesList.length; i++) {
      var place = placesList[i];
      if (place && place.name) {
        var opt = document.createElement('option');
        opt.value = place.name;
        opt.textContent = place.name;
        select.appendChild(opt);
      }
    }
  }

  function initFeedback() {
    var form = document.getElementById('feedback-form');
    var nameInput = document.getElementById('feedback-name');
    var emailInput = document.getElementById('feedback-email');
    var commentsInput = document.getElementById('feedback-comments');
    var starWidget = document.getElementById('star-rating-widget');
    var submitBtn = document.getElementById('feedback-submit-btn');
    var counterEl = document.getElementById('comments-counter');
    var ratingTextEl = document.getElementById('rating-label-text');

    if (!form || !nameInput || !emailInput || !commentsInput || !starWidget || !submitBtn) {
      return;
    }

    populateFavouriteStops();

    // ------------------------------------------------------------------------
    // Star Rating Widget Logic
    // ------------------------------------------------------------------------
    var starButtons = Array.from(starWidget.querySelectorAll('.star-btn'));

    function updateStarVisuals(highlightUpTo) {
      for (var i = 0; i < starButtons.length; i++) {
        var starNum = i + 1;
        var icon = starButtons[i].querySelector('i');
        if (starNum <= highlightUpTo) {
          starButtons[i].classList.add('is-filled');
          if (icon) {
            icon.className = 'bi bi-star-fill';
          }
        } else {
          starButtons[i].classList.remove('is-filled');
          if (icon) {
            icon.className = 'bi bi-star';
          }
        }
      }
    }

    function setRating(rating, shouldFocus) {
      currentRating = Math.max(0, Math.min(5, rating));

      for (var i = 0; i < starButtons.length; i++) {
        var starNum = i + 1;
        var isChecked = starNum === currentRating;
        starButtons[i].setAttribute('aria-checked', isChecked ? 'true' : 'false');
        if (currentRating > 0) {
          starButtons[i].setAttribute('tabindex', isChecked ? '0' : '-1');
        } else {
          starButtons[i].setAttribute('tabindex', i === 0 ? '0' : '-1');
        }
      }

      updateStarVisuals(currentRating);

      if (ratingTextEl) {
        ratingTextEl.textContent = ratingDescriptions[currentRating] || '';
      }

      if (shouldFocus && currentRating >= 1 && currentRating <= 5) {
        starButtons[currentRating - 1].focus();
      }

      if (currentRating > 0 && starWidget.classList.contains('is-invalid')) {
        validateRating(true);
      }
      checkFormValidity();
    }

    starButtons.forEach(function (btn) {
      var starVal = parseInt(btn.getAttribute('data-star'), 10);

      btn.addEventListener('mouseenter', function () {
        updateStarVisuals(starVal);
      });

      btn.addEventListener('click', function () {
        setRating(starVal, true);
      });
    });

    starWidget.addEventListener('mouseleave', function () {
      updateStarVisuals(currentRating);
    });

    // Touch support for star widget
    starWidget.addEventListener('touchend', function (e) {
      if (!e.changedTouches || e.changedTouches.length === 0) return;
      var touch = e.changedTouches[0];
      var target = document.elementFromPoint(touch.clientX, touch.clientY);
      if (target) {
        var btn = target.closest('.star-btn');
        if (btn) {
          e.preventDefault();
          var starVal = parseInt(btn.getAttribute('data-star'), 10);
          setRating(starVal, false);
        }
      }
    });

    // Keyboard support: Arrow keys, Home, End, Space, Enter
    starWidget.addEventListener('keydown', function (e) {
      var key = e.key;
      var handled = false;
      var newRating = currentRating;

      if (key === 'ArrowRight' || key === 'ArrowUp') {
        newRating = currentRating < 5 ? (currentRating === 0 ? 1 : currentRating + 1) : 5;
        handled = true;
      } else if (key === 'ArrowLeft' || key === 'ArrowDown') {
        newRating = currentRating > 1 ? currentRating - 1 : 1;
        handled = true;
      } else if (key === 'Home') {
        newRating = 1;
        handled = true;
      } else if (key === 'End') {
        newRating = 5;
        handled = true;
      } else if (key === ' ' || key === 'Enter') {
        var activeEl = document.activeElement;
        if (activeEl && activeEl.hasAttribute('data-star')) {
          newRating = parseInt(activeEl.getAttribute('data-star'), 10);
          handled = true;
        }
      }

      if (handled) {
        e.preventDefault();
        setRating(newRating, true);
      }
    });

    // ------------------------------------------------------------------------
    // Validation Logic
    // ------------------------------------------------------------------------
    function setFieldState(inputEl, errorEl, isValid, errorMsg, showError) {
      if (isValid) {
        inputEl.classList.remove('is-invalid');
        inputEl.setAttribute('aria-invalid', 'false');
        if (errorEl) {
          errorEl.textContent = '';
          errorEl.style.display = 'none';
        }
      } else if (showError) {
        inputEl.classList.add('is-invalid');
        inputEl.setAttribute('aria-invalid', 'true');
        if (errorEl) {
          errorEl.textContent = errorMsg;
          errorEl.style.display = 'block';
        }
      }
      return isValid;
    }

    function validateName(showError) {
      var val = nameInput.value.trim();
      var errorEl = document.getElementById('name-error');
      var isValid = true;
      var msg = '';

      if (!val) {
        isValid = false;
        msg = 'Please enter your name.';
      } else if (val.length < 2) {
        isValid = false;
        msg = 'Name must be at least 2 characters.';
      } else if (val.length > 40) {
        isValid = false;
        msg = 'Name cannot exceed 40 characters.';
      } else if (!NAME_REGEX.test(val)) {
        isValid = false;
        msg = 'Name can only contain letters, spaces and basic punctuation.';
      }

      return setFieldState(nameInput, errorEl, isValid, msg, showError);
    }

    function validateEmail(showError) {
      var val = emailInput.value.trim();
      var errorEl = document.getElementById('email-error');
      var isValid = true;
      var msg = '';

      if (!val) {
        isValid = false;
        msg = 'Please enter your email address.';
      } else if (!EMAIL_REGEX.test(val)) {
        isValid = false;
        msg = 'Please enter a valid email address (e.g. name@example.com).';
      }

      return setFieldState(emailInput, errorEl, isValid, msg, showError);
    }

    function validateRating(showError) {
      var errorEl = document.getElementById('rating-error');
      var isValid = currentRating >= 1 && currentRating <= 5;
      var msg = isValid ? '' : 'Please select an overall experience rating (1 to 5 stars).';
      return setFieldState(starWidget, errorEl, isValid, msg, showError);
    }

    function validateComments(showError) {
      var val = commentsInput.value.trim();
      var errorEl = document.getElementById('comments-error');
      var isValid = true;
      var msg = '';

      if (!val) {
        isValid = false;
        msg = 'Please write a comment about your experience.';
      } else if (val.length < 10) {
        isValid = false;
        msg = 'Comments must be at least 10 characters (currently ' + val.length + ').';
      } else if (val.length > 500) {
        isValid = false;
        msg = 'Comments cannot exceed 500 characters.';
      }

      return setFieldState(commentsInput, errorEl, isValid, msg, showError);
    }

    function isFormValid() {
      return (
        validateName(false) &&
        validateEmail(false) &&
        validateRating(false) &&
        validateComments(false)
      );
    }

    function checkFormValidity() {
      if (isSubmitting) {
        submitBtn.disabled = true;
        return;
      }
      submitBtn.disabled = !isFormValid();
    }

    // Live character counter for comments
    commentsInput.addEventListener('input', function () {
      var len = commentsInput.value.length;
      if (counterEl) {
        counterEl.textContent = len + ' / 500 characters';
        if (len > 500) {
          counterEl.classList.add('text-danger');
        } else {
          counterEl.classList.remove('text-danger');
        }
      }

      if (commentsInput.classList.contains('is-invalid')) {
        validateComments(true);
      }
      checkFormValidity();
    });

    // Blur validation
    nameInput.addEventListener('blur', function () {
      validateName(true);
    });

    emailInput.addEventListener('blur', function () {
      validateEmail(true);
    });

    commentsInput.addEventListener('blur', function () {
      validateComments(true);
    });

    starWidget.addEventListener('focusout', function (e) {
      if (!starWidget.contains(e.relatedTarget)) {
        if (currentRating === 0) {
          validateRating(true);
        }
      }
    });

    // Live correction on input
    nameInput.addEventListener('input', function () {
      if (nameInput.classList.contains('is-invalid')) {
        validateName(true);
      }
      checkFormValidity();
    });

    emailInput.addEventListener('input', function () {
      if (emailInput.classList.contains('is-invalid')) {
        validateEmail(true);
      }
      checkFormValidity();
    });

    // ------------------------------------------------------------------------
    // Submission Handler
    // ------------------------------------------------------------------------
    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var vName = validateName(true);
      var vEmail = validateEmail(true);
      var vRating = validateRating(true);
      var vComments = validateComments(true);

      if (!vName || !vEmail || !vRating || !vComments) {
        if (!vName) {
          nameInput.focus();
        } else if (!vEmail) {
          emailInput.focus();
        } else if (!vRating) {
          starButtons[0].focus();
        } else if (!vComments) {
          commentsInput.focus();
        }
        return;
      }

      isSubmitting = true;
      submitBtn.disabled = true;

      // Collect likes checkboxes
      var selectedLikes = [];
      var likeBoxes = form.querySelectorAll('.feedback-checkbox:checked');
      for (var i = 0; i < likeBoxes.length; i++) {
        selectedLikes.push(likeBoxes[i].value);
      }

      var favStopSelect = document.getElementById('feedback-favourite-stop');
      var favStopVal = favStopSelect ? favStopSelect.value : '';

      var entry = {
        id: 'fb-' + Date.now() + '-' + Math.floor(Math.random() * 100000),
        name: nameInput.value.trim(),
        email: emailInput.value.trim(),
        rating: currentRating,
        favouriteStop: favStopVal,
        likes: selectedLikes,
        comments: commentsInput.value.trim(),
        date: new Date().toISOString()
      };

      saveFeedback(entry);

      // Thank-you message
      showThankYouMessage(entry.name);

      // Reset form
      form.reset();
      setRating(0, false);
      if (counterEl) {
        counterEl.textContent = '0 / 500 characters';
        counterEl.classList.remove('text-danger');
      }

      nameInput.classList.remove('is-invalid');
      emailInput.classList.remove('is-invalid');
      commentsInput.classList.remove('is-invalid');
      starWidget.classList.remove('is-invalid');

      var errors = form.querySelectorAll('.feedback-field-error');
      for (var j = 0; j < errors.length; j++) {
        errors[j].textContent = '';
        errors[j].style.display = 'none';
      }

      isSubmitting = false;
      checkFormValidity();

      // Refresh recent feedback list
      renderRecentFeedback();
    });

    // ------------------------------------------------------------------------
    // Thank You Message
    // ------------------------------------------------------------------------
    function showThankYouMessage(fullName) {
      var successCard = document.getElementById('feedback-success-card');
      var successHeading = document.getElementById('success-heading');
      var successMsg = document.getElementById('success-message');

      if (!successCard || !successHeading || !successMsg) return;

      var firstName = fullName.trim().split(/\s+/)[0] || 'Traveller';
      successHeading.textContent = 'Thank You, ' + firstName + '!';
      successMsg.textContent = 'Your feedback has been received. Thank you for walking through Mysuru\'s royal heritage with us.';

      successCard.style.display = 'block';

      // Re-trigger animated checkmark
      var checkCircle = successCard.querySelector('.feedback-checkmark-circle');
      var checkPath = successCard.querySelector('.feedback-checkmark-check');
      if (checkCircle && checkPath) {
        checkCircle.style.animation = 'none';
        checkPath.style.animation = 'none';
        void checkCircle.offsetHeight; // trigger reflow
        checkCircle.style.animation = '';
        checkPath.style.animation = '';
      }

      if (prefersReducedMotion()) {
        successCard.scrollIntoView({ block: 'center' });
      } else {
        successCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }

    // Initial load: render recent feedback
    renderRecentFeedback();
    checkFormValidity();
  }

  // --------------------------------------------------------------------------
  // Recent Feedback Renderer (DOM-only with textContent, NO innerHTML with user data)
  // --------------------------------------------------------------------------
  function renderRecentFeedback() {
    var container = document.getElementById('recent-feedback-list');
    if (!container) return;

    container.innerHTML = '';
    var list = getStoredFeedback();
    var recent = list.slice(0, 5);

    if (recent.length === 0) {
      var emptyCard = document.createElement('div');
      emptyCard.className = 'feedback-empty-card p-4 text-center rounded-3';

      var icon = document.createElement('i');
      icon.className = 'bi bi-chat-heart text-warning fs-2 d-block mb-2';
      icon.setAttribute('aria-hidden', 'true');
      emptyCard.appendChild(icon);

      var emptyText = document.createElement('p');
      emptyText.className = 'mb-0 fw-semibold text-maroon';
      emptyText.textContent = 'Be the first to leave feedback.';
      emptyCard.appendChild(emptyText);

      container.appendChild(emptyCard);
      return;
    }

    for (var i = 0; i < recent.length; i++) {
      var item = recent[i];
      var card = document.createElement('article');
      card.className = 'feedback-card p-3 p-md-4 rounded-3 shadow-sm';

      // Header: Avatar + First Name + Stars + Date
      var headerRow = document.createElement('div');
      headerRow.className = 'd-flex flex-wrap justify-content-between align-items-center gap-2 mb-2';

      var authorWrap = document.createElement('div');
      authorWrap.className = 'd-flex align-items-center gap-2';

      var firstName = (item.name || '').trim().split(/\s+/)[0] || 'Traveller';
      var initial = firstName.charAt(0).toUpperCase();

      var avatar = document.createElement('span');
      avatar.className = 'feedback-author-avatar';
      avatar.setAttribute('aria-hidden', 'true');
      avatar.textContent = initial;
      authorWrap.appendChild(avatar);

      var nameAndStars = document.createElement('div');
      var nameHeading = document.createElement('h3');
      nameHeading.className = 'h6 font-display fw-bold text-maroon mb-0';
      nameHeading.textContent = firstName;
      nameAndStars.appendChild(nameHeading);

      var starsWrap = document.createElement('div');
      starsWrap.className = 'feedback-stars';
      var ratingVal = Math.max(1, Math.min(5, Number(item.rating) || 5));
      starsWrap.setAttribute('aria-label', ratingVal + ' out of 5 stars');

      for (var s = 1; s <= 5; s++) {
        var starIcon = document.createElement('i');
        starIcon.className = s <= ratingVal ? 'bi bi-star-fill text-warning me-1' : 'bi bi-star text-muted me-1';
        starIcon.setAttribute('aria-hidden', 'true');
        starsWrap.appendChild(starIcon);
      }
      nameAndStars.appendChild(starsWrap);
      authorWrap.appendChild(nameAndStars);
      headerRow.appendChild(authorWrap);

      var dateEl = document.createElement('time');
      dateEl.className = 'small text-muted';
      dateEl.setAttribute('datetime', item.date || '');
      dateEl.textContent = formatDate(item.date);
      headerRow.appendChild(dateEl);

      card.appendChild(headerRow);

      // Favourite Stop Badge
      if (item.favouriteStop && item.favouriteStop !== 'No favourite yet') {
        var favWrap = document.createElement('div');
        favWrap.className = 'mb-2';
        var favBadge = document.createElement('span');
        favBadge.className = 'badge bg-cream-subtle text-maroon border border-warning-subtle fw-medium';
        favBadge.textContent = 'Favourite stop: ' + item.favouriteStop;
        favWrap.appendChild(favBadge);
        card.appendChild(favWrap);
      }

      // Likes Badges
      if (Array.isArray(item.likes) && item.likes.length > 0) {
        var likesWrap = document.createElement('div');
        likesWrap.className = 'd-flex flex-wrap gap-1 mb-2';
        for (var k = 0; k < item.likes.length; k++) {
          var likeBadge = document.createElement('span');
          likeBadge.className = 'badge bg-warning-subtle text-dark border border-warning';
          likeBadge.style.fontSize = '0.75rem';
          likeBadge.textContent = item.likes[k];
          likesWrap.appendChild(likeBadge);
        }
        card.appendChild(likesWrap);
      }

      // Comments
      var commentEl = document.createElement('p');
      commentEl.className = 'feedback-card-comment mb-0 text-break';
      commentEl.textContent = item.comments || '';
      card.appendChild(commentEl);

      container.appendChild(card);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initFeedback);
  } else {
    initFeedback();
  }
})();
