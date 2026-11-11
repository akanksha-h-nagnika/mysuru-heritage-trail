// Mysuru's Heritage Trail - Digital Passport Controller
// Classic script for file:// and HTTP compatibility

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

  function getStampsMap() {
    var result = {};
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
      // Safe fallback on file:// if localStorage is unavailable
    }
    return result;
  }

  function initPassport() {
    var container = document.getElementById('passport-container');
    if (!container) return;

    var placesList = getPlacesData();
    if (!placesList.length) return;

    var stamps = getStampsMap();
    var stampedCount = placesList.filter(function (p) { return Boolean(stamps[p.id]); }).length;

    var summaryBanner = [
      '<div class="col-12 mb-4">',
      '  <div class="card p-4 rounded-4 border-0 shadow-sm text-center" style="background-color: var(--cream-card); border: 1.5px solid var(--soft-gold) !important;">',
      '    <h4 class="text-maroon fw-bold mb-1">' + stampedCount + ' of ' + placesList.length + ' Heritage Stamps Collected</h4>',
      '    <p class="text-muted small mb-0">' + (stampedCount === placesList.length ? 'Congratulations! Your royal Mysuru passport is complete.' : 'Explore each landmark on the trail and pass its quiz to earn its ink stamp.') + '</p>',
      '  </div>',
      '</div>'
    ].join('\n');

    var cardsHtml = placesList.map(function (place, idx) {
      var dateStr = stamps[place.id] || null;
      var isStamped = Boolean(dateStr);

      return [
        '<div class="col-sm-6 col-md-4 col-lg-3">',
        '  <div class="card passport-stamp-card h-100 p-3 text-center d-flex flex-column justify-content-between ' + (isStamped ? '' : 'opacity-75') + '">',
        '    <div>',
        '      <span class="badge bg-cream-subtle text-maroon border border-warning-subtle mb-2">STOP #' + String(idx + 1).padStart(2, '0') + '</span>',
        '      <h6 class="fw-bold text-maroon mb-3">' + place.name + '</h6>',
        '    </div>',
        '    <div class="my-2">',
        isStamped
          ? '<div class="ink-stamp-seal passport-preview" aria-label="Stamped ' + place.name + ' on ' + dateStr + '"><div class="ink-stamp-outer"><div class="ink-stamp-inner"><span class="ink-stamp-top">★ MYSURU TRAIL ★</span><span class="ink-stamp-place">' + place.name + '</span><span class="ink-stamp-date">' + dateStr + '</span><span class="ink-stamp-bottom">HERITAGE VERIFIED</span></div></div></div>'
          : '<div class="mx-auto d-flex align-items-center justify-content-center rounded-circle border border-2 border-dashed text-muted" style="width: 112px; height: 112px; background: rgba(244,201,93,0.08);"><span class="small">Unstamped</span></div>',
        '    </div>',
        '    <div class="mt-3">',
        isStamped
          ? '<span class="badge bg-success text-white rounded-pill px-3 py-1">Stamped on ' + dateStr + '</span>'
          : '<a href="trail.html#stop-' + place.id + '" class="btn btn-sm btn-outline-maroon rounded-pill px-3">Visit Stop</a>',
        '    </div>',
        '  </div>',
        '</div>'
      ].join('\n');
    }).join('\n');

    container.innerHTML = summaryBanner + cardsHtml;
  }

  window.initPassport = initPassport;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPassport);
  } else {
    initPassport();
  }

})();
