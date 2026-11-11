(function () {
  'use strict';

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

  var EATERY_ALTS = {
    'mysore-mylari': 'Storefront exterior and signage of Mysore Mylari restaurant',
    'world-of-mysore-pak': 'Entrance and facade of World of Mysore Pak sweet shop',
    'corner-house': 'Corner House Ice Creams brand logo',
    'hotel-highpark': 'Illuminated rotating rooftop pavilion and evening view at Hotel Highpark',
    'hill-special-momos': 'Food stall signage at Hill Special Momos',
    'olive-garden': 'Leafy open-air garden pathway and dining pavilions at Olive Garden',
    'hotel-mahesh-prasad': 'Storefront facade of Hotel Mahesh Prasad',
    'gufha': 'Dim-lit rocky cave-themed dining interior at Gufha',
    'bopys': "Warm brick-walled dining interior and signage at Bopy's",
    'the-green-hotel': 'White heritage palace building and flower gardens at The Green Hotel'
  };

  var fadeTimerId = null;
  var activeCategory = 'All';

  function prefersReducedMotion() {
    return Boolean(
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  function getAltText(eatery) {
    if (eatery && eatery.imageAlt) {
      return eatery.imageAlt;
    }
    if (eatery && EATERY_ALTS[eatery.id]) {
      return EATERY_ALTS[eatery.id];
    }
    if (eatery && eatery.name) {
      return eatery.knownFor ? (eatery.knownFor + ' at ' + eatery.name) : eatery.name;
    }
    return 'Mysuru eatery';
  }

  function createFallbackMedia(eatery) {
    var fallback = createEl('div', 'eatery-media-fallback');
    var initial = (eatery && eatery.name && eatery.name.trim())
      ? eatery.name.trim().charAt(0).toUpperCase()
      : 'M';
    var letter = createEl('span', 'eatery-fallback-initial', initial);
    letter.setAttribute('aria-hidden', 'true');
    fallback.appendChild(letter);
    return fallback;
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
    card.setAttribute('data-eatery-id', eatery.id);
    card.style.setProperty('--eatery-delay', (Math.min(index, 4) * 20) + 'ms');

    var media = createEl('div', 'eatery-media');
    media.appendChild(createEl('span', 'eatery-category-badge', eatery.category));

    if (eatery && eatery.image) {
      var bgImg = null;
      if (eatery.id === 'mysore-mylari') {
        bgImg = createEl('img', 'eatery-card-bg');
        bgImg.src = eatery.image;
        bgImg.alt = '';
        bgImg.loading = 'lazy';
        bgImg.decoding = 'async';
        bgImg.setAttribute('aria-hidden', 'true');
        media.appendChild(bgImg);
      }

      var img = createEl('img', 'eatery-card-img');
      img.src = eatery.image;
      img.alt = getAltText(eatery);
      img.loading = 'lazy';
      img.decoding = 'async';
      img.addEventListener('error', function () {
        if (bgImg && bgImg.parentNode === media) {
          media.removeChild(bgImg);
        }
        if (img.parentNode === media) {
          media.replaceChild(createFallbackMedia(eatery), img);
        }
      });
      media.appendChild(img);
    } else {
      media.appendChild(createFallbackMedia(eatery));
    }

    var body = createEl('div', 'eatery-card-body d-flex flex-column flex-grow-1');
    body.appendChild(createEl('h2', 'eatery-name h4 fw-bold mb-2', eatery.name));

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

    body.appendChild(knownFor);
    body.appendChild(desc);
    body.appendChild(footer);

    card.appendChild(media);
    card.appendChild(body);

    col.appendChild(card);
    return col;
  }

  function updateCountLabel(countEl, count, totalCount, category) {
    if (!countEl) {
      return;
    }
    var favNoun = totalCount === 1 ? 'local favourite' : 'local favourites';
    if (category === 'All') {
      countEl.textContent = totalCount + ' ' + favNoun + ' to try';
    } else {
      countEl.textContent = 'Showing ' + count + ' of ' + totalCount + ' ' + favNoun;
    }
  }

  function renderGrid(gridEl, countEl, items, totalCount, category) {
    if (!gridEl) {
      return;
    }
    gridEl.innerHTML = '';

    var fragment = document.createDocumentFragment();
    for (var i = 0; i < items.length; i++) {
      fragment.appendChild(createEateryCard(items[i], i));
    }

    gridEl.appendChild(fragment);
    updateCountLabel(countEl, items.length, totalCount, category);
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
        renderGrid(gridEl, countEl, filtered, allItems.length, category);
        return;
      }

      gridEl.classList.add('is-fading');
      fadeTimerId = window.setTimeout(function () {
        renderGrid(gridEl, countEl, filtered, allItems.length, category);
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
          cat === 'All' ? 'Show all listed local favourites' : 'Filter eateries by ' + cat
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

    renderGrid(gridEl, countEl, allItems, allItems.length, 'All');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initEateriesPage);
  } else {
    initEateriesPage();
  }
})();
