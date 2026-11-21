// Mysuru's Heritage Trail - Interactive Leaflet Map View Controller
// Classic script for file:// and HTTP compatibility

(function () {
  'use strict';

  var mapInstance = null;
  var routeLayer = null;
  var stopsLayer = null;
  var eateriesLayer = null;
  var tileErrorCount = 0;
  var tileLoadedOnce = false;
  var currentViewMode = 'road';
  var currentMapScope = 'all';

  function getPlacesList() {
    if (typeof window !== 'undefined' && Array.isArray(window.places)) {
      return window.places;
    }
    return [];
  }

  function getEateriesList() {
    if (typeof window !== 'undefined' && Array.isArray(window.eateries)) {
      return window.eateries;
    }
    return [];
  }

  function getStampsSafe() {
    if (typeof window.getStampsMap === 'function') {
      return window.getStampsMap();
    }
    return {};
  }

  function setHidden(el, hidden) {
    if (!el) return;
    el.classList.toggle('d-none', Boolean(hidden));
  }

  function createStopIcon(stopNumber, isStamped) {
    var cls = isStamped ? 'map-stop-marker is-stamped' : 'map-stop-marker';
    var inner = isStamped
      ? '<i class="bi bi-check-lg" aria-hidden="true"></i>'
      : String(stopNumber);

    return window.L.divIcon({
      className: 'map-stop-icon-wrap',
      html: '<span class="' + cls + '">' + inner + '</span>',
      iconSize: [34, 34],
      iconAnchor: [17, 17],
      tooltipAnchor: [0, -18]
    });
  }

  function createEateryIcon() {
    return window.L.divIcon({
      className: 'map-eatery-icon-wrap',
      html: '<span class="map-eatery-marker" aria-hidden="true"><i class="bi bi-cup-hot-fill"></i></span>',
      iconSize: [26, 26],
      iconAnchor: [13, 13],
      popupAnchor: [0, -14],
      tooltipAnchor: [0, -14]
    });
  }

  function buildEateryPopupNode(eatery) {
    var wrap = document.createElement('div');
    wrap.className = 'map-eatery-popup';

    var titleEl = document.createElement('strong');
    titleEl.className = 'd-block map-popup-title';
    titleEl.textContent = eatery.name;

    var catEl = document.createElement('span');
    catEl.className = 'd-block small text-muted mb-2';
    catEl.textContent = eatery.category || '';

    var linkEl = document.createElement('a');
    linkEl.className = 'btn btn-sm btn-outline-maroon rounded-pill px-3 py-1 d-inline-flex align-items-center gap-1';
    linkEl.href = eatery.mapsUrl || (
      'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(eatery.name + ' Mysuru')
    );
    linkEl.target = '_blank';
    linkEl.rel = 'noopener noreferrer';
    linkEl.setAttribute('aria-label', 'View ' + eatery.name + ' on Google Maps (opens in a new tab)');

    var labelSpan = document.createElement('span');
    labelSpan.textContent = 'View on Google Maps';
    var extIcon = document.createElement('i');
    extIcon.className = 'bi bi-box-arrow-up-right small';
    extIcon.setAttribute('aria-hidden', 'true');

    linkEl.appendChild(labelSpan);
    linkEl.appendChild(extIcon);

    wrap.appendChild(titleEl);
    wrap.appendChild(catEl);
    wrap.appendChild(linkEl);
    return wrap;
  }

  function populateStopMarkers() {
    if (!mapInstance || !stopsLayer || !window.L) return [];

    if (routeLayer) {
      routeLayer.clearLayers();
    }
    stopsLayer.clearLayers();
    var placesList = getPlacesList();
    var stamps = getStampsSafe();
    var markers = [];
    var routeCoords = [];

    for (var i = 0; i < placesList.length; i++) {
      var place = placesList[i];
      if (!place || typeof place.lat !== 'number' || typeof place.lng !== 'number') {
        continue;
      }
      routeCoords.push([place.lat, place.lng]);
      var stopNum = i + 1;
      var isStamped = Boolean(stamps[place.id]);
      var marker = window.L.marker([place.lat, place.lng], {
        icon: createStopIcon(stopNum, isStamped),
        title: stopNum + '. ' + place.name + (isStamped ? ' (Visited)' : ''),
        alt: stopNum + '. ' + place.name
      });
      marker.__placeId = place.id;

      marker.bindTooltip(
        stopNum + '. ' + place.name + (isStamped ? ' — Stamped' : ''),
        { direction: 'top' }
      );

      (function (pId) {
        marker.on('click', function () {
          if (typeof window.openPlaceDetails === 'function') {
            window.openPlaceDetails(pId);
          }
        });
      })(place.id);

      marker.addTo(stopsLayer);
      markers.push(marker);
    }

    if (routeLayer && routeCoords.length > 1) {
      window.L.polyline(routeCoords, {
        color: '#7B2D26',
        weight: 2.5,
        opacity: 0.62,
        dashArray: '6 8',
        interactive: false
      }).addTo(routeLayer);
    }

    return markers;
  }

  function populateEateryMarkers() {
    if (!mapInstance || !eateriesLayer || !window.L) return [];

    eateriesLayer.clearLayers();
    var eateriesList = getEateriesList();
    var markers = [];

    for (var i = 0; i < eateriesList.length; i++) {
      var eatery = eateriesList[i];
      if (!eatery || typeof eatery.lat !== 'number' || typeof eatery.lng !== 'number') {
        continue;
      }

      var marker = window.L.marker([eatery.lat, eatery.lng], {
        icon: createEateryIcon(),
        title: eatery.name,
        alt: eatery.name
      });

      marker.bindTooltip(eatery.name, { direction: 'top' });
      marker.bindPopup(buildEateryPopupNode(eatery));
      marker.addTo(eateriesLayer);
      markers.push(marker);
    }

    return markers;
  }

  function fitMapToScope(scope) {
    if (!mapInstance || !window.L) return;
    var activeScope = scope || currentMapScope || 'all';
    var layers = [];

    if (stopsLayer) {
      stopsLayer.eachLayer(function (l) {
        if (activeScope === 'core') {
          if (l.__placeId !== 'brindavan-gardens' && l.__placeId !== 'chamundi-hills') {
            layers.push(l);
          }
        } else {
          layers.push(l);
        }
      });
    }
    if (activeScope === 'all' && eateriesLayer && mapInstance.hasLayer(eateriesLayer)) {
      eateriesLayer.eachLayer(function (l) { layers.push(l); });
    }
    if (!layers.length) return;

    var group = window.L.featureGroup(layers);
    mapInstance.fitBounds(group.getBounds(), { padding: [36, 36] });
  }

  function setMapScope(scope) {
    currentMapScope = scope === 'core' ? 'core' : 'all';
    var allBtn = document.getElementById('btn-map-scope-all');
    var coreBtn = document.getElementById('btn-map-scope-core');
    if (allBtn) {
      allBtn.classList.toggle('active', currentMapScope === 'all');
      allBtn.setAttribute('aria-pressed', currentMapScope === 'all' ? 'true' : 'false');
    }
    if (coreBtn) {
      coreBtn.classList.toggle('active', currentMapScope === 'core');
      coreBtn.setAttribute('aria-pressed', currentMapScope === 'core' ? 'true' : 'false');
    }
    fitMapToScope(currentMapScope);
  }

  function syncEateriesVisibility() {
    if (!mapInstance || !eateriesLayer) return;
    var chk = document.getElementById('chk-show-eateries');
    var show = Boolean(chk && chk.checked);

    if (show) {
      populateEateryMarkers();
      if (!mapInstance.hasLayer(eateriesLayer)) {
        eateriesLayer.addTo(mapInstance);
      }
    } else if (mapInstance.hasLayer(eateriesLayer)) {
      mapInstance.removeLayer(eateriesLayer);
    }
  }

  function showOfflineFallback(showFallback) {
    var fallbackEl = document.getElementById('trail-map-offline-fallback');
    var canvasWrapEl = document.getElementById('trail-map-frame');
    var toolbarEl = document.querySelector('#trail-map-section .trail-map-toolbar');
    setHidden(fallbackEl, !showFallback);
    setHidden(canvasWrapEl, showFallback);
    setHidden(toolbarEl, showFallback);
  }

  function initOrUpdateMap() {
    var tileNoticeEl = document.getElementById('trail-map-tile-notice');

    if (window.__leafletLoadFailed || typeof window.L === 'undefined') {
      showOfflineFallback(true);
      return;
    }

    showOfflineFallback(false);

    if (!mapInstance) {
      var canvasEl = document.getElementById('trail-map-canvas');
      if (!canvasEl) return;

      mapInstance = window.L.map(canvasEl, {
        center: [12.3105, 76.6525],
        zoom: 12,
        scrollWheelZoom: true
      });

      var tileLayer = window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors'
      });

      tileLayer.on('tileload', function () {
        tileLoadedOnce = true;
        setHidden(tileNoticeEl, true);
      });

      tileLayer.on('tileerror', function () {
        tileErrorCount += 1;
        if (!tileLoadedOnce && (navigator.onLine === false || tileErrorCount >= 3)) {
          setHidden(tileNoticeEl, false);
        }
      });

      tileLayer.addTo(mapInstance);

      routeLayer = window.L.layerGroup().addTo(mapInstance);
      stopsLayer = window.L.layerGroup().addTo(mapInstance);
      eateriesLayer = window.L.layerGroup();

      if (navigator.onLine === false) {
        setHidden(tileNoticeEl, false);
      }
    }

    populateStopMarkers();
    syncEateriesVisibility();

    mapInstance.invalidateSize();
    fitMapToScope(currentMapScope);

    window.setTimeout(function () {
      if (mapInstance && currentViewMode === 'map') {
        mapInstance.invalidateSize();
        fitMapToScope(currentMapScope);
      }
    }, 80);
  }

  function setTrailViewMode(mode) {
    var roadBtn = document.getElementById('btn-view-road');
    var mapBtn = document.getElementById('btn-view-map');
    var roadContainer = document.getElementById('trail-road-container');
    var mapSection = document.getElementById('trail-map-section');

    var isMap = (mode === 'map');
    currentViewMode = isMap ? 'map' : 'road';

    if (roadBtn) {
      roadBtn.classList.toggle('active', !isMap);
      roadBtn.setAttribute('aria-pressed', !isMap ? 'true' : 'false');
    }
    if (mapBtn) {
      mapBtn.classList.toggle('active', isMap);
      mapBtn.setAttribute('aria-pressed', isMap ? 'true' : 'false');
    }

    setHidden(roadContainer, isMap);
    setHidden(mapSection, !isMap);

    if (isMap) {
      initOrUpdateMap();
    } else {
      if (typeof window.drawRoadPath === 'function') {
        window.drawRoadPath();
      }
      if (typeof window.updateRoadProgress === 'function') {
        window.updateRoadProgress();
      }
    }
  }

  function refreshTrailMapMarkers() {
    if (!mapInstance) return;
    populateStopMarkers();
    syncEateriesVisibility();
  }

  function initTrailMap() {
    var roadBtn = document.getElementById('btn-view-road');
    var mapBtn = document.getElementById('btn-view-map');
    var backToRoadBtn = document.getElementById('btn-map-back-to-road');
    var chkEateries = document.getElementById('chk-show-eateries');

    if (roadBtn) {
      roadBtn.addEventListener('click', function () {
        setTrailViewMode('road');
      });
    }

    if (mapBtn) {
      mapBtn.addEventListener('click', function () {
        setTrailViewMode('map');
      });
    }

    if (backToRoadBtn) {
      backToRoadBtn.addEventListener('click', function () {
        setTrailViewMode('road');
      });
    }

    if (chkEateries) {
      chkEateries.addEventListener('change', function () {
        if (mapInstance) {
          syncEateriesVisibility();
        }
      });
    }

    var allScopeBtn = document.getElementById('btn-map-scope-all');
    var coreScopeBtn = document.getElementById('btn-map-scope-core');
    if (allScopeBtn) {
      allScopeBtn.addEventListener('click', function () {
        setMapScope('all');
      });
    }
    if (coreScopeBtn) {
      coreScopeBtn.addEventListener('click', function () {
        setMapScope('core');
      });
    }

    window.addEventListener('online', function () {
      var notice = document.getElementById('trail-map-tile-notice');
      setHidden(notice, true);
    });
  }

  window.initTrailMap = initTrailMap;
  window.refreshTrailMapMarkers = refreshTrailMapMarkers;
  window.setTrailViewMode = setTrailViewMode;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTrailMap);
  } else {
    initTrailMap();
  }
})();
