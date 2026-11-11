// Mysuru's Heritage Trail - Trail Experience & Winding Road Controller
import { places } from './data.js';
import { getModelForPlace } from './models.js';

// Retrieve set of stamped place IDs from localStorage
export function getStampedPlaceIds() {
  try {
    const raw = localStorage.getItem('mysuruStamps');
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return new Set(parsed);
    } else if (typeof parsed === 'object' && parsed !== null) {
      return new Set(Object.keys(parsed).filter(k => parsed[k]));
    }
    return new Set();
  } catch (e) {
    console.warn('Could not parse mysuruStamps from localStorage:', e);
    return new Set();
  }
}

// Toggle stamp for testing / interactive demonstration
export function toggleStamp(placeId) {
  try {
    const raw = localStorage.getItem('mysuruStamps');
    let data = {};
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        parsed.forEach(id => data[id] = true);
      } else if (typeof parsed === 'object' && parsed !== null) {
        data = { ...parsed };
      }
    }

    if (data[placeId]) {
      delete data[placeId];
    } else {
      data[placeId] = true;
    }

    localStorage.setItem('mysuruStamps', JSON.stringify(data));
    renderTrail(); // re-render to update green ticks & progress
  } catch (e) {
    console.error('Error toggling stamp:', e);
  }
}

// Render the 10 Stop Nodes
export function renderTrail() {
  const container = document.getElementById('trail-stops-wrapper');
  if (!container) return;

  const stampedSet = getStampedPlaceIds();
  const stampedCount = places.filter(p => stampedSet.has(p.id)).length;
  const totalCount = places.length;
  const progressPercent = Math.round((stampedCount / totalCount) * 100);

  // Update progress UI
  updateProgressUI(stampedCount, totalCount, progressPercent);

  // Generate HTML for all 10 nodes (alternating left & right)
  container.innerHTML = places.map((place, index) => {
    const isStamped = stampedSet.has(place.id);
    const isLeft = index % 2 === 0;
    const stopNumber = String(index + 1).padStart(2, '0');

    return `
      <div id="stop-${place.id}" class="trail-stop-row ${isLeft ? 'align-left' : 'align-right'}" data-stop-index="${index}">
        
        <!-- Checkpoint Connection Pin -->
        <div class="checkpoint-pin ${isStamped ? 'pin-stamped' : 'pin-pending'}" title="${isStamped ? 'Stamped & Verified' : 'Checkpoint ' + (index + 1)}">
          ${isStamped 
            ? '<i class="bi bi-check-lg green-tick-icon" aria-label="Stamped"></i>' 
            : `<span class="pin-number">${index + 1}</span>`
          }
        </div>

        <!-- Stop Card Slot -->
        <div class="card trail-card-slot border-0 shadow-sm rounded-4 ${isStamped ? 'card-stamped' : ''}">
          
          <!-- Card Header Bar -->
          <div class="d-flex align-items-center justify-content-between mb-2">
            <span class="badge bg-cream-subtle text-maroon fw-bold px-2 py-1 stop-counter-pill">
              STOP #${stopNumber}
            </span>
            ${isStamped 
              ? `<span class="badge bg-success text-white border-0 px-2 py-1 stamp-pill-status">
                   <i class="bi bi-check-circle-fill me-1"></i> Stamped
                 </span>` 
              : `<span class="badge bg-secondary-subtle text-secondary border px-2 py-1 stamp-pill-status">
                   <i class="bi bi-circle me-1"></i> Unexplored
                 </span>`
            }
          </div>

          <!-- Place Name & Tagline -->
          <h3 class="place-name mb-1">${place.name}</h3>
          <p class="place-tagline text-muted small mb-3">${place.shortTagline}</p>

          <!-- 3D Stylized Place Model Slot -->
          <div class="place-model-container mb-3" data-place-id="${place.id}">
            ${getModelForPlace(place.id)}
          </div>

          <!-- Quick Visiting Tip Snippet -->
          <div class="visiting-snippet p-2 rounded-2 small text-muted mb-3 bg-light">
            <i class="bi bi-clock-history text-maroon me-1"></i>
            <span>${place.visitingTips[0] || 'Timings available on arrival'}</span>
          </div>

          <!-- Card Actions -->
          <div class="d-flex align-items-center justify-content-between gap-2 pt-2 border-top border-light-subtle">
            <a href="${place.mapsUrl}" target="_blank" rel="noopener" class="btn btn-sm btn-outline-secondary rounded-pill px-3">
              <i class="bi bi-geo-alt me-1"></i>Directions
            </a>
            <button class="btn btn-sm ${isStamped ? 'btn-outline-success' : 'btn-maroon'} rounded-pill px-3 btn-toggle-stamp" data-place-id="${place.id}">
              ${isStamped ? '<i class="bi bi-check-circle me-1"></i>Earned' : '<i class="bi bi-patch-check me-1"></i>Collect Stamp'}
            </button>
          </div>

        </div>

      </div>
    `;
  }).join('');

  // Bind stamp toggle buttons
  container.querySelectorAll('.btn-toggle-stamp').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const placeId = e.currentTarget.dataset.placeId;
      if (placeId) toggleStamp(placeId);
    });
  });

  // Once rendered, draw the dynamic SVG winding road
  setTimeout(() => {
    drawRoadPath();
    initScrollAnimations();
  }, 50);
}

// Update the progress card and navbar badge
function updateProgressUI(stampedCount, totalCount, progressPercent) {
  const navBadge = document.getElementById('nav-stamps-badge');
  if (navBadge) {
    navBadge.textContent = `${stampedCount}/${totalCount}`;
  }

  const progressText = document.getElementById('trail-progress-text');
  if (progressText) {
    progressText.textContent = `${stampedCount} of ${totalCount} Stamped (${progressPercent}%)`;
  }

  const progressBar = document.getElementById('trail-progress-bar');
  if (progressBar) {
    progressBar.style.width = `${progressPercent}%`;
  }
}

// Draw the dynamic winding SVG road path connecting all 10 stop nodes
export function drawRoadPath() {
  const wrapper = document.getElementById('trail-road-container');
  const svg = document.getElementById('trail-svg');
  const pathDashed = document.getElementById('trail-path');
  const pathGlow = document.getElementById('trail-path-glow');
  const rows = document.querySelectorAll('.trail-stop-row');

  if (!wrapper || !svg || !pathDashed || !rows.length) return;

  const wrapperRect = wrapper.getBoundingClientRect();
  const isMobile = window.innerWidth < 768;

  // Set SVG dimensions matching wrapper
  svg.setAttribute('width', wrapperRect.width);
  svg.setAttribute('height', wrapperRect.height);

  const points = [];

  rows.forEach(row => {
    const pin = row.querySelector('.checkpoint-pin');
    if (!pin) return;
    const pinRect = pin.getBoundingClientRect();
    const x = pinRect.left - wrapperRect.left + (pinRect.width / 2);
    const y = pinRect.top - wrapperRect.top + (pinRect.height / 2);
    points.push({ x, y });
  });

  if (points.length < 2) return;

  let d = '';

  if (isMobile) {
    // Clean straight vertical road along the left
    const startX = points[0].x;
    d = `M ${startX} ${Math.max(points[0].y - 30, 0)} L ${startX} ${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
      d += ` L ${startX} ${points[i].y}`;
    }
    d += ` L ${startX} ${points[points.length - 1].y + 40}`;
  } else {
    // Beautiful winding S-curves connecting alternating left/right pins
    const first = points[0];
    d = `M ${first.x} ${Math.max(first.y - 35, 0)} L ${first.x} ${first.y}`;

    for (let i = 1; i < points.length; i++) {
      const prev = points[i - 1];
      const curr = points[i];
      const dy = curr.y - prev.y;

      // Cubic Bezier curve control points
      const cp1x = prev.x;
      const cp1y = prev.y + (dy * 0.52);
      const cp2x = curr.x;
      const cp2y = curr.y - (dy * 0.52);

      d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${curr.x} ${curr.y}`;
    }

    const last = points[points.length - 1];
    d += ` L ${last.x} ${last.y + 40}`;
  }

  pathDashed.setAttribute('d', d);
  if (pathGlow) pathGlow.setAttribute('d', d);

  // Position walking marker immediately
  updateWalkingMarker();
}

// Update the walking marker along the path based on user's scroll position
function updateWalkingMarker() {
  const path = document.getElementById('trail-path');
  const marker = document.getElementById('walking-marker');
  const wrapper = document.getElementById('trail-road-container');

  if (!path || !marker || !wrapper) return;

  const pathLength = path.getTotalLength();
  if (!pathLength) return;

  const rect = wrapper.getBoundingClientRect();
  const windowHeight = window.innerHeight;

  // Calculate scroll progress along the road container
  const scrollOffset = (windowHeight * 0.5) - rect.top;
  const progress = Math.min(Math.max(scrollOffset / rect.height, 0), 1);

  const point = path.getPointAtLength(progress * pathLength);

  // Check direction ahead to face walking character
  const aheadProgress = Math.min(progress + 0.01, 1);
  const pointAhead = path.getPointAtLength(aheadProgress * pathLength);
  const isMovingLeft = (pointAhead.x < point.x - 0.4);

  marker.style.transform = `translate3d(${point.x}px, ${point.y}px, 0)`;

  const icon = marker.querySelector('.marker-icon');
  if (icon) {
    icon.style.transform = isMovingLeft ? 'scaleX(-1)' : 'scaleX(1)';
  }
}

// Intersection Observer for scroll-triggered card fade & slide in
export function initScrollAnimations() {
  const rows = document.querySelectorAll('.trail-stop-row');
  if (!rows.length) return;

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-revealed');
        obs.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px'
  });

  rows.forEach(row => observer.observe(row));
}

// Debounce helper for resize listener
function debounce(fn, ms) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), ms);
  };
}

// Initialize on DOM Ready
document.addEventListener('DOMContentLoaded', () => {
  renderTrail();

  // Scroll listener for walking marker
  window.addEventListener('scroll', () => {
    requestAnimationFrame(updateWalkingMarker);
  }, { passive: true });

  // Redraw on window resize
  window.addEventListener('resize', debounce(drawRoadPath, 120));
});
