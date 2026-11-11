// Mysuru's Heritage Trail - Vintage Heritage Passport Booklet Controller
// Classic script for seamless execution via file:// and HTTP servers

(function () {
  'use strict';

  var STAMP_ROTATIONS = [-14, 9, -8, 13, -11, 7, -15, 10, -7, 12];
  var TRAVELLER_NAME_KEY = 'mysuruTravellerName';
  var memoryCleared = false;
  var memoryTravellerName = '';
  var isEditingName = false;

  function sanitizeTravellerName(raw) {
    var collapsed = String(raw || '').trim().replace(/\s+/g, ' ');
    if (!collapsed) return '';
    var cleaned = collapsed.replace(/[^\p{L} .,'-]/gu, '').trim().replace(/\s+/g, ' ');
    if (cleaned.length > 30) {
      cleaned = cleaned.slice(0, 30).trim();
    }
    return /\p{L}/u.test(cleaned) ? cleaned : '';
  }

  function validateTravellerNameInput(raw) {
    var collapsed = String(raw || '').trim().replace(/\s+/g, ' ');
    if (!collapsed) {
      return { valid: false, value: '', error: 'Please enter your name.' };
    }
    if (collapsed.length > 30) {
      return { valid: false, value: '', error: 'Name must be 30 characters or fewer.' };
    }
    if (!/^[\p{L} .,'-]+$/u.test(collapsed)) {
      return { valid: false, value: '', error: "Use letters, spaces, and basic punctuation (.'-,) only." };
    }
    if (!/\p{L}/u.test(collapsed)) {
      return { valid: false, value: '', error: 'Please include at least one letter.' };
    }
    return { valid: true, value: collapsed, error: '' };
  }

  function getTravellerName() {
    if (memoryTravellerName) {
      return memoryTravellerName;
    }
    try {
      var stored = localStorage.getItem(TRAVELLER_NAME_KEY);
      if (stored) {
        var clean = sanitizeTravellerName(stored);
        if (clean) {
          memoryTravellerName = clean;
          return clean;
        }
      }
    } catch (e) {
      // Safe fallback when localStorage is unavailable
    }
    return '';
  }

  function saveTravellerName(name) {
    memoryTravellerName = name;
    try {
      localStorage.setItem(TRAVELLER_NAME_KEY, name);
    } catch (e) {
      // Continue cleanly using in-memory fallback
    }
  }

  function getPlacesData() {
    if (typeof window !== 'undefined' && Array.isArray(window.places)) {
      return window.places;
    }
    if (typeof places !== 'undefined' && Array.isArray(places)) {
      return places;
    }
    return [];
  }

  function prefersReducedMotion() {
    return typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function getStampsMap() {
    var result = {};
    if (memoryCleared) return result;
    try {
      var raw = localStorage.getItem('mysuruStamps');
      if (!raw) return result;
      var parsed = JSON.parse(raw);

      if (Array.isArray(parsed)) {
        parsed.forEach(function (id) {
          if (typeof id === 'string' && id) result[id] = 'Visited';
        });
      } else if (typeof parsed === 'object' && parsed !== null) {
        Object.keys(parsed).forEach(function (k) {
          var val = parsed[k];
          if (typeof val === 'string' && val.trim() !== '') {
            result[k] = val;
          } else if (val === true) {
            result[k] = 'Visited';
          }
        });
      }
    } catch (e) {
      // Safe fallback when localStorage is blocked or unavailable
    }
    return result;
  }

  function clearAllStamps() {
    memoryCleared = true;
    try {
      localStorage.removeItem('mysuruStamps');
    } catch (e) {
      // Safe silent fallback if localStorage cannot be modified
    }
  }

  function launchPassportConfetti() {
    if (prefersReducedMotion()) return;

    var canvas = document.createElement('canvas');
    canvas.style.position = 'fixed';
    canvas.style.inset = '0';
    canvas.style.width = '100vw';
    canvas.style.height = '100vh';
    canvas.style.pointerEvents = 'none';
    canvas.style.zIndex = '99999';
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    document.body.appendChild(canvas);

    var ctx = canvas.getContext('2d');
    if (!ctx) {
      canvas.remove();
      return;
    }

    var colors = ['#F4C95D', '#FFD768', '#E5A93B', '#7B2D26', '#FFF8E1', '#D4AF37'];
    var particles = [];
    for (var i = 0; i < 75; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: -20 - Math.random() * 140,
        vx: (Math.random() - 0.5) * 4,
        vy: 3 + Math.random() * 5,
        w: 8 + Math.random() * 6,
        h: 5 + Math.random() * 5,
        rot: Math.random() * 360,
        vRot: (Math.random() - 0.5) * 12,
        color: colors[i % colors.length],
        alpha: 1
      });
    }

    var startTime = performance.now();
    var duration = 2600;

    function tick(now) {
      var elapsed = now - startTime;
      if (elapsed >= duration) {
        canvas.remove();
        return;
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(function (p) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.12;
        p.rot += p.vRot;

        if (elapsed > duration - 650) {
          p.alpha = Math.max(0, (duration - elapsed) / 650);
        }

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rot * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });

      requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }

  function renderPassport() {
    var grid = document.getElementById('passport-stamps-grid');
    if (!grid) return;

    var placesList = getPlacesData();
    if (!placesList.length) return;

    var stamps = getStampsMap();
    var totalCount = placesList.length;
    var stampedCount = placesList.filter(function (p) { return Boolean(stamps[p.id]); }).length;
    var pct = Math.round((stampedCount / totalCount) * 100);

    // Progress text & bar
    var progressTextEl = document.getElementById('passport-progress-text');
    if (progressTextEl) {
      progressTextEl.textContent = stampedCount + ' of ' + totalCount + ' stamps collected';
    }

    var progressBarEl = document.getElementById('passport-progress-bar');
    if (progressBarEl) {
      progressBarEl.style.width = pct + '%';
      progressBarEl.setAttribute('aria-valuenow', pct);
    }

    var navBadge = document.getElementById('nav-stamps-badge');
    if (navBadge) {
      navBadge.textContent = stampedCount + '/' + totalCount;
    }

    var resetBtn = document.getElementById('btn-reset-progress');
    if (resetBtn) {
      resetBtn.disabled = (stampedCount === 0);
    }

    // Personalised heading, Edit name link & inline name form
    renderTravellerHeader();

    // All 10 Celebratory Banner + Confetti
    var completeBanner = document.getElementById('passport-complete-banner');
    var completeHeading = document.getElementById('passport-complete-heading');
    var travellerName = getTravellerName();
    if (completeHeading) {
      completeHeading.textContent = travellerName
        ? 'Trail Complete — Congratulations, ' + travellerName + '!'
        : 'Trail Complete — Congratulations, Royal Explorer!';
    }
    if (completeBanner) {
      if (stampedCount === totalCount && totalCount > 0) {
        completeBanner.style.display = 'block';
        if (!window._passportCelebrated) {
          window._passportCelebrated = true;
          launchPassportConfetti();
        }
      } else {
        completeBanner.style.display = 'none';
        window._passportCelebrated = false;
      }
    }

    // Render 10 Stamp Slots
    grid.innerHTML = placesList.map(function (place, idx) {
      var dateStr = stamps[place.id] || null;
      var isStamped = Boolean(dateStr);
      var stopNum = String(idx + 1).padStart(2, '0');
      var angleDeg = STAMP_ROTATIONS[idx % STAMP_ROTATIONS.length];

      var stampSlotHtml = isStamped
        ? [
            '<div class="ink-stamp-seal passport-preview" style="transform: rotate(' + angleDeg + 'deg);" aria-label="Collected stamp for ' + place.name + ' on ' + dateStr + '">',
            '  <div class="ink-stamp-outer">',
            '    <div class="ink-stamp-inner">',
            '      <span class="ink-stamp-top">★ MYSURU TRAIL ★</span>',
            '      <span class="ink-stamp-place">' + place.name + '</span>',
            '      <span class="ink-stamp-date">' + dateStr + '</span>',
            '      <span class="ink-stamp-bottom">HERITAGE VERIFIED</span>',
            '    </div>',
            '  </div>',
            '</div>'
          ].join('\n')
        : [
            '<div class="passport-slot-pending mx-auto d-flex flex-column align-items-center justify-content-center" aria-label="' + place.name + ' stamp locked, not yet visited">',
            '  <i class="bi bi-lock-fill fs-4 mb-1" aria-hidden="true"></i>',
            '  <span class="small fw-semibold">Not yet visited</span>',
            '</div>'
          ].join('\n');

      return [
        '<div class="col">',
        '  <div class="card passport-stamp-card h-100 p-3 text-center d-flex flex-column justify-content-between ' + (isStamped ? 'is-collected' : 'is-pending') + '">',
        '    <div>',
        '      <span class="badge bg-cream-subtle text-maroon border border-warning-subtle mb-2">STOP #' + stopNum + '</span>',
        '      <h2 class="h6 fw-bold text-maroon mb-2">' + place.name + '</h2>',
        '    </div>',
        '    <div class="my-2 d-flex align-items-center justify-content-center" style="min-height: 136px;">',
        '      ' + stampSlotHtml,
        '    </div>',
        '    <div class="mt-2">',
        isStamped
          ? '<span class="badge badge-stamped-date rounded-pill px-3 py-1"><i class="bi bi-check-circle-fill me-1" aria-hidden="true"></i>' + dateStr + '</span>'
          : '<a href="trail.html#stop-' + place.id + '" class="btn btn-sm btn-outline-maroon rounded-pill px-3" aria-label="Visit ' + place.name + ' on the trail">Visit Stop</a>',
        '    </div>',
        '  </div>',
        '</div>'
      ].join('\n');
    }).join('\n');
  }

  function setupResetHandlers() {
    var resetBtn = document.getElementById('btn-reset-progress');
    var confirmBtn = document.getElementById('confirm-reset-btn');
    var modalEl = document.getElementById('resetConfirmModal');

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        if (modalEl && window.bootstrap && window.bootstrap.Modal) {
          bootstrap.Modal.getOrCreateInstance(modalEl).show();
        } else if (window.confirm('Reset all collected passport stamps? This cannot be undone.')) {
          clearAllStamps();
          renderPassport();
        }
      });
    }

    if (confirmBtn) {
      confirmBtn.addEventListener('click', function () {
        clearAllStamps();
        if (modalEl && window.bootstrap && window.bootstrap.Modal) {
          var inst = bootstrap.Modal.getInstance(modalEl);
          if (inst) inst.hide();
        }
        renderPassport();
      });
    }
  }

  function renderTravellerHeader() {
    var headingEl = document.getElementById('passport-heading');
    var editBtn = document.getElementById('btn-edit-name');
    var formWrap = document.getElementById('traveller-name-form-wrap');
    var inputEl = document.getElementById('traveller-name-input');
    var cancelBtn = document.getElementById('btn-cancel-name');
    var errorEl = document.getElementById('traveller-name-error');

    var savedName = getTravellerName();

    if (headingEl) {
      headingEl.textContent = savedName
        ? 'Passport of ' + savedName
        : 'Your Heritage Passport';
    }

    if (editBtn) {
      editBtn.style.display = (savedName && !isEditingName) ? 'inline-block' : 'none';
    }

    if (formWrap) {
      var showForm = !savedName || isEditingName;
      formWrap.style.display = showForm ? 'block' : 'none';
      if (cancelBtn) {
        cancelBtn.style.display = (savedName && isEditingName) ? 'inline-block' : 'none';
      }
      if (errorEl) {
        errorEl.style.display = 'none';
        errorEl.textContent = '';
      }
      if (inputEl && isEditingName) {
        inputEl.value = savedName;
      }
    }
  }

  function setupNameFormHandlers() {
    var form = document.getElementById('traveller-name-form');
    var inputEl = document.getElementById('traveller-name-input');
    var errorEl = document.getElementById('traveller-name-error');
    var editBtn = document.getElementById('btn-edit-name');
    var cancelBtn = document.getElementById('btn-cancel-name');

    if (editBtn) {
      editBtn.addEventListener('click', function () {
        isEditingName = true;
        renderTravellerHeader();
        if (inputEl) {
          inputEl.focus();
          inputEl.select();
        }
      });
    }

    if (cancelBtn) {
      cancelBtn.addEventListener('click', function () {
        isEditingName = false;
        renderTravellerHeader();
      });
    }

    if (inputEl && errorEl) {
      inputEl.addEventListener('input', function () {
        if (errorEl.style.display !== 'none') {
          errorEl.style.display = 'none';
          errorEl.textContent = '';
        }
      });
    }

    if (form && inputEl) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var check = validateTravellerNameInput(inputEl.value);
        if (!check.valid) {
          if (errorEl) {
            errorEl.textContent = check.error;
            errorEl.style.display = 'block';
          }
          inputEl.focus();
          return;
        }
        saveTravellerName(check.value);
        isEditingName = false;
        renderPassport();
      });
    }
  }

  function initPassport() {
    memoryCleared = false;
    isEditingName = false;
    renderPassport();
    setupResetHandlers();
    setupNameFormHandlers();
  }

  window.initPassport = initPassport;
  window.renderPassport = renderPassport;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPassport);
  } else {
    initPassport();
  }

})();
