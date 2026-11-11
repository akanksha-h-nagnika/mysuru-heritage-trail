(function () {
  'use strict';

  var CATEGORY_ICONS = {
    'Local Classics': '🍛',
    'Sweets': '🍮',
    'Desserts': '🍨',
    'Views': '🌇',
    'Street Food': '🥟',
    'Ambience': '🌿',
    'Themed Dining': '🕯️',
    'Heritage Dining': '🏛️',
    'Restaurant & Pub': '🍹'
  };

  var CATEGORY_ORDER = [
    'Local Classics',
    'Sweets',
    'Desserts',
    'Views',
    'Street Food',
    'Ambience',
    'Themed Dining',
    'Heritage Dining',
    'Restaurant & Pub'
  ];

  var EATERY_ICONS = {
    'mysore-mylari': '🫓',
    'world-of-mysore-pak': '🍮',
    'corner-house': '🍨',
    'hotel-highpark': '🌇',
    'hill-special-momos': '🥟',
    'olive-garden': '🌿',
    'hotel-mahesh-prasad': '🍛',
    'gufha': '🕯️',
    'bopys': '🍹',
    'the-green-hotel': '🏛️'
  };

  var fadeTimerId = null;
  var activeCategory = 'All';

  function prefersReducedMotion() {
    return Boolean(
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  function getIconForEatery(eatery) {
    if (eatery && EATERY_ICONS[eatery.id]) {
      return EATERY_ICONS[eatery.id];
    }
    if (eatery && CATEGORY_ICONS[eatery.category]) {
      return CATEGORY_ICONS[eatery.category];
    }
    return '🍽️';
  }

  function getCategories(list) {
    var categories = ['All'];
    var present = {};
    var added = {};

    for (var i = 0; i < list.length; i++) {
      var category = list[i] && list[i].category;
      if (category) {
        present[category] = true;
      }
    }

    for (var j = 0; j < CATEGORY_ORDER.length; j++) {
      var orderedCat = CATEGORY_ORDER[j];
      if (present[orderedCat] && !added[orderedCat]) {
        added[orderedCat] = true;
        categories.push(orderedCat);
      }
    }

    for (var k = 0; k < list.length; k++) {
      var extraCat = list[k] && list[k].category;
      if (extraCat && !added[extraCat]) {
        added[extraCat] = true;
        categories.push(extraCat);
      }
    }

    return categories;
  }

  function createEl(tag, className, text) {
    var el = document.createElement(tag);
    if (className) {
      el.className = className;
    }
    if (text !== undefined && text !== null) {
      el.textContent = text;
    }
    return el;
  }

  function createEateryCard(eatery, index) {
    var col = createEl('div', 'col-12 col-md-6 col-lg-4 d-flex');

    var card = createEl('article', 'eatery-card w-100 d-flex flex-column');
    card.style.setProperty('--eatery-delay', (Math.min(index, 4) * 20) + 'ms');

    var header = createEl('div', 'd-flex align-items-center gap-3 mb-3');

    var iconCircle = createEl('div', 'eatery-icon-circle flex-shrink-0');
    iconCircle.setAttribute('aria-hidden', 'true');
    iconCircle.appendChild(createEl('span', 'eatery-icon-glyph', getIconForEatery(eatery)));

    var titleWrap = createEl('div', 'min-w-0');
    titleWrap.appendChild(createEl('span', 'eatery-category-badge', eatery.category));
    titleWrap.appendChild(createEl('h2', 'eatery-name h4 fw-bold mt-1 mb-0', eatery.name));

    header.appendChild(iconCircle);
    header.appendChild(titleWrap);

    var knownFor = createEl('p', 'eatery-known-for mb-2');
    knownFor.appendChild(createEl('span', 'eatery-known-label', 'Known for: '));
    knownFor.appendChild(createEl('span', 'eatery-known-value', eatery.knownFor));

    var desc = createEl('p', 'eatery-description mb-4 flex-grow-1', eatery.description);

    var footer = createEl('div', 'mt-auto pt-2');
    var mapBtn = createEl(
      'a',
      'btn btn-outline-maroon w-100 rounded-pill d-inline-flex align-items-center justify-content-center gap-2 eatery-maps-btn'
    );
    mapBtn.href = eatery.mapsUrl;
    mapBtn.target = '_blank';
    mapBtn.rel = 'noopener noreferrer';
    mapBtn.setAttribute(
      'aria-label',
      'View ' + eatery.name + ' on Google Maps (opens in a new tab)'
    );

    var pinIcon = createEl('i', 'bi bi-geo-alt-fill');
    pinIcon.setAttribute('aria-hidden', 'true');
    var btnLabel = createEl('span', '', 'View on Google Maps');
    var extIcon = createEl('i', 'bi bi-box-arrow-up-right small');
    extIcon.setAttribute('aria-hidden', 'true');

    mapBtn.appendChild(pinIcon);
    mapBtn.appendChild(btnLabel);
    mapBtn.appendChild(extIcon);
    footer.appendChild(mapBtn);

    card.appendChild(header);
    card.appendChild(knownFor);
    card.appendChild(desc);
    card.appendChild(footer);

    col.appendChild(card);
    return col;
  }

  function updateCountLabel(countEl, count, category) {
    if (!countEl) {
      return;
    }
    var noun = count === 1 ? 'spot' : 'spots';
    if (category === 'All') {
      countEl.textContent = 'Showing all ' + count + ' food ' + noun + ' in Mysuru';
    } else {
      countEl.textContent = 'Showing ' + count + ' ' + noun + ' in ' + category;
    }
  }

  function renderGrid(gridEl, countEl, items, category) {
    if (!gridEl) {
      return;
    }
    gridEl.innerHTML = '';

    var fragment = document.createDocumentFragment();
    for (var i = 0; i < items.length; i++) {
      fragment.appendChild(createEateryCard(items[i], i));
    }

    gridEl.appendChild(fragment);
    updateCountLabel(countEl, items.length, category);
  }

  function filterEateries(allItems, category) {
    if (category === 'All') {
      return allItems.slice();
    }
    return allItems.filter(function (item) {
      return item && item.category === category;
    });
  }

  function initEateriesPage() {
    var allItems = Array.isArray(window.eateries) ? window.eateries : [];
    var filtersEl = document.getElementById('eatery-filters');
    var gridEl = document.getElementById('eateries-grid');
    var countEl = document.getElementById('eateries-count');

    if (!filtersEl || !gridEl) {
      return;
    }

    var categories = getCategories(allItems);

    function setActiveChip(selectedCategory) {
      var buttons = filtersEl.querySelectorAll('.filter-chip');
      for (var i = 0; i < buttons.length; i++) {
        var btn = buttons[i];
        var isMatch = btn.getAttribute('data-category') === selectedCategory;
        btn.classList.toggle('active', isMatch);
        btn.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
      }
    }

    function applyFilter(category) {
      if (category === activeCategory && gridEl.children.length > 0) {
        return;
      }

      activeCategory = category;
      setActiveChip(category);

      var filtered = filterEateries(allItems, category);

      if (fadeTimerId) {
        window.clearTimeout(fadeTimerId);
        fadeTimerId = null;
      }

      if (prefersReducedMotion()) {
        gridEl.classList.remove('is-fading');
        renderGrid(gridEl, countEl, filtered, category);
        return;
      }

      gridEl.classList.add('is-fading');
      fadeTimerId = window.setTimeout(function () {
        renderGrid(gridEl, countEl, filtered, category);
        gridEl.classList.remove('is-fading');
        fadeTimerId = null;
      }, 140);
    }

    filtersEl.innerHTML = '';
    for (var i = 0; i < categories.length; i++) {
      (function (cat) {
        var chip = createEl('button', 'filter-chip', cat);
        chip.type = 'button';
        chip.setAttribute('data-category', cat);
        chip.setAttribute('aria-pressed', cat === 'All' ? 'true' : 'false');
        chip.setAttribute(
          'aria-label',
          cat === 'All' ? 'Show all eateries' : 'Filter eateries by ' + cat
        );
        if (cat === 'All') {
          chip.classList.add('active');
        }
        chip.addEventListener('click', function () {
          applyFilter(cat);
        });
        filtersEl.appendChild(chip);
      })(categories[i]);
    }

    renderGrid(gridEl, countEl, allItems, 'All');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initEateriesPage);
  } else {
    initEateriesPage();
  }
})();
