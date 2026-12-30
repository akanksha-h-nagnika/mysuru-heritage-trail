// Mysuru's Heritage Trail - Vertically Scrolling Milestone Trail & Celebration Controller
// Classic script for seamless execution via file:// and HTTP servers

(function () {
  'use strict';

  function getPlacesData() {
    if (typeof window !== 'undefined' && Array.isArray(window.places)) {
      return window.places;
    }
    if (typeof places !== 'undefined' && Array.isArray(places)) {
      return places;
    }
    return [];
  }

  function formatStampDate(dateObj) {
    try {
      var d = dateObj || new Date();
      return d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
    } catch (e) {
      return 'Visited';
    }
  }

  function prefersReducedMotion() {
    return typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  // In-memory session fallback when localStorage is blocked/unavailable
  var sessionStampsCache = {};
  var storageAvailable = null;

  function isStorageAvailable() {
    if (storageAvailable !== null) return storageAvailable;
    try {
      var testKey = '__mht_test__';
      localStorage.setItem(testKey, '1');
      localStorage.removeItem(testKey);
      storageAvailable = true;
    } catch (e) {
      storageAvailable = false;
    }
    return storageAvailable;
  }

  // Canonical localStorage helper for "mysuruStamps": { placeId: "Nov 11, 2026" }
  function getStampsMap() {
    if (!isStorageAvailable()) {
      return Object.assign({}, sessionStampsCache);
    }

    var result = {};
    try {
      var raw = localStorage.getItem('mysuruStamps');
      if (!raw) return result;
      var parsed = JSON.parse(raw);

      if (Array.isArray(parsed)) {
        var fallbackDate = formatStampDate(new Date());
        parsed.forEach(function (id) {
          if (typeof id === 'string' && id) {
            result[id] = fallbackDate;
          }
        });
      } else if (typeof parsed === 'object' && parsed !== null) {
        Object.keys(parsed).forEach(function (k) {
          var val = parsed[k];
          if (typeof val === 'string' && val.trim() !== '') {
            result[k] = val;
          } else if (val === true) {
            result[k] = formatStampDate(new Date());
          }
        });
      }
      sessionStampsCache = Object.assign({}, result);
    } catch (e) {
      return Object.assign({}, sessionStampsCache);
    }
    return result;
  }

  // Award a stamp without duplicating existing stamps
  function awardStamp(placeId) {
    var placesList = getPlacesData();
    var stamps = getStampsMap();

    if (stamps[placeId]) {
      var existingCount = placesList.filter(function (p) { return Boolean(stamps[p.id]); }).length;
      return {
        awarded: false,
        alreadyStamped: true,
        date: stamps[placeId],
        total: existingCount,
        allComplete: existingCount >= placesList.length && placesList.length > 0
      };
    }

    var dateCollected = formatStampDate(new Date());
    stamps[placeId] = dateCollected;
    sessionStampsCache[placeId] = dateCollected;

    if (isStorageAvailable()) {
      try {
        localStorage.setItem('mysuruStamps', JSON.stringify(stamps));
      } catch (e) {
        // Continue smoothly using session memory fallback
      }
    }

    var stampedCount = placesList.filter(function (p) { return Boolean(stamps[p.id]); }).length;
    return {
      awarded: true,
      alreadyStamped: false,
      date: dateCollected,
      total: stampedCount,
      allComplete: stampedCount >= placesList.length && placesList.length > 0
    };
  }

  // Build Circular Maroon Ink Stamp HTML
  function createInkStampHtml(placeName, stampDate, isSlamming) {
    return [
      '<div class="ink-stamp-seal ' + (isSlamming ? 'is-slamming' : 'is-settled') + '" aria-hidden="true">',
      '  <div class="ink-stamp-outer">',
      '    <div class="ink-stamp-inner">',
      '      <span class="ink-stamp-top">★ MYSURU TRAIL ★</span>',
      '      <span class="ink-stamp-place">' + placeName + '</span>',
      '      <span class="ink-stamp-date">' + stampDate + '</span>',
      '      <span class="ink-stamp-bottom">HERITAGE VERIFIED</span>',
      '    </div>',
      '  </div>',
      '</div>'
    ].join('\n');
  }

  // Build the 280px tall 3D model stage container with shimmer & fallback
  function createModelPlaceholderHtml(place, index) {
    var canvasHtml = place.id === 'mysore-palace'
      ? ''
      : '  <canvas class="model-canvas" id="canvas-' + place.id + '" width="400" height="320" aria-hidden="true"></canvas>\n';

    return [
      '<div class="model-placeholder-box place-model-stage" role="button" tabindex="0" data-place-id="' + place.id + '" data-place-index="' + index + '" aria-label="Explore 3D Heritage Model for ' + place.name + '">',
      '  <div class="model-shimmer" id="shimmer-' + place.id + '"></div>',
      canvasHtml + '  <div class="model-fallback" id="fallback-' + place.id + '" style="display: none;">',
      '    <span class="fallback-emoji" aria-hidden="true">🏛️</span>',
      '    <h5 class="fallback-name">' + place.name + '</h5>',
      '    <small class="text-muted">3D Preview Offline</small>',
      '  </div>',
      '</div>'
    ].join('\n');
  }

  // Build Status Label HTML
  function buildStatusPillHtml(stampDate) {
    if (stampDate) {
      return '<span class="stamp-pill-status badge-stamped-date px-2 py-1"><i class="bi bi-patch-check-fill me-1" aria-hidden="true"></i> Stamped on ' + stampDate + '</span>';
    }
    return '<span class="stamp-pill-status status-unexplored"><i class="bi bi-circle me-1" aria-hidden="true"></i> Unexplored</span>';
  }

  // Build the Description Card
  function createDescCardHtml(place, index, stampDate) {
    var stopNum = String(index + 1).padStart(2, '0');
    var isStamped = Boolean(stampDate);
    var shortDesc = place.cardSummary || place.description || '';

    return [
      '<div class="card trail-desc-card p-4 ' + (isStamped ? 'card-stamped' : '') + '">',
      (isStamped ? createInkStampHtml(place.name, stampDate, false) : ''),
      '  <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">',
      '    <span class="stop-counter-pill">',
      '      STOP ' + stopNum,
      '    </span>',
      '    ' + buildStatusPillHtml(stampDate),
      '  </div>',
      '  <h3 class="place-name mb-1">' + place.name + '</h3>',
      '  <p class="place-tagline small mb-2 fst-italic">' + place.shortTagline + '</p>',
      '  <p class="place-short-desc mb-3">' + shortDesc + '</p>',
      '  <div class="d-flex flex-wrap gap-2 pt-3 border-top trail-card-actions">',
      '    <button type="button" class="btn btn-sm btn-outline-maroon px-3 py-2 btn-explore" data-place-id="' + place.id + '" aria-label="Explore details for ' + place.name + '">',
      '      <i class="bi bi-info-circle me-1" aria-hidden="true"></i> Explore',
      '    </button>',
      '    <button type="button" class="btn btn-sm btn-gold px-3 py-2 btn-quiz" data-place-id="' + place.id + '" aria-label="Take the quiz for ' + place.name + '">',
      '      <i class="bi bi-patch-question me-1" aria-hidden="true"></i> Take the Quiz',
      '    </button>',
      '  </div>',
      '</div>'
    ].join('\n');
  }

  // Initial Full Render of the 10 Milestone Stops
  function renderTrail() {
    var container = document.getElementById('trail-stops-wrapper');
    if (!container) return;

    var placesList = getPlacesData();
    if (!placesList || !placesList.length) return;

    var stampsMap = getStampsMap();
    var stampedCount = placesList.filter(function (p) { return Boolean(stampsMap[p.id]); }).length;
    var totalCount = placesList.length;

    updateProgressUI(stampedCount, totalCount);

    var htmlBuffer = [];

    var initialHash = (typeof window !== 'undefined' && window.location) ? window.location.hash : '';

    placesList.forEach(function (place, index) {
      var isEven = (index % 2 === 0);
      var stampDate = stampsMap[place.id] || null;
      var isStamped = Boolean(stampDate);
      var stopNum = index + 1;
      var isHashTarget = (initialHash === '#stop-' + place.id);

      var modelHtml = createModelPlaceholderHtml(place, index);
      var cardHtml = createDescCardHtml(place, index, stampDate);

      var leftContent = isEven ? modelHtml : cardHtml;
      var rightContent = isEven ? cardHtml : modelHtml;

      var rowHtml = [
        '<div id="stop-' + place.id + '" class="trail-stop-row ' + (isEven ? 'stop-even' : 'stop-odd') + (isHashTarget ? ' is-revealed' : '') + '" data-stop-index="' + index + '" data-place-id="' + place.id + '">',
        '  <!-- Round Numbered Milestone Marker Sitting on Road -->',
        '  <div class="stop-milestone-wrapper">',
        '    <div class="milestone-marker ' + (isStamped ? 'is-stamped' : '') + '" role="button" tabindex="0" data-place-id="' + place.id + '" title="' + place.name + '" aria-label="Stop ' + stopNum + ': ' + place.name + '. Click to explore">',
        '      <span class="milestone-num">' + stopNum + '</span>',
        '      ' + (isStamped ? '<span class="milestone-check" title="Stamped on ' + stampDate + '" aria-hidden="true"><i class="bi bi-check-lg"></i></span>' : ''),
        '    </div>',
        '  </div>',
        '  <!-- Left Side Content -->',
        '  <div class="stop-side stop-side-left">',
        '    ' + leftContent,
        '  </div>',
        '  <!-- Right Side Content -->',
        '  <div class="stop-side stop-side-right">',
        '    ' + rightContent,
        '  </div>',
        '</div>'
      ].join('\n');

      htmlBuffer.push(rowHtml);
    });

    container.innerHTML = htmlBuffer.join('\n');

    if (typeof window !== 'undefined' && typeof window.initTrailModels === 'function') {
      window.initTrailModels();
    }

    initPalaceCardLifecycle();
    bindCardEvents(container);

    initScrollAnimations();
    drawRoadPath();
    updateRoadProgress();

    if (typeof window !== 'undefined' && typeof window.refreshTrailMapMarkers === 'function') {
      window.refreshTrailMapMarkers();
    }

    setTimeout(function () {
      drawRoadPath();
      initScrollAnimations();
      updateRoadProgress();
    }, 60);
  }

  // Update an individual stop's UI in-place (keeps 3D WebGL model canvas intact!)
  function updateStopStampedUI(placeId, stampDate, animateSlam) {
    var placesList = getPlacesData();
    var place = placesList.find(function (p) { return p.id === placeId; });
    if (!place) return;

    var row = document.getElementById('stop-' + placeId);
    if (!row) return;

    // 1. Milestone green checkmark badge
    var marker = row.querySelector('.milestone-marker');
    if (marker) {
      marker.classList.add('is-stamped');
      if (!marker.querySelector('.milestone-check')) {
        var checkSpan = document.createElement('span');
        checkSpan.className = 'milestone-check';
        checkSpan.title = 'Stamped on ' + stampDate;
        checkSpan.innerHTML = '<i class="bi bi-check-lg"></i>';
        marker.appendChild(checkSpan);
      }
    }

    // 2. Card soft gold tint & label update
    var card = row.querySelector('.trail-desc-card');
    if (card) {
      card.classList.add('card-stamped');

      var statusBadge = card.querySelector('.stamp-pill-status');
      if (statusBadge) {
        statusBadge.outerHTML = buildStatusPillHtml(stampDate);
      }

      // Remove existing stamp seal if any
      var oldSeal = card.querySelector('.ink-stamp-seal');
      if (oldSeal) oldSeal.remove();

      // Append fresh circular maroon ink stamp
      var temp = document.createElement('div');
      temp.innerHTML = createInkStampHtml(place.name, stampDate, Boolean(animateSlam));
      var newSeal = temp.firstElementChild;
      card.appendChild(newSeal);

      // Settle stamp neatly to corner impression after slam animation plays
      if (animateSlam && newSeal) {
        setTimeout(function () {
          if (newSeal && document.body.contains(newSeal)) {
            newSeal.classList.remove('is-slamming');
            newSeal.classList.add('is-settled');
          }
        }, 2200);
      }
    }

    // 3. Refresh progress card, navbar badge & road fill
    var stampsMap = getStampsMap();
    var stampedCount = placesList.filter(function (p) { return Boolean(stampsMap[p.id]); }).length;
    updateProgressUI(stampedCount, placesList.length);
    updateRoadProgress();
    if (typeof window.refreshTrailMapMarkers === 'function') {
      window.refreshTrailMapMarkers();
    }
  }

  function getSavedTravellerName() {
    try {
      var raw = localStorage.getItem('mysuruTravellerName');
      if (!raw) return '';
      var cleaned = String(raw).trim().replace(/\s+/g, ' ').replace(/[^\p{L} .,'-]/gu, '').trim();
      if (cleaned.length > 30) {
        cleaned = cleaned.slice(0, 30).trim();
      }
      return /\p{L}/u.test(cleaned) ? cleaned : '';
    } catch (e) {
      return '';
    }
  }

  // Show Trail Complete Modal Celebration when all 10 are stamped
  function showTrailCompleteCelebration() {
    var name = getSavedTravellerName();
    var headingEl = document.getElementById('trail-complete-heading');
    var msgEl = document.getElementById('trail-complete-message');
    if (headingEl) {
      headingEl.textContent = name
        ? 'Royal Explorer of Mysuru: ' + name
        : 'Royal Explorer of Mysuru';
    }
    if (msgEl) {
      msgEl.textContent = name
        ? 'Congratulations, ' + name + "! You have journeyed across every palace, shrine, bazaar, lake, and garden on Mysuru's Heritage Trail and completed your passport."
        : "Congratulations! You have journeyed across every palace, shrine, bazaar, lake, and garden on Mysuru's Heritage Trail and completed your passport.";
    }

    var modalEl = document.getElementById('trailCompleteModal');
    if (modalEl && window.bootstrap && window.bootstrap.Modal) {
      var modalInstance = bootstrap.Modal.getOrCreateInstance(modalEl);
      modalInstance.show();
    }
  }

  // Tactile Ink-Press Stamp Sequence
  function celebrateStamp(placeId, result) {
    if (!result || !result.awarded) return;

    var reduced = prefersReducedMotion();
    var row = document.getElementById('stop-' + placeId);
    var card = row ? row.querySelector('.trail-desc-card') : null;

    if (row) {
      row.classList.add('is-revealed');
      row.scrollIntoView({
        behavior: reduced ? 'auto' : 'smooth',
        block: 'center'
      });
    }

    // Play ink stamp settle, card warm gold border pulse & update UI counters
    updateStopStampedUI(placeId, result.date, true);

    if (!reduced && card) {
      card.classList.remove('card-stamp-pulse');
      void card.offsetWidth;
      card.classList.add('card-stamp-pulse');
      setTimeout(function () {
        card.classList.remove('card-stamp-pulse');
      }, 900);
    }

    // Sync gold fill on the road after smooth scroll settles
    setTimeout(updateRoadProgress, reduced ? 30 : 480);

    // If all 10 stops are stamped, open Trail Complete celebration modal
    if (result.allComplete) {
      setTimeout(function () {
        showTrailCompleteCelebration();
      }, reduced ? 200 : 1200);
    }
  }

  function handleKeyboardActivate(el, fn) {
    el.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        fn(e);
      }
    });
  }

  // Bind interactive card and milestone actions
  function bindCardEvents(container) {
    container.querySelectorAll('.btn-explore').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        var placeId = e.currentTarget.getAttribute('data-place-id');
        openPlaceDetails(placeId);
      });
    });

    container.querySelectorAll('.place-model-stage').forEach(function (stage) {
      var activate = function (e) {
        var placeId = e.currentTarget.getAttribute('data-place-id');
        openPlaceDetails(placeId);
      };
      stage.addEventListener('click', activate);
      handleKeyboardActivate(stage, activate);
    });

    container.querySelectorAll('.btn-quiz').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        var placeId = e.currentTarget.getAttribute('data-place-id');
        if (typeof window.openPlaceQuiz === 'function') {
          window.openPlaceQuiz(placeId);
        }
      });
    });

    container.querySelectorAll('.milestone-marker').forEach(function (marker) {
      var activate = function (e) {
        var placeId = e.currentTarget.getAttribute('data-place-id');
        if (placeId) openPlaceDetails(placeId);
      };
      marker.addEventListener('click', activate);
      handleKeyboardActivate(marker, activate);
    });
  }

  // Update Progress Header and Navbar Badge
  function updateProgressUI(stampedCount, totalCount) {
    var percent = totalCount > 0 ? Math.round((stampedCount / totalCount) * 100) : 0;

    var navBadge = document.getElementById('nav-stamps-badge');
    if (navBadge) {
      navBadge.textContent = stampedCount + '/' + totalCount;
    }

    var progressText = document.getElementById('trail-progress-text');
    if (progressText) {
      progressText.textContent = stampedCount + ' of ' + totalCount + ' stamped';
    }

    var progressBar = document.getElementById('trail-progress-bar');
    if (progressBar) {
      progressBar.style.width = percent + '%';
      progressBar.setAttribute('aria-valuenow', percent);
    }
  }

  // Draw the SVG Winding Road Path through all 10 Milestone Markers
  function drawRoadPath() {
    var wrapper = document.getElementById('trail-road-container');
    var svg = document.getElementById('trail-road-svg');
    var pathEdge = document.getElementById('road-path-edge');
    var pathAsphalt = document.getElementById('road-path-asphalt');
    var pathGoldFill = document.getElementById('road-path-gold-fill');
    var pathDashedCenter = document.getElementById('road-path-dashed-center');
    var markers = document.querySelectorAll('.milestone-marker');

    if (!wrapper || !svg || !pathAsphalt || !markers.length) return;

    var wrapperRect = wrapper.getBoundingClientRect();
    var isMobile = (window.innerWidth < 768);

    svg.setAttribute('width', wrapperRect.width);
    svg.setAttribute('height', wrapperRect.height);

    var points = [];
    markers.forEach(function (m) {
      var rect = m.getBoundingClientRect();
      var x = rect.left - wrapperRect.left + (rect.width / 2);
      var y = rect.top - wrapperRect.top + (rect.height / 2);
      points.push({ x: x, y: y });
    });

    if (points.length < 2) return;

    var d = '';

    if (isMobile) {
      var roadX = points[0].x;
      var startY = Math.max(0, points[0].y - 50);
      var endY = points[points.length - 1].y + 50;
      d = 'M ' + roadX + ' ' + startY + ' L ' + roadX + ' ' + endY;
    } else {
      var first = points[0];
      var last = points[points.length - 1];

      d = 'M ' + first.x + ' ' + Math.max(0, first.y - 65) + ' L ' + first.x + ' ' + first.y;

      for (var i = 1; i < points.length; i++) {
        var prev = points[i - 1];
        var curr = points[i];
        var dy = curr.y - prev.y;
        var swing = (i % 2 === 1) ? 58 : -58;

        var cp1x = prev.x + swing;
        var cp1y = prev.y + (dy * 0.46);
        var cp2x = curr.x + swing;
        var cp2y = curr.y - (dy * 0.46);

        d += ' C ' + cp1x + ' ' + cp1y + ', ' + cp2x + ' ' + cp2y + ', ' + curr.x + ' ' + curr.y;
      }

      d += ' L ' + last.x + ' ' + (last.y + 65);
    }

    if (pathEdge) pathEdge.setAttribute('d', d);
    if (pathAsphalt) pathAsphalt.setAttribute('d', d);
    if (pathGoldFill) pathGoldFill.setAttribute('d', d);
    if (pathDashedCenter) pathDashedCenter.setAttribute('d', d);

    if (pathGoldFill) {
      var len = pathGoldFill.getTotalLength();
      if (len && !isNaN(len)) {
        pathGoldFill.style.strokeDasharray = len + ' ' + len;
      }
    }
  }

  // Scroll-Driven Gold Fill with stroke-dashoffset
  function updateRoadProgress() {
    var goldPath = document.getElementById('road-path-gold-fill');
    var rows = document.querySelectorAll('.trail-stop-row');
    if (!goldPath || !rows.length) return;

    var totalLength = goldPath.getTotalLength();
    if (!totalLength || isNaN(totalLength)) return;

    var firstRow = rows[0];
    var lastRow = rows[rows.length - 1];

    var firstRect = firstRow.getBoundingClientRect();
    var lastRect = lastRow.getBoundingClientRect();
    var windowHeight = window.innerHeight;

    var triggerY = windowHeight * 0.52;
    var startY = firstRect.top + (firstRect.height / 2);
    var endY = lastRect.top + (lastRect.height / 2);
    var totalSpan = endY - startY;

    var progress = 0;
    if (triggerY <= startY) {
      progress = 0;
    } else if (triggerY >= endY) {
      progress = 1;
    } else if (totalSpan > 0) {
      progress = (triggerY - startY) / totalSpan;
    }

    progress = Math.max(0, Math.min(1, progress));
    var offset = totalLength * (1 - progress);
    goldPath.style.strokeDashoffset = offset;
  }

  // IntersectionObserver for reveal animations
  function initScrollAnimations() {
    var rows = document.querySelectorAll('.trail-stop-row');
    if (!rows.length) return;

    var winH = window.innerHeight || document.documentElement.clientHeight;
    rows.forEach(function (row) {
      var rect = row.getBoundingClientRect();
      if (rect.top < winH + 150 && rect.bottom > -150) {
        row.classList.add('is-revealed');
      }
    });

    if (!('IntersectionObserver' in window)) {
      rows.forEach(function (r) { r.classList.add('is-revealed'); });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
        }
      });
    }, {
      threshold: 0.08,
      rootMargin: '50px 0px 50px 0px'
    });

    rows.forEach(function (row) { observer.observe(row); });
  }

  function buildStarIconsHtml(rating) {
    var r = Math.round(Number(rating) || 0);
    var html = '';
    for (var s = 1; s <= 5; s++) {
      if (s <= r) {
        html += '<i class="bi bi-star-fill text-warning me-1"></i>';
      } else {
        html += '<i class="bi bi-star text-muted opacity-50 me-1"></i>';
      }
    }
    return html;
  }

  var palaceCardObserver = null;
  var isPalaceCardNear = false;
  var isPlaceModalOpen = false;

  function isElementNearViewport(el, marginPx) {
    if (!el || !document.body.contains(el)) return false;
    var rect = el.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) return false;
    var winH = window.innerHeight || document.documentElement.clientHeight || 800;
    return rect.bottom >= -marginPx && rect.top <= winH + marginPx;
  }

  function unmountPalaceCardIframe() {
    var existing = document.getElementById('palace-card-iframe');
    if (existing) {
      existing.src = 'about:blank';
      if (existing.parentNode) {
        existing.parentNode.removeChild(existing);
      }
    }
    var shimmer = document.getElementById('shimmer-mysore-palace');
    if (shimmer) {
      shimmer.style.display = 'block';
    }
  }

  function mountPalaceCardIframe() {
    var stage = document.querySelector('.place-model-stage[data-place-id="mysore-palace"]');
    if (!stage) return;
    if (document.getElementById('palace-card-iframe')) return;

    var shimmer = document.getElementById('shimmer-mysore-palace');
    var iframe = document.createElement('iframe');
    iframe.id = 'palace-card-iframe';
    iframe.className = 'palace-card-iframe';
    iframe.title = 'Live 3D Preview of Mysore Palace';
    iframe.setAttribute('tabindex', '-1');
    iframe.setAttribute('aria-hidden', 'true');
    iframe.loading = 'lazy';
    iframe.addEventListener('load', function () {
      if (shimmer) {
        shimmer.style.display = 'none';
      }
    });
    iframe.src = 'models/mysore-palace.html?card=1';
    stage.appendChild(iframe);
  }

  function syncPalaceCardIframe() {
    var stage = document.querySelector('.place-model-stage[data-place-id="mysore-palace"]');
    var roadContainer = document.getElementById('trail-road-container');
    var isRoadHidden = Boolean(roadContainer && roadContainer.classList.contains('d-none'));
    var near = stage ? isElementNearViewport(stage, 250) : false;
    isPalaceCardNear = near;

    if (!isPlaceModalOpen && !isRoadHidden && near) {
      mountPalaceCardIframe();
    } else {
      unmountPalaceCardIframe();
    }
  }

  function initPalaceCardLifecycle() {
    if (palaceCardObserver) {
      palaceCardObserver.disconnect();
      palaceCardObserver = null;
    }

    var stage = document.querySelector('.place-model-stage[data-place-id="mysore-palace"]');
    if (!stage) return;

    syncPalaceCardIframe();

    if ('IntersectionObserver' in window) {
      palaceCardObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          isPalaceCardNear = entry.isIntersecting;
          syncPalaceCardIframe();
        });
      }, {
        threshold: 0.01,
        rootMargin: '250px 0px 250px 0px'
      });
      palaceCardObserver.observe(stage);
    }
  }

  function unmountModalIframe() {
    var stage = document.getElementById('modal-model-stage');
    var existing = document.getElementById('modal-model-iframe');
    if (existing) {
      existing.src = 'about:blank';
      if (existing.parentNode) {
        existing.parentNode.removeChild(existing);
      }
    }
    if (stage) {
      stage.classList.remove('is-iframe-stage');
    }
    var canvas = document.getElementById('modal-model-canvas');
    if (canvas) {
      canvas.style.display = 'block';
    }
  }

  function mountMysorePalaceIframe() {
    var stage = document.getElementById('modal-model-stage');
    var canvas = document.getElementById('modal-model-canvas');
    var shimmer = document.getElementById('modal-model-shimmer');
    var fallback = document.getElementById('modal-model-fallback');
    if (!stage) return;

    if (typeof window.stopModalModel === 'function') {
      window.stopModalModel();
    }

    unmountModalIframe();

    if (canvas) canvas.style.display = 'none';
    if (shimmer) shimmer.style.display = 'none';
    if (fallback) fallback.style.display = 'none';

    stage.classList.add('is-iframe-stage');

    var iframe = document.createElement('iframe');
    iframe.id = 'modal-model-iframe';
    iframe.className = 'modal-model-iframe';
    iframe.loading = 'lazy';
    iframe.title = 'Interactive 3D Model of Mysore Palace';
    iframe.src = 'models/mysore-palace.html?embed=1';
    stage.appendChild(iframe);
  }

  // Explore: Open Details Modal (Bottom Sheet on Mobile)
  function openPlaceDetails(placeId) {
    var placesList = getPlacesData();
    var place = placesList.find(function (p) { return p.id === placeId; });
    if (!place) return;

    var modalEl = document.getElementById('placeDetailsModal');
    if (!modalEl) return;

    var stopIndex = placesList.indexOf(place);
    var stopNum = String(stopIndex + 1).padStart(2, '0');
    var stampsMap = getStampsMap();
    var stampDate = stampsMap[place.id] || null;
    var isStamped = Boolean(stampDate);

    var badgeEl = document.getElementById('modal-stop-badge');
    if (badgeEl) badgeEl.textContent = 'STOP #' + stopNum;

    var visitedBadge = document.getElementById('modal-visited-badge');
    if (visitedBadge) {
      visitedBadge.style.display = isStamped ? 'inline-flex' : 'none';
      visitedBadge.title = isStamped ? ('Stamped on ' + stampDate) : '';
    }

    var titleEl = document.getElementById('modal-place-title');
    if (titleEl) titleEl.textContent = place.name;

    var taglineEl = document.getElementById('modal-place-tagline');
    if (taglineEl) taglineEl.textContent = place.shortTagline;

    var descEl = document.getElementById('modal-place-description');
    if (descEl) descEl.textContent = place.description;

    var factsListEl = document.getElementById('modal-place-facts');
    if (factsListEl) {
      factsListEl.innerHTML = (place.facts || []).map(function (f) {
        return '<li class="mb-2 d-flex align-items-start gap-2"><i class="bi bi-check2-circle text-warning fs-6 mt-1 flex-shrink-0"></i><span>' + f + '</span></li>';
      }).join('');
    }

    var tipsEl = document.getElementById('modal-place-tips');
    if (tipsEl) {
      tipsEl.innerHTML = (place.visitingTips || []).map(function (tip) {
        return '<div class="mb-1"><i class="bi bi-clock-history text-maroon me-2"></i>' + tip + '</div>';
      }).join('');
    }

    var reviewsAvgEl = document.getElementById('modal-reviews-avg');
    var reviewsContainer = document.getElementById('modal-reviews-container');
    var reviewsList = Array.isArray(place.reviews) ? place.reviews : [];

    if (reviewsList.length > 0) {
      var sum = reviewsList.reduce(function (acc, item) { return acc + (Number(item.rating) || 0); }, 0);
      var avg = (sum / reviewsList.length).toFixed(1);

      if (reviewsAvgEl) {
        reviewsAvgEl.innerHTML = '<span class="me-1">' + avg + '</span>' + buildStarIconsHtml(Math.round(Number(avg))) + '<span class="text-muted ms-1">(' + reviewsList.length + ')</span>';
      }

      if (reviewsContainer) {
        reviewsContainer.innerHTML = reviewsList.map(function (rev) {
          var authorName = rev.author || 'Traveler';
          var initial = authorName.charAt(0).toUpperCase();
          return [
            '<div class="review-card p-3 rounded-3 bg-cream-subtle border border-warning-subtle mb-2">',
            '  <div class="d-flex align-items-center gap-2 mb-2">',
            '    <div class="review-avatar">' + initial + '</div>',
            '    <div>',
            '      <div class="fw-bold text-dark small">' + authorName + '</div>',
            '      <div class="small lh-1">' + buildStarIconsHtml(rev.rating) + '</div>',
            '    </div>',
            '  </div>',
            '  <p class="mb-0 small text-dark-brown">' + (rev.text || '') + '</p>',
            '</div>'
          ].join('\n');
        }).join('\n');
      }
    } else {
      if (reviewsAvgEl) reviewsAvgEl.innerHTML = '';
      if (reviewsContainer) {
        reviewsContainer.innerHTML = [
          '<div class="empty-reviews-box p-3 rounded-3 bg-cream-subtle text-center border border-warning-subtle">',
          '  <i class="bi bi-chat-heart text-maroon fs-4 d-block mb-1"></i>',
          '  <p class="mb-0 fw-medium text-dark">Be the first to explore this place</p>',
          '  <small class="text-muted">Read traveler stories and share your own experience on Google Maps.</small>',
          '</div>'
        ].join('\n');
      }
    }

    var mapsLink = document.getElementById('modal-maps-link');
    if (mapsLink) {
      mapsLink.href = place.mapsUrl || ('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(place.name + ' Mysuru'));
    }

    var quizBtn = document.getElementById('modal-take-quiz-btn');
    if (quizBtn) {
      quizBtn.setAttribute('data-place-id', place.id);
    }

    isPlaceModalOpen = true;
    unmountPalaceCardIframe();

    if (place.id !== 'mysore-palace') {
      unmountModalIframe();
    }

    if (window.bootstrap && window.bootstrap.Modal) {
      var modalInstance = bootstrap.Modal.getOrCreateInstance(modalEl);
      modalInstance.show();
    }

    if (place.id === 'mysore-palace') {
      mountMysorePalaceIframe();
    } else if (typeof window.startModalModel === 'function') {
      window.startModalModel(place.id);
    }
  }

  function setupModalHandlers() {
    var modalEl = document.getElementById('placeDetailsModal');
    if (modalEl) {
      modalEl.addEventListener('show.bs.modal', function () {
        isPlaceModalOpen = true;
        unmountPalaceCardIframe();
      });
      modalEl.addEventListener('hidden.bs.modal', function () {
        isPlaceModalOpen = false;
        unmountModalIframe();
        if (typeof window.stopModalModel === 'function') {
          window.stopModalModel();
        }
        syncPalaceCardIframe();
      });
    }

    ['btn-view-map', 'btn-view-road', 'btn-map-back-to-road'].forEach(function (btnId) {
      var btn = document.getElementById(btnId);
      if (btn) {
        btn.addEventListener('click', function () {
          setTimeout(syncPalaceCardIframe, 30);
        });
      }
    });

    var quizBtn = document.getElementById('modal-take-quiz-btn');
    if (quizBtn) {
      quizBtn.addEventListener('click', function () {
        var placeId = quizBtn.getAttribute('data-place-id');
        if (!placeId) return;

        var detailsEl = document.getElementById('placeDetailsModal');
        var detailsModal = (detailsEl && window.bootstrap) ? bootstrap.Modal.getInstance(detailsEl) : null;

        if (detailsModal && detailsEl.classList.contains('show')) {
          detailsEl.addEventListener('hidden.bs.modal', function onHidden() {
            if (typeof window.openPlaceQuiz === 'function') {
              window.openPlaceQuiz(placeId);
            }
          }, { once: true });
          detailsModal.hide();
        } else if (typeof window.openPlaceQuiz === 'function') {
          window.openPlaceQuiz(placeId);
        }
      });
    }
  }

  function debounce(fn, wait) {
    var timer;
    return function () {
      var context = this, args = arguments;
      clearTimeout(timer);
      timer = setTimeout(function () { fn.apply(context, args); }, wait);
    };
  }

  // Expose public trail API for classic scripts (quiz.js, passport.js, tests)
  if (typeof window !== 'undefined') {
    window.getStampsMap = getStampsMap;
    window.formatStampDate = formatStampDate;
    window.awardStamp = awardStamp;
    window.renderTrail = renderTrail;
    window.celebrateStamp = celebrateStamp;
    window.updateRoadProgress = updateRoadProgress;
    window.drawRoadPath = drawRoadPath;
    window.openPlaceDetails = openPlaceDetails;
  }

  function alignInitialHashStop() {
    var hash = window.location.hash;
    if (!hash || hash.indexOf('#stop-') !== 0) return;

    var userInteracted = false;
    var markInteracted = function () { userInteracted = true; };
    window.addEventListener('wheel', markInteracted, { once: true, passive: true });
    window.addEventListener('touchstart', markInteracted, { once: true, passive: true });

    var scrollToTarget = function () {
      if (userInteracted) return;
      var target = document.getElementById(hash.slice(1));
      if (!target) return;
      target.classList.add('is-revealed');
      try {
        target.scrollIntoView({ behavior: 'instant', block: 'start' });
      } catch (e) {
        target.scrollIntoView(true);
      }
      updateRoadProgress();
    };

    scrollToTarget();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(scrollToTarget);
    }
    window.addEventListener('load', function () {
      scrollToTarget();
      setTimeout(scrollToTarget, 120);
    }, { once: true });
    if (document.readyState === 'complete') {
      setTimeout(scrollToTarget, 120);
    }
  }

  function init() {
    renderTrail();
    setupModalHandlers();
    alignInitialHashStop();

    var ticking = false;
    window.addEventListener('scroll', function () {
      if (!ticking) {
        window.requestAnimationFrame(function () {
          updateRoadProgress();
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });

    window.addEventListener('resize', debounce(function () {
      drawRoadPath();
      updateRoadProgress();
    }, 120));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
