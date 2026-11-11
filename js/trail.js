// Mysuru's Heritage Trail - Vertically Scrolling Milestone Trail Controller
// Classic script for seamless execution via file:// and HTTP servers

(function () {
  'use strict';

  // Fallback places array if js/data.js hasn't finished loading yet
  function getPlacesData() {
    if (typeof window !== 'undefined' && Array.isArray(window.places)) {
      return window.places;
    }
    if (typeof places !== 'undefined' && Array.isArray(places)) {
      return places;
    }
    return [];
  }

  // Retrieve set of stamped place IDs from localStorage
  function getStampedPlaceIds() {
    try {
      var raw = localStorage.getItem('mysuruStamps');
      if (!raw) return new Set();
      var parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return new Set(parsed);
      } else if (typeof parsed === 'object' && parsed !== null) {
        return new Set(Object.keys(parsed).filter(function (k) { return Boolean(parsed[k]); }));
      }
      return new Set();
    } catch (e) {
      console.warn('Could not parse mysuruStamps from localStorage:', e);
      return new Set();
    }
  }

  // Toggle stamp for a place
  function togglePlaceStamp(placeId) {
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

      if (data[placeId]) {
        delete data[placeId];
      } else {
        data[placeId] = true;
      }

      localStorage.setItem('mysuruStamps', JSON.stringify(data));
      renderTrail();
    } catch (e) {
      console.error('Error toggling stamp:', e);
    }
  }

  // Award a stamp (mark as completed)
  function awardPlaceStamp(placeId) {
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
      renderTrail();
    } catch (e) {
      console.error('Error awarding stamp:', e);
    }
  }

  // Build the 280px tall 3D model container with shimmer & fallback
  function createModelPlaceholderHtml(place, index) {
    return [
      '<div class="model-placeholder-box place-model-stage" data-place-id="' + place.id + '" data-place-index="' + index + '" aria-label="3D Heritage Model: ' + place.name + '">',
      '  <div class="model-shimmer" id="shimmer-' + place.id + '"></div>',
      '  <canvas class="model-canvas" id="canvas-' + place.id + '" width="400" height="320"></canvas>',
      '  <div class="model-fallback" id="fallback-' + place.id + '" style="display: none;">',
      '    <span class="fallback-emoji">🏛️</span>',
      '    <h5 class="fallback-name">' + place.name + '</h5>',
      '    <small class="text-muted">3D Preview Offline</small>',
      '  </div>',
      '</div>'
    ].join('\n');
  }

  // Build the Description Card
  function createDescCardHtml(place, index, isStamped) {
    var stopNum = String(index + 1).padStart(2, '0');

    // Extract a concise 2-3 line description snippet
    var shortDesc = place.description || '';
    if (shortDesc.length > 210) {
      var trimmed = shortDesc.substring(0, 205);
      shortDesc = trimmed.substring(0, trimmed.lastIndexOf(' ')) + '...';
    }

    return [
      '<div class="card trail-desc-card shadow-sm p-4 ' + (isStamped ? 'card-stamped' : '') + '">',
      '  <div class="d-flex align-items-center justify-content-between mb-2">',
      '    <span class="badge bg-cream-subtle text-maroon fw-bold px-3 py-1 stop-counter-pill">',
      '      STOP #' + stopNum,
      '    </span>',
      '    ' + (isStamped
        ? '<span class="badge bg-success text-white px-2 py-1 stamp-pill-status"><i class="bi bi-check-circle-fill me-1"></i> Stamped</span>'
        : '<span class="badge bg-secondary-subtle text-secondary px-2 py-1 stamp-pill-status"><i class="bi bi-circle me-1"></i> Unexplored</span>'
      ),
      '  </div>',
      '  <h3 class="place-name mb-1">' + place.name + '</h3>',
      '  <p class="place-tagline text-muted small mb-2 fst-italic">' + place.shortTagline + '</p>',
      '  <p class="place-short-desc mb-3">' + shortDesc + '</p>',
      '  <div class="d-flex flex-wrap gap-2 pt-2 border-top border-light-subtle">',
      '    <button type="button" class="btn btn-sm btn-outline-maroon rounded-pill px-3 py-2 btn-explore" data-place-id="' + place.id + '">',
      '      <i class="bi bi-info-circle me-1"></i> Explore',
      '    </button>',
      '    <button type="button" class="btn btn-sm btn-gold rounded-pill px-3 py-2 btn-quiz" data-place-id="' + place.id + '">',
      '      <i class="bi bi-patch-question me-1"></i> Take the Quiz',
      '    </button>',
      '  </div>',
      '</div>'
    ].join('\n');
  }

  // Render the 10 Milestone Stops
  function renderTrail() {
    var container = document.getElementById('trail-stops-wrapper');
    if (!container) return;

    var placesList = getPlacesData();
    if (!placesList || !placesList.length) return;

    var stampedSet = getStampedPlaceIds();
    var stampedCount = placesList.filter(function (p) { return stampedSet.has(p.id); }).length;
    var totalCount = placesList.length;

    // Update Header progress card & Navbar badge
    updateProgressUI(stampedCount, totalCount);

    var htmlBuffer = [];

    placesList.forEach(function (place, index) {
      var isEven = (index % 2 === 0);
      var isStamped = stampedSet.has(place.id);
      var stopNum = index + 1;

      var modelHtml = createModelPlaceholderHtml(place, index);
      var cardHtml = createDescCardHtml(place, index, isStamped);

      // Even stops (1, 3, 5, 7, 9): Left = Model, Right = Card
      // Odd stops (2, 4, 6, 8, 10): Left = Card, Right = Model
      var leftContent = isEven ? modelHtml : cardHtml;
      var rightContent = isEven ? cardHtml : modelHtml;

      var rowHtml = [
        '<div id="stop-' + place.id + '" class="trail-stop-row ' + (isEven ? 'stop-even' : 'stop-odd') + '" data-stop-index="' + index + '">',
        '  <!-- Round Numbered Milestone Marker Sitting on Road -->',
        '  <div class="stop-milestone-wrapper">',
        '    <div class="milestone-marker ' + (isStamped ? 'is-stamped' : '') + '" data-place-id="' + place.id + '" title="' + place.name + ' (Click to toggle stamp)">',
        '      <span class="milestone-num">' + stopNum + '</span>',
        '      ' + (isStamped ? '<span class="milestone-check"><i class="bi bi-check-lg"></i></span>' : ''),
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

    // Initialize 3D models in model stages
    if (typeof window !== 'undefined' && typeof window.initTrailModels === 'function') {
      window.initTrailModels();
    }

    // Attach button event listeners
    bindCardEvents(container);

    // Run synchronously immediately so initial viewport stops are visible without flash
    initScrollAnimations();
    drawRoadPath();
    updateRoadProgress();

    // Recalculate SVG road once fonts/CSS settle
    setTimeout(function () {
      drawRoadPath();
      initScrollAnimations();
      updateRoadProgress();
    }, 60);
  }

  // Bind interactive card and milestone actions
  function bindCardEvents(container) {
    // 1. Explore button -> Details Modal
    container.querySelectorAll('.btn-explore').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        var placeId = e.currentTarget.getAttribute('data-place-id');
        openPlaceDetails(placeId);
      });
    });

    // 2. Click on 3D model stage -> Details Modal
    container.querySelectorAll('.place-model-stage').forEach(function (stage) {
      stage.addEventListener('click', function (e) {
        var placeId = e.currentTarget.getAttribute('data-place-id');
        openPlaceDetails(placeId);
      });
    });

    // 3. Take the Quiz button -> Quiz Module (js/quiz.js)
    container.querySelectorAll('.btn-quiz').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        var placeId = e.currentTarget.getAttribute('data-place-id');
        if (typeof window.openPlaceQuiz === 'function') {
          window.openPlaceQuiz(placeId);
        }
      });
    });

    // 4. Click milestone marker -> Direct toggle / fast feedback
    container.querySelectorAll('.milestone-marker').forEach(function (marker) {
      marker.addEventListener('click', function (e) {
        var placeId = e.currentTarget.getAttribute('data-place-id');
        if (placeId) togglePlaceStamp(placeId);
      });
    });
  }

  // Update Progress Header and Navbar
  function updateProgressUI(stampedCount, totalCount) {
    var percent = Math.round((stampedCount / totalCount) * 100);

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

    // Sync SVG width and height to container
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
      // On mobile: Road moves to the left edge as a single continuous line
      var roadX = points[0].x;
      var startY = Math.max(0, points[0].y - 50);
      var endY = points[points.length - 1].y + 50;

      d = 'M ' + roadX + ' ' + startY + ' L ' + roadX + ' ' + endY;
    } else {
      // On desktop: Winding road down the center as an S-curve, connecting all 10 markers
      var first = points[0];
      var last = points[points.length - 1];

      d = 'M ' + first.x + ' ' + Math.max(0, first.y - 65) + ' L ' + first.x + ' ' + first.y;

      for (var i = 1; i < points.length; i++) {
        var prev = points[i - 1];
        var curr = points[i];
        var dy = curr.y - prev.y;

        // Alternating S-curve swing
        var swing = (i % 2 === 1) ? 58 : -58;

        var cp1x = prev.x + swing;
        var cp1y = prev.y + (dy * 0.46);
        var cp2x = curr.x + swing;
        var cp2y = curr.y - (dy * 0.46);

        d += ' C ' + cp1x + ' ' + cp1y + ', ' + cp2x + ' ' + cp2y + ', ' + curr.x + ' ' + curr.y;
      }

      d += ' L ' + last.x + ' ' + (last.y + 65);
    }

    // Apply geometry to all road layers
    if (pathEdge) pathEdge.setAttribute('d', d);
    if (pathAsphalt) pathAsphalt.setAttribute('d', d);
    if (pathGoldFill) pathGoldFill.setAttribute('d', d);
    if (pathDashedCenter) pathDashedCenter.setAttribute('d', d);

    // Initialize stroke-dashoffset on the gold fill path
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

    // Viewport trigger line (center of screen)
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

    // stroke-dashoffset: totalLength when progress=0, 0 when progress=1
    var offset = totalLength * (1 - progress);
    goldPath.style.strokeDashoffset = offset;
  }

  // IntersectionObserver for reveal animations
  function initScrollAnimations() {
    var rows = document.querySelectorAll('.trail-stop-row');
    if (!rows.length) return;

    // Immediately reveal any rows already visible in viewport on initial render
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

  // Render helper for Google review stars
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

  // Explore: Open Details Modal (Bottom Sheet on Mobile)
  function openPlaceDetails(placeId) {
    var placesList = getPlacesData();
    var place = placesList.find(function (p) { return p.id === placeId; });
    if (!place) return;

    var modalEl = document.getElementById('placeDetailsModal');
    if (!modalEl) return;

    var stopIndex = placesList.indexOf(place);
    var stopNum = String(stopIndex + 1).padStart(2, '0');
    var stampedSet = getStampedPlaceIds();
    var isStamped = stampedSet.has(place.id);

    // Populate modal header & badges
    var badgeEl = document.getElementById('modal-stop-badge');
    if (badgeEl) badgeEl.textContent = 'STOP #' + stopNum;

    var visitedBadge = document.getElementById('modal-visited-badge');
    if (visitedBadge) {
      visitedBadge.style.display = isStamped ? 'inline-flex' : 'none';
    }

    var titleEl = document.getElementById('modal-place-title');
    if (titleEl) titleEl.textContent = place.name;

    var taglineEl = document.getElementById('modal-place-tagline');
    if (taglineEl) taglineEl.textContent = place.shortTagline;

    var descEl = document.getElementById('modal-place-description');
    if (descEl) descEl.textContent = place.description;

    // Populate 3 Facts
    var factsListEl = document.getElementById('modal-place-facts');
    if (factsListEl) {
      factsListEl.innerHTML = (place.facts || []).map(function (f) {
        return '<li class="mb-2 d-flex align-items-start gap-2"><i class="bi bi-check2-circle text-warning fs-6 mt-1 flex-shrink-0"></i><span>' + f + '</span></li>';
      }).join('');
    }

    // Populate Visiting Tips
    var tipsEl = document.getElementById('modal-place-tips');
    if (tipsEl) {
      tipsEl.innerHTML = (place.visitingTips || []).map(function (tip) {
        return '<div class="mb-1"><i class="bi bi-clock-history text-maroon me-2"></i>' + tip + '</div>';
      }).join('');
    }

    // Populate Google Reviews Section (Strictly authentic data, never fabricated)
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

    // Google Maps Link
    var mapsLink = document.getElementById('modal-maps-link');
    if (mapsLink) {
      mapsLink.href = place.mapsUrl || ('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(place.name + ' Mysuru'));
    }

    // Modal "Take the Quiz" Button
    var quizBtn = document.getElementById('modal-take-quiz-btn');
    if (quizBtn) {
      quizBtn.setAttribute('data-place-id', place.id);
    }

    // Launch modal & large rotating 3D model
    if (window.bootstrap && window.bootstrap.Modal) {
      var modalInstance = bootstrap.Modal.getOrCreateInstance(modalEl);
      modalInstance.show();
    }

    if (typeof window.startModalModel === 'function') {
      window.startModalModel(place.id);
    }
  }

  // Setup modal button and lifecycle handlers
  function setupModalHandlers() {
    var modalEl = document.getElementById('placeDetailsModal');
    if (modalEl) {
      modalEl.addEventListener('hidden.bs.modal', function () {
        if (typeof window.stopModalModel === 'function') {
          window.stopModalModel();
        }
      });
    }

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

  // Expose renderTrail globally so js/quiz.js can refresh UI after stamp earned
  if (typeof window !== 'undefined') {
    window.renderTrail = renderTrail;
  }

  // Debounce helper
  function debounce(fn, wait) {
    var timer;
    return function () {
      var context = this, args = arguments;
      clearTimeout(timer);
      timer = setTimeout(function () { fn.apply(context, args); }, wait);
    };
  }

  // Initialize on DOM Ready
  function init() {
    renderTrail();
    setupModalHandlers();

    // Scroll listener for road progress animation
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

    // Window resize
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
