// Mysuru's Heritage Trail - 3D Stylized Heritage Models Engine
// Built with Three.js r128 (Classic Script, zero build tools, zero external assets)
// Performance Architecture: ONE shared WebGLRenderer copying to per-stop 2D canvases via drawImage

(function () {
  'use strict';

  // Check if WebGL is available (with optional test override)
  function isWebGLAvailable() {
    if (typeof window !== 'undefined' && window.__forceNoWebGL) return false;
    try {
      var canvas = document.createElement('canvas');
      return !!(window.WebGLRenderingContext && (canvas.getContext('webgl') || canvas.getContext('experimental-webgl')));
    } catch (e) {
      return false;
    }
  }

  function prefersReducedMotion() {
    return typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function activateNonWebGLFallback() {
    if (typeof document !== 'undefined' && document.body) {
      document.body.classList.add('no-webgl');
    }
    var stages = document.querySelectorAll('.place-model-stage');
    stages.forEach(function (stage) {
      var pId = stage.getAttribute('data-place-id');
      var canvas = stage.querySelector('.model-canvas');
      var shimmer = stage.querySelector('.model-shimmer');
      var fallback = stage.querySelector('.model-fallback');
      if (canvas) canvas.style.display = 'none';
      if (shimmer) shimmer.style.display = 'none';
      if (fallback) {
        fallback.style.display = 'flex';
        var emojiEl = fallback.querySelector('.fallback-emoji');
        if (emojiEl) emojiEl.textContent = FALLBACK_EMOJIS[pId] || '🏛️';
      }
    });
    if (typeof window.drawRoadPath === 'function') {
      setTimeout(window.drawRoadPath, 40);
    }
  }

  // Emoji fallback map
  var FALLBACK_EMOJIS = {
    'mysore-palace': '🏰',
    'jaganmohan-palace': '🏛️',
    'st-philomenas-church': '⛪',
    'devaraja-market': '🏮',
    'karanji-lake': '🛶',
    'mysore-zoo': '🐘',
    'railway-museum': '🚂',
    'lalitha-mahal-palace': '🏛️',
    'chamundi-hills': '🛕',
    'brindavan-gardens': '⛲'
  };

  // Shared Engine State
  var sharedRenderer = null;
  var stopsMap = {};
  var animationFrameId = null;
  var clock = null;
  var observer = null;
  var isInitialized = false;
  var initRetries = 0;

  // Global material cache to reuse GPU shaders across models
  var materials = {};

  function getSharedMaterials() {
    if (Object.keys(materials).length > 0) return materials;

    materials = {
      creamStone: new THREE.MeshStandardMaterial({ color: 0xFDF6E2, roughness: 0.72, flatShading: true }),
      warmCream: new THREE.MeshStandardMaterial({ color: 0xF3E6C4, roughness: 0.7, flatShading: true }),
      maroon: new THREE.MeshStandardMaterial({ color: 0x7B2D26, roughness: 0.55, flatShading: true }),
      darkMaroon: new THREE.MeshStandardMaterial({ color: 0x541813, roughness: 0.65, flatShading: true }),
      gold: new THREE.MeshStandardMaterial({ color: 0xF4C95D, metalness: 0.58, roughness: 0.34, flatShading: true }),
      brightGold: new THREE.MeshStandardMaterial({ color: 0xFFD768, metalness: 0.68, roughness: 0.28, flatShading: true }),
      stonePlinth: new THREE.MeshStandardMaterial({ color: 0xC8BCAF, roughness: 0.85, flatShading: true }),
      stoneDark: new THREE.MeshStandardMaterial({ color: 0x8A8074, roughness: 0.9, flatShading: true }),
      gothicGrey: new THREE.MeshStandardMaterial({ color: 0x99958D, roughness: 0.86, flatShading: true }),
      gothicSlate: new THREE.MeshStandardMaterial({ color: 0x4E565E, roughness: 0.78, flatShading: true }),
      roseTurquoise: new THREE.MeshStandardMaterial({ color: 0x3AAFA9, roughness: 0.35, emissive: 0x1A4D4A, emissiveIntensity: 0.4, flatShading: true }),
      woodBrown: new THREE.MeshStandardMaterial({ color: 0x5C3A21, roughness: 0.85, flatShading: true }),
      lakeWater: new THREE.MeshStandardMaterial({ color: 0x3298B8, roughness: 0.2, metalness: 0.12, emissive: 0x0A2E3D, emissiveIntensity: 0.18, flatShading: true }),
      grassGreen: new THREE.MeshStandardMaterial({ color: 0x6E9854, roughness: 0.88, flatShading: true }),
      produceOrange: new THREE.MeshStandardMaterial({ color: 0xEF6C00, roughness: 0.5, flatShading: true }),
      produceMarigold: new THREE.MeshStandardMaterial({ color: 0xFBC02D, roughness: 0.55, flatShading: true }),
      produceKumkum: new THREE.MeshStandardMaterial({ color: 0xC62828, roughness: 0.75, flatShading: true }),
      produceTurmeric: new THREE.MeshStandardMaterial({ color: 0xFDD835, roughness: 0.75, flatShading: true }),
      produceLime: new THREE.MeshStandardMaterial({ color: 0x7CB342, roughness: 0.55, flatShading: true }),
      darkArch: new THREE.MeshStandardMaterial({ color: 0x2A1A14, roughness: 0.95, flatShading: true }),
      saffronStripe: new THREE.MeshStandardMaterial({ color: 0xE67E22, roughness: 0.7, flatShading: true }),
      zooGreen: new THREE.MeshStandardMaterial({ color: 0x2D6A3E, roughness: 0.75, flatShading: true }),
      giraffeGold: new THREE.MeshStandardMaterial({ color: 0xF2B233, roughness: 0.7, flatShading: true }),
      giraffeSpot: new THREE.MeshStandardMaterial({ color: 0x693F1E, roughness: 0.8, flatShading: true }),
      elephantGrey: new THREE.MeshStandardMaterial({ color: 0x7A7872, roughness: 0.85, flatShading: true }),
      earPink: new THREE.MeshStandardMaterial({ color: 0xD89A94, roughness: 0.8, flatShading: true }),
      pureWhite: new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.6, flatShading: true }),
      steelSilver: new THREE.MeshStandardMaterial({ color: 0xB8B5B0, metalness: 0.5, roughness: 0.4, flatShading: true }),
      ironDark: new THREE.MeshStandardMaterial({ color: 0x2B2826, roughness: 0.7, flatShading: true }),
      nandiGranite: new THREE.MeshStandardMaterial({ color: 0x4E4B46, roughness: 0.85, flatShading: true }),
      hillGreen: new THREE.MeshStandardMaterial({ color: 0x5D8C46, roughness: 0.9, flatShading: true }),
      waterFoam: new THREE.MeshStandardMaterial({ color: 0xD4F4FA, roughness: 0.3, emissive: 0x4FA3B8, emissiveIntensity: 0.35, flatShading: true }),
      rosePink: new THREE.MeshStandardMaterial({ color: 0xD85C7D, roughness: 0.7, flatShading: true }),
      steamWhite: new THREE.MeshStandardMaterial({ color: 0xFAF6F0, roughness: 0.9, flatShading: true })
    };

    return materials;
  }

  // Create standard round stone plinth with soft shadow
  // Top face of plinth sits exactly at y = -0.36
  function createPlinthWithShadow() {
    var mats = getSharedMaterials();
    var plinthGroup = new THREE.Group();

    // 1. Soft Shadow Disc
    var shadowGeo = new THREE.CircleGeometry(2.38, 28);
    var shadowMat = new THREE.MeshBasicMaterial({
      color: 0x38271C,
      transparent: true,
      opacity: 0.22,
      depthWrite: false
    });
    var shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.y = -0.74;
    plinthGroup.add(shadowMesh);

    // 2. Base Stone Tier
    var baseGeo = new THREE.CylinderGeometry(2.18, 2.3, 0.16, 28);
    var baseMesh = new THREE.Mesh(baseGeo, mats.stonePlinth);
    baseMesh.position.y = -0.66;
    plinthGroup.add(baseMesh);

    // 3. Gold Trim Ring
    var ringGeo = new THREE.TorusGeometry(2.17, 0.05, 8, 32);
    var ringMesh = new THREE.Mesh(ringGeo, mats.gold);
    ringMesh.rotation.x = Math.PI / 2;
    ringMesh.position.y = -0.58;
    plinthGroup.add(ringMesh);

    // 4. Upper Plinth Stone Top (from -0.58 to -0.36)
    var topGeo = new THREE.CylinderGeometry(2.02, 2.1, 0.22, 28);
    var topMesh = new THREE.Mesh(topGeo, mats.stonePlinth);
    topMesh.position.y = -0.47;
    plinthGroup.add(topMesh);

    return plinthGroup;
  }

  // --------------------------------------------------------------------------
  // MODEL 1: Mysore Palace
  // Wide Indo-Saracenic facade, tall central tower with golden dome,
  // smaller domes, rows of arches. Local y = 0 sits cleanly atop plinth (-0.36).
  // --------------------------------------------------------------------------
  function buildMysorePalaceModel() {
    var mats = getSharedMaterials();
    var group = new THREE.Group();

    // Main 1st floor lower wing (height 0.68 -> center y = 0.34)
    var lowerWing = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.68, 1.25), mats.maroon);
    lowerWing.position.y = 0.34;
    group.add(lowerWing);

    // Cream floor terrace band
    var band1 = new THREE.Mesh(new THREE.BoxGeometry(3.08, 0.08, 1.32), mats.gold);
    band1.position.y = 0.68;
    group.add(band1);

    // 2nd floor terrace (height 0.52 -> center y = 0.96)
    var upperWing = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.52, 1.05), mats.warmCream);
    upperWing.position.y = 0.96;
    group.add(upperWing);

    // Lower rows of arches along front & back facade
    var archOffsets = [-1.0, -0.5, 0, 0.5, 1.0];
    archOffsets.forEach(function (x) {
      var arch = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.42, 0.08), mats.darkArch);
      arch.position.set(x, 0.28, 0.63);
      group.add(arch);

      var pL = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.44, 8), mats.creamStone);
      pL.position.set(x - 0.16, 0.28, 0.64);
      group.add(pL);
      var pR = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.44, 8), mats.creamStone);
      pR.position.set(x + 0.16, 0.28, 0.64);
      group.add(pR);
    });

    // Upper rows of arched windows
    var upperArchOffsets = [-0.85, -0.42, 0, 0.42, 0.85];
    upperArchOffsets.forEach(function (x) {
      var uArch = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.3, 0.06), mats.maroon);
      uArch.position.set(x, 0.96, 0.53);
      group.add(uArch);
    });

    // Tall Central Tower
    var towerBase = new THREE.Mesh(new THREE.BoxGeometry(0.72, 1.15, 0.72), mats.maroon);
    towerBase.position.set(0, 1.55, 0.04);
    group.add(towerBase);

    // Tower gold balcony band
    var balcony = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.1, 0.84), mats.gold);
    balcony.position.set(0, 2.08, 0.04);
    group.add(balcony);

    // Tower upper drum
    var drum = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.42, 0.28, 14), mats.creamStone);
    drum.position.set(0, 2.26, 0.04);
    group.add(drum);

    // Grand Central Golden Dome
    var dome = new THREE.Mesh(new THREE.SphereGeometry(0.48, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62), mats.gold);
    dome.position.set(0, 2.36, 0.04);
    group.add(dome);

    // Golden Kalasa Spire
    var spire = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.46, 8), mats.brightGold);
    spire.position.set(0, 2.98, 0.04);
    group.add(spire);

    // 4 Corner Chhatri Pavilions (Smaller domes)
    var cornerCoords = [
      { x: -1.25, z: 0.45 },
      { x: 1.25, z: 0.45 },
      { x: -1.25, z: -0.45 },
      { x: 1.25, z: -0.45 }
    ];

    cornerCoords.forEach(function (pt) {
      var cornerTower = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.78, 0.36), mats.darkMaroon);
      cornerTower.position.set(pt.x, 0.72, pt.z);
      group.add(cornerTower);

      var miniDome = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.6), mats.gold);
      miniDome.position.set(pt.x, 1.15, pt.z);
      group.add(miniDome);

      var miniSpire = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.24, 6), mats.brightGold);
      miniSpire.position.set(pt.x, 1.46, pt.z);
      group.add(miniSpire);
    });

    group.scale.set(0.84, 0.84, 0.84);
    group.position.y = -0.36;
    return group;
  }

  // --------------------------------------------------------------------------
  // MODEL 2: Jaganmohan Palace
  // Cream and maroon palace with pillared porch and cupola. Local y = 0 at plinth.
  // --------------------------------------------------------------------------
  function buildJaganmohanPalaceModel() {
    var mats = getSharedMaterials();
    var group = new THREE.Group();

    // Base plinth step
    var plinthStep = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.12, 1.48), mats.maroon);
    plinthStep.position.y = 0.06;
    group.add(plinthStep);

    // Main 2-story cream facade
    var lowerBody = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.75, 1.32), mats.creamStone);
    lowerBody.position.y = 0.48;
    group.add(lowerBody);

    var waistBand = new THREE.Mesh(new THREE.BoxGeometry(2.56, 0.08, 1.38), mats.maroon);
    waistBand.position.y = 0.86;
    group.add(waistBand);

    var upperBody = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.68, 1.24), mats.creamStone);
    upperBody.position.y = 1.22;
    group.add(upperBody);

    var roofCornice = new THREE.Mesh(new THREE.BoxGeometry(2.46, 0.1, 1.3), mats.maroon);
    roofCornice.position.y = 1.58;
    group.add(roofCornice);

    // Grand Pillared Front Porch (Portico)
    var porchFloor = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.14, 0.7), mats.stonePlinth);
    porchFloor.position.set(0, 0.07, 0.82);
    group.add(porchFloor);

    // 4 Classical Columns supporting portico
    var colX = [-0.52, -0.18, 0.18, 0.52];
    colX.forEach(function (x) {
      var col = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.068, 0.8, 10), mats.creamStone);
      col.position.set(x, 0.54, 1.05);
      group.add(col);
    });

    // Porch Entablature & Triangular Classical Pediment
    var entablature = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.12, 0.72), mats.maroon);
    entablature.position.set(0, 0.98, 0.82);
    group.add(entablature);

    var pediment = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.18, 3), mats.creamStone);
    pediment.rotation.z = Math.PI;
    pediment.rotation.x = Math.PI / 2;
    pediment.position.set(0, 1.2, 1.06);
    group.add(pediment);

    // Grand entrance doors inside porch
    var door = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.62, 0.06), mats.woodBrown);
    door.position.set(0, 0.45, 0.68);
    group.add(door);

    // Symmetrical upper gallery windows in maroon frames
    var winX = [-0.88, -0.48, 0.48, 0.88];
    winX.forEach(function (x) {
      var win = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.38, 0.06), mats.maroon);
      win.position.set(x, 1.24, 0.63);
      group.add(win);
    });

    // Central Crowning Cupola
    var cupolaBase = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.22, 0.7), mats.maroon);
    cupolaBase.position.set(0, 1.72, 0);
    group.add(cupolaBase);

    var cupolaDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.38, 0.26, 12), mats.creamStone);
    cupolaDrum.position.set(0, 1.94, 0);
    group.add(cupolaDrum);

    var cupolaDome = new THREE.Mesh(new THREE.SphereGeometry(0.44, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.56), mats.gold);
    cupolaDome.position.set(0, 2.04, 0);
    group.add(cupolaDome);

    var cupolaSpire = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.4, 8), mats.brightGold);
    cupolaSpire.position.set(0, 2.58, 0);
    group.add(cupolaSpire);

    group.scale.set(0.86, 0.86, 0.86);
    group.position.y = -0.36;
    return group;
  }

  // --------------------------------------------------------------------------
  // MODEL 3: St. Philomena's Church
  // Grey neo-Gothic church with twin spires and a rose window
  // --------------------------------------------------------------------------
  function buildStPhilomenasChurchModel() {
    var mats = getSharedMaterials();
    var group = new THREE.Group();

    // Central Nave Body (height 1.3 -> center y = 0.65)
    var nave = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.3, 1.85), mats.gothicGrey);
    nave.position.set(0, 0.65, -0.15);
    group.add(nave);

    // High Peaked Gothic Roof
    var roofLeft = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.09, 1.9), mats.gothicSlate);
    roofLeft.rotation.z = Math.PI / 4.1;
    roofLeft.position.set(-0.35, 1.54, -0.15);
    group.add(roofLeft);

    var roofRight = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.09, 1.9), mats.gothicSlate);
    roofRight.rotation.z = -Math.PI / 4.1;
    roofRight.position.set(0.35, 1.54, -0.15);
    group.add(roofRight);

    // Front Recessed Gothic Portal
    var portalArch = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.62, 0.12), mats.darkArch);
    portalArch.position.set(0, 0.31, 0.78);
    group.add(portalArch);

    var portalGable = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.36, 3), mats.gothicGrey);
    portalGable.rotation.y = Math.PI / 2;
    portalGable.position.set(0, 0.74, 0.78);
    group.add(portalGable);

    // Rose Window (Circular Stained-Glass Window)
    var roseRing = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.06, 8, 22), mats.gold);
    roseRing.position.set(0, 1.24, 0.8);
    group.add(roseRing);

    var roseGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.05, 16), mats.roseTurquoise);
    roseGlass.rotation.x = Math.PI / 2;
    roseGlass.position.set(0, 1.24, 0.79);
    group.add(roseGlass);

    // Ornate Rose Window Radial Spokes
    var spoke1 = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.035, 0.03), mats.gold);
    spoke1.position.set(0, 1.24, 0.81);
    group.add(spoke1);

    var spoke2 = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.6, 0.03), mats.gold);
    spoke2.position.set(0, 1.24, 0.81);
    group.add(spoke2);

    // Twin Soaring Gothic Spires (Left & Right Towers)
    var towerX = [-0.76, 0.76];
    towerX.forEach(function (x) {
      // Square base
      var tBase = new THREE.Mesh(new THREE.BoxGeometry(0.58, 1.45, 0.58), mats.gothicGrey);
      tBase.position.set(x, 0.725, 0.55);
      group.add(tBase);

      // Middle belfry
      var tBelfry = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.52, 0.52), mats.stoneDark);
      tBelfry.position.set(x, 1.68, 0.55);
      group.add(tBelfry);

      // Transition cap
      var tCap = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.38, 0.14, 8), mats.gothicGrey);
      tCap.position.set(x, 2.0, 0.55);
      group.add(tCap);

      // Soaring Gothic Needle Spire
      var spire = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.65, 8), mats.gothicGrey);
      spire.position.set(x, 2.86, 0.55);
      group.add(spire);

      // Crowning Golden Cross
      var crossV = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.28, 0.045), mats.gold);
      crossV.position.set(x, 3.8, 0.55);
      group.add(crossV);

      var crossH = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.045, 0.045), mats.gold);
      crossH.position.set(x, 3.84, 0.55);
      group.add(crossH);
    });

    // Scaled slightly down so towering twin crosses fit cleanly inside frame with headroom
    group.scale.set(0.68, 0.68, 0.68);
    group.position.y = -0.36;
    return group;
  }

  // --------------------------------------------------------------------------
  // MODEL 4: Devaraja Market
  // Stalls with striped awnings and heaps of coloured spheres
  // --------------------------------------------------------------------------
  function buildDevarajaMarketModel() {
    var mats = getSharedMaterials();
    var group = new THREE.Group();

    // Market sandstone floor (height 0.14 -> bottom at 0, top at 0.14)
    var floor = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.14, 2.05), mats.stonePlinth);
    floor.position.y = 0.07;
    group.add(floor);

    // Central Main Stall Counter (height 0.48 -> from 0.14 to 0.62)
    var counter = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.48, 0.82), mats.woodBrown);
    counter.position.set(0, 0.38, 0.0);
    group.add(counter);

    // Corner timber awning poles
    var poles = [
      { x: -0.68, z: 0.38 },
      { x: 0.68, z: 0.38 },
      { x: -0.68, z: -0.38 },
      { x: 0.68, z: -0.38 }
    ];
    poles.forEach(function (pt) {
      var pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.32, 8), mats.woodBrown);
      pole.position.set(pt.x, 0.8, pt.z);
      group.add(pole);
    });

    // Main Striped Sloping Awning (Maroon & Cream slats)
    var awningGroup = new THREE.Group();
    awningGroup.position.set(0, 1.46, 0);
    awningGroup.rotation.x = 0.25;

    var numSlats = 8;
    var slatWidth = 1.62 / numSlats;
    for (var s = 0; s < numSlats; s++) {
      var slatMat = (s % 2 === 0) ? mats.maroon : mats.creamStone;
      var slat = new THREE.Mesh(new THREE.BoxGeometry(slatWidth, 0.05, 1.15), slatMat);
      slat.position.x = -0.76 + (s * slatWidth) + (slatWidth / 2);
      awningGroup.add(slat);
    }
    group.add(awningGroup);

    // Secondary Side Awning Left (Saffron & Cream stripes)
    var sideAwningL = new THREE.Group();
    sideAwningL.position.set(-1.05, 1.05, 0.05);
    sideAwningL.rotation.z = 0.32;
    for (var sl = 0; sl < 4; sl++) {
      var m = (sl % 2 === 0) ? mats.saffronStripe : mats.creamStone;
      var strip = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.04, 0.26), m);
      strip.position.z = -0.39 + (sl * 0.26);
      sideAwningL.add(strip);
    }
    group.add(sideAwningL);

    // Support post for left awning
    var lPost = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.92, 8), mats.woodBrown);
    lPost.position.set(-1.25, 0.56, 0.45);
    group.add(lPost);

    // Heaps of Coloured Produce Spheres atop Main Counter (y = 0.62)
    // Mound 1: Bright Mysuru Oranges
    var orangeCoords = [
      { x: -0.45, y: 0.70, z: 0.20 }, { x: -0.28, y: 0.70, z: 0.20 },
      { x: -0.45, y: 0.70, z: 0.04 }, { x: -0.28, y: 0.70, z: 0.04 },
      { x: -0.45, y: 0.70, z: -0.12 }, { x: -0.28, y: 0.70, z: -0.12 },
      { x: -0.36, y: 0.83, z: 0.12 }, { x: -0.36, y: 0.83, z: -0.04 },
      { x: -0.36, y: 0.94, z: 0.04 }
    ];
    orangeCoords.forEach(function (pt) {
      var orange = new THREE.Mesh(new THREE.SphereGeometry(0.088, 8, 8), mats.produceOrange);
      orange.position.set(pt.x, pt.y, pt.z);
      group.add(orange);
    });

    // Mound 2: Golden Marigolds
    var yellowCoords = [
      { x: 0.28, y: 0.70, z: 0.20 }, { x: 0.45, y: 0.70, z: 0.20 },
      { x: 0.28, y: 0.70, z: 0.04 }, { x: 0.45, y: 0.70, z: 0.04 },
      { x: 0.28, y: 0.70, z: -0.12 }, { x: 0.45, y: 0.70, z: -0.12 },
      { x: 0.36, y: 0.83, z: 0.12 }, { x: 0.36, y: 0.83, z: -0.04 },
      { x: 0.36, y: 0.94, z: 0.04 }
    ];
    yellowCoords.forEach(function (pt) {
      var flower = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), mats.produceMarigold);
      flower.position.set(pt.x, pt.y, pt.z);
      group.add(flower);
    });

    // Mound 3: Lime Greens in Center
    var limeCoords = [
      { x: -0.06, y: 0.69, z: 0.22 }, { x: 0.08, y: 0.69, z: 0.22 },
      { x: -0.06, y: 0.69, z: 0.08 }, { x: 0.08, y: 0.69, z: 0.08 },
      { x: 0.01, y: 0.81, z: 0.15 }
    ];
    limeCoords.forEach(function (pt) {
      var lime = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), mats.produceLime);
      lime.position.set(pt.x, pt.y, pt.z);
      group.add(lime);
    });

    // Left Stall Display: Cones of Sacred Crimson Kumkum & Bright Yellow Turmeric
    var k1 = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.38, 12), mats.produceKumkum);
    k1.position.set(-1.0, 0.33, 0.22);
    group.add(k1);

    var k2 = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.38, 12), mats.produceTurmeric);
    k2.position.set(-1.0, 0.33, -0.22);
    group.add(k2);

    // Right Stall Basket overflowing with Marigold Spheres
    var b1 = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.2, 12), mats.woodBrown);
    b1.position.set(1.0, 0.24, 0.14);
    group.add(b1);

    var basketFlowers = [
      { x: 0.92, y: 0.38, z: 0.18 }, { x: 1.08, y: 0.38, z: 0.18 },
      { x: 1.0, y: 0.44, z: 0.1 }
    ];
    basketFlowers.forEach(function (pt) {
      var fs = new THREE.Mesh(new THREE.SphereGeometry(0.095, 8, 8), mats.produceMarigold);
      fs.position.set(pt.x, pt.y, pt.z);
      group.add(fs);
    });

    // Hanging Brass Market Lantern
    var lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.05, 0.18, 8), mats.gold);
    lantern.position.set(0, 1.15, 0.12);
    group.add(lantern);

    group.scale.set(0.88, 0.88, 0.88);
    group.position.y = -0.36;
    return group;
  }

  // --------------------------------------------------------------------------
  // MODEL 5: Karanji Lake
  // A round blue lake with a floating pavilion and a tiny boat
  // --------------------------------------------------------------------------
  function buildKaranjiLakeModel() {
    var mats = getSharedMaterials();
    var group = new THREE.Group();

    // Round Blue Lake Surface (height 0.16 -> bottom at 0, top surface at 0.16)
    var lake = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 0.16, 32), mats.lakeWater);
    lake.position.y = 0.08;
    group.add(lake);

    // Lush Grassy & Pebble Shoreline Rim
    var rim = new THREE.Mesh(new THREE.TorusGeometry(1.78, 0.14, 8, 32), mats.grassGreen);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.09;
    group.add(rim);

    // Floating Lily Pads & Lotus Flowers on Water Surface (y = 0.16)
    var padCoords = [
      { x: -0.95, z: 0.65 },
      { x: 0.95, z: -0.75 },
      { x: -0.75, z: -0.92 },
      { x: 1.08, z: 0.45 }
    ];
    padCoords.forEach(function (pt) {
      var pad = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.025, 10), mats.grassGreen);
      pad.position.set(pt.x, 0.17, pt.z);
      group.add(pad);

      var lotus = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 6), mats.produceKumkum);
      lotus.position.set(pt.x, 0.21, pt.z);
      group.add(lotus);
    });

    // Central Stone Island for Floating Pavilion
    var island = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.7, 0.24, 14), mats.stonePlinth);
    island.position.set(-0.22, 0.18, -0.15);
    group.add(island);

    // Cream Gazebo Foundation Steps
    var pavStep = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.58, 0.08, 12), mats.creamStone);
    pavStep.position.set(-0.22, 0.34, -0.15);
    group.add(pavStep);

    // Open Gazebo Pavilion Pillars
    var numPillars = 6;
    for (var p = 0; p < numPillars; p++) {
      var angle = (p / numPillars) * Math.PI * 2;
      var px = -0.22 + Math.cos(angle) * 0.42;
      var pz = -0.15 + Math.sin(angle) * 0.42;

      var pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.72, 8), mats.maroon);
      pillar.position.set(px, 0.74, pz);
      group.add(pillar);
    }

    // Pavilion Cornice
    var cornice = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.48, 0.09, 12), mats.creamStone);
    cornice.position.set(-0.22, 1.12, -0.15);
    group.add(cornice);

    // Radiant Golden Dome
    var pDome = new THREE.Mesh(new THREE.SphereGeometry(0.46, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), mats.gold);
    pDome.position.set(-0.22, 1.16, -0.15);
    group.add(pDome);

    var pSpire = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.4, 8), mats.brightGold);
    pSpire.position.set(-0.22, 1.72, -0.15);
    group.add(pSpire);

    // Wooden Pier / Jetty extending into the blue water
    var jetty = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.06, 0.72), mats.woodBrown);
    jetty.position.set(0.36, 0.2, 0.35);
    jetty.rotation.y = -0.58;
    group.add(jetty);

    // Tiny Rowing Boat Floating in Lake near Jetty
    var boat = new THREE.Group();
    boat.position.set(0.75, 0.21, 0.78);
    boat.rotation.y = 0.92;

    var hull = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.7), mats.woodBrown);
    hull.position.y = 0;
    boat.add(hull);

    var prow = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.25, 4), mats.woodBrown);
    prow.rotation.x = Math.PI / 2;
    prow.rotation.y = Math.PI / 4;
    prow.position.z = 0.42;
    boat.add(prow);

    var seat = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 0.16), mats.creamStone);
    seat.position.y = 0.07;
    boat.add(seat);

    var oar1 = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.42, 6), mats.maroon);
    oar1.rotation.z = Math.PI / 3;
    oar1.position.set(-0.18, 0.09, 0);
    boat.add(oar1);

    var oar2 = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.42, 6), mats.maroon);
    oar2.rotation.z = -Math.PI / 3;
    oar2.position.set(0.18, 0.09, 0);
    boat.add(oar2);

    group.add(boat);

    group.scale.set(0.92, 0.92, 0.92);
    group.position.y = -0.36;
    return group;
  }

  // --------------------------------------------------------------------------
  // MODEL 6: Mysore Zoo
  // A green gate arch with a low-poly elephant and giraffe
  // --------------------------------------------------------------------------
  function buildMysoreZooModel() {
    var mats = getSharedMaterials();
    var group = new THREE.Group();

    // Lush Grassy Park Mound
    var mound = new THREE.Mesh(new THREE.CylinderGeometry(1.72, 1.8, 0.12, 24), mats.grassGreen);
    mound.position.y = 0.06;
    group.add(mound);

    // 1. Green Zoo Gate Arch (Center-Back)
    var gateZ = -0.35;
    [-0.95, 0.95].forEach(function (x) {
      var pillar = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.38, 0.28), mats.zooGreen);
      pillar.position.set(x, 0.75, gateZ);
      group.add(pillar);

      var band = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.1, 0.32), mats.creamStone);
      band.position.set(x, 1.32, gateZ);
      group.add(band);

      var finial = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), mats.gold);
      finial.position.set(x, 1.56, gateZ);
      group.add(finial);
    });

    // Arch Span Beam
    var archBeam = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.28, 0.26), mats.zooGreen);
    archBeam.position.set(0, 1.48, gateZ);
    group.add(archBeam);

    var archCrest = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.22, 0.3), mats.gold);
    archCrest.position.set(0, 1.66, gateZ);
    group.add(archCrest);

    // 2. Low-Poly Elephant (Front-Left)
    var elephant = new THREE.Group();
    elephant.position.set(-0.6, 0.12, 0.35);
    elephant.rotation.y = 0.35;

    // Torso
    var eBody = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.56, 0.48), mats.elephantGrey);
    eBody.position.set(0, 0.54, 0);
    elephant.add(eBody);

    // 4 Legs
    [
      { x: -0.24, z: 0.15 }, { x: 0.24, z: 0.15 },
      { x: -0.24, z: -0.15 }, { x: 0.24, z: -0.15 }
    ].forEach(function (pt) {
      var leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.38, 8), mats.elephantGrey);
      leg.position.set(pt.x, 0.19, pt.z);
      elephant.add(leg);
    });

    // Head & Ears
    var eHead = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.42), mats.elephantGrey);
    eHead.position.set(0.42, 0.66, 0);
    elephant.add(eHead);

    [-0.24, 0.24].forEach(function (z) {
      var ear = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.36, 0.32), mats.elephantGrey);
      ear.position.set(0.32, 0.68, z);
      ear.rotation.y = z > 0 ? -0.35 : 0.35;
      elephant.add(ear);
    });

    // Trunk & Twin Ivory Tusks
    var trunk1 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.055, 0.45, 8), mats.elephantGrey);
    trunk1.rotation.z = -Math.PI / 4;
    trunk1.position.set(0.7, 0.5, 0);
    elephant.add(trunk1);

    var trunkTip = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.04, 0.22, 8), mats.elephantGrey);
    trunkTip.rotation.z = Math.PI / 4;
    trunkTip.position.set(0.84, 0.45, 0);
    elephant.add(trunkTip);

    [-0.1, 0.1].forEach(function (z) {
      var tusk = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.24, 6), mats.creamStone);
      tusk.rotation.z = -Math.PI / 2.6;
      tusk.position.set(0.66, 0.48, z);
      elephant.add(tusk);
    });

    group.add(elephant);

    // 3. Low-Poly Giraffe (Front-Right)
    var giraffe = new THREE.Group();
    giraffe.position.set(0.65, 0.12, 0.28);
    giraffe.rotation.y = -0.45;

    // Body
    var gBody = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.34, 0.3), mats.giraffeGold);
    gBody.position.set(0, 0.68, 0);
    giraffe.add(gBody);

    // 4 Tall Legs
    [
      { x: -0.18, z: 0.1 }, { x: 0.18, z: 0.1 },
      { x: -0.18, z: -0.1 }, { x: 0.18, z: -0.1 }
    ].forEach(function (pt) {
      var leg = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.038, 0.58, 6), mats.giraffeGold);
      leg.position.set(pt.x, 0.29, pt.z);
      giraffe.add(leg);
    });

    // Long Slender Angled Neck
    var gNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.105, 0.92, 8), mats.giraffeGold);
    gNeck.rotation.z = -0.15;
    gNeck.position.set(0.24, 1.24, 0);
    giraffe.add(gNeck);

    // Giraffe Head & Muzzle
    var gHead = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.15, 0.15), mats.giraffeGold);
    gHead.position.set(0.36, 1.72, 0);
    giraffe.add(gHead);

    // Ossicones (Horns)
    [-0.045, 0.045].forEach(function (z) {
      var horn = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 0.12, 6), mats.giraffeSpot);
      horn.position.set(0.3, 1.84, z);
      giraffe.add(horn);
    });

    // Brown Spots on Neck & Body
    [
      { x: -0.08, y: 0.72, z: 0.15 },
      { x: 0.08, y: 0.65, z: -0.15 },
      { x: 0.21, y: 1.08, z: 0.08 },
      { x: 0.26, y: 1.38, z: -0.07 }
    ].forEach(function (sp) {
      var spot = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.04), mats.giraffeSpot);
      spot.position.set(sp.x, sp.y, sp.z);
      giraffe.add(spot);
    });

    group.add(giraffe);

    group.scale.set(0.86, 0.86, 0.86);
    group.position.y = -0.36;
    return group;
  }

  // --------------------------------------------------------------------------
  // MODEL 7: Railway Museum
  // A vintage steam locomotive on a short track
  // --------------------------------------------------------------------------
  function buildRailwayMuseumModel() {
    var mats = getSharedMaterials();
    var group = new THREE.Group();

    // 1. Short Track Bed & Ballast
    var ballast = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.1, 0.96), mats.stoneDark);
    ballast.position.y = 0.05;
    group.add(ballast);

    // Wooden Railway Sleepers / Cross-ties
    for (var t = -1.2; t <= 1.25; t += 0.3) {
      var tie = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.05, 0.84), mats.woodBrown);
      tie.position.set(t, 0.12, 0);
      group.add(tie);
    }

    // Parallel Metallic Steel Rails
    [-0.25, 0.25].forEach(function (z) {
      var rail = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.055, 0.055), mats.steelSilver);
      rail.position.set(0, 0.17, z);
      group.add(rail);
    });

    // 2. Vintage Steam Locomotive (Facing Left -X)
    var loco = new THREE.Group();
    loco.position.y = 0.2;

    // Undercarriage Frame
    var chassis = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.12, 0.56), mats.ironDark);
    chassis.position.set(0, 0.18, 0);
    loco.add(chassis);

    // 6 Wheels (Drive wheels + Front bogie)
    [-0.78, -0.32, 0.2, 0.72].forEach(function (x, idx) {
      var radius = (idx >= 2) ? 0.22 : 0.15;
      [-0.28, 0.28].forEach(function (z) {
        var wheel = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 0.06, 14), mats.maroon);
        wheel.rotation.x = Math.PI / 2;
        wheel.position.set(x, radius, z);
        loco.add(wheel);

        var hub = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.08, 8), mats.gold);
        hub.rotation.x = Math.PI / 2;
        hub.position.set(x, radius, z);
        loco.add(hub);
      });
    });

    // Cylindrical Royal Maroon Boiler
    var boiler = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 1.15, 16), mats.maroon);
    boiler.rotation.z = Math.PI / 2;
    boiler.position.set(-0.22, 0.62, 0);
    loco.add(boiler);

    // Brass Boiler Bands
    [-0.55, -0.15, 0.25].forEach(function (x) {
      var ring = new THREE.Mesh(new THREE.TorusGeometry(0.355, 0.025, 6, 18), mats.gold);
      ring.rotation.y = Math.PI / 2;
      ring.position.set(x, 0.62, 0);
      loco.add(ring);
    });

    // Charcoal Smokebox Front & Headlight
    var smokebox = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.34, 16), mats.ironDark);
    smokebox.rotation.z = Math.PI / 2;
    smokebox.position.set(-0.88, 0.62, 0);
    loco.add(smokebox);

    var headlight = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.14, 10), mats.brightGold);
    headlight.rotation.z = Math.PI / 2;
    headlight.position.set(-1.08, 0.72, 0);
    loco.add(headlight);

    // Front Cowcatcher
    var cowcatcher = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.35, 4), mats.maroon);
    cowcatcher.rotation.z = Math.PI / 2;
    cowcatcher.rotation.x = Math.PI / 4;
    cowcatcher.position.set(-1.16, 0.16, 0);
    loco.add(cowcatcher);

    // Steam Dome & Flared Chimney Smokestack
    var steamDome = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), mats.gold);
    steamDome.position.set(-0.22, 0.96, 0);
    loco.add(steamDome);

    var chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.08, 0.48, 12), mats.ironDark);
    chimney.position.set(-0.86, 1.15, 0);
    loco.add(chimney);

    var chimneyRim = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.03, 6, 12), mats.gold);
    chimneyRim.rotation.x = Math.PI / 2;
    chimneyRim.position.set(-0.86, 1.38, 0);
    loco.add(chimneyRim);

    // Ascending Fluffy White Steam Puffs
    var puffs = [];
    [
      { x: -0.82, y: 1.56, r: 0.12 },
      { x: -0.68, y: 1.76, r: 0.16 },
      { x: -0.48, y: 1.92, r: 0.2 }
    ].forEach(function (pf, idx) {
      var puff = new THREE.Mesh(new THREE.SphereGeometry(pf.r, 8, 8), mats.steamWhite);
      puff.position.set(pf.x, pf.y, 0);
      loco.add(puff);
      puffs.push({ mesh: puff, baseX: pf.x, baseY: pf.y, idx: idx });
    });

    // Engineer's Cab at Rear
    var cab = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.94, 0.72), mats.darkMaroon);
    cab.position.set(0.68, 0.72, 0);
    loco.add(cab);

    // Cab Window Insets
    [-0.365, 0.365].forEach(function (z) {
      var win = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.34, 0.03), mats.creamStone);
      win.position.set(0.68, 0.85, z);
      loco.add(win);
    });

    // Cab Canopy Roof
    var cabRoof = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.09, 0.84), mats.gold);
    cabRoof.position.set(0.68, 1.22, 0);
    loco.add(cabRoof);

    group.add(loco);

    // Animate gently drifting steam puffs
    group.userData.updateAnimation = function (time) {
      puffs.forEach(function (p) {
        p.mesh.position.y = p.baseY + Math.sin(time * 3.0 + p.idx * 1.1) * 0.06;
        p.mesh.position.x = p.baseX + Math.cos(time * 2.2 + p.idx) * 0.03;
      });
    };

    group.scale.set(0.86, 0.86, 0.86);
    group.position.y = -0.36;
    return group;
  }

  // --------------------------------------------------------------------------
  // MODEL 8: Lalitha Mahal Palace
  // A white palace with a big central dome and symmetrical wings
  // --------------------------------------------------------------------------
  function buildLalithaMahalPalaceModel() {
    var mats = getSharedMaterials();
    var group = new THREE.Group();

    // Wide Stepped White Terrace Foundation
    var foundation = new THREE.Mesh(new THREE.BoxGeometry(3.25, 0.14, 1.4), mats.creamStone);
    foundation.position.y = 0.07;
    group.add(foundation);

    // Grand Ceremonial Front Steps
    var steps = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.14, 0.55), mats.pureWhite);
    steps.position.set(0, 0.07, 0.85);
    group.add(steps);

    // Main Symmetrical White Palace Wings
    var wings = new THREE.Mesh(new THREE.BoxGeometry(3.05, 0.72, 1.05), mats.pureWhite);
    wings.position.y = 0.5;
    group.add(wings);

    // Soft Gold Cornice Belt
    var belt = new THREE.Mesh(new THREE.BoxGeometry(3.12, 0.07, 1.12), mats.gold);
    belt.position.y = 0.86;
    group.add(belt);

    // Symmetrical Window Bays along Front Facade
    [-1.15, -0.82, -0.48, 0.48, 0.82, 1.15].forEach(function (x) {
      var bay = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.44, 0.06), mats.stoneDark);
      bay.position.set(x, 0.48, 0.53);
      group.add(bay);
    });

    // Projecting Symmetrical Left & Right Corner Pavilions
    [-1.32, 1.32].forEach(function (x) {
      var pavilion = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.82, 1.22), mats.pureWhite);
      pavilion.position.set(x, 0.54, 0);
      group.add(pavilion);

      var cornerDome = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.6), mats.pureWhite);
      cornerDome.position.set(x, 1.0, 0);
      group.add(cornerDome);

      var cornerFinial = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.22, 6), mats.gold);
      cornerFinial.position.set(x, 1.28, 0);
      group.add(cornerFinial);
    });

    // Central White Portico Porch
    [-0.36, -0.12, 0.12, 0.36].forEach(function (x) {
      var col = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.054, 0.7, 10), mats.pureWhite);
      col.position.set(x, 0.48, 0.82);
      group.add(col);
    });

    var porticoRoof = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.12, 0.58), mats.pureWhite);
    porticoRoof.position.set(0, 0.86, 0.72);
    group.add(porticoRoof);

    // Elevated Central Block
    var centerBlock = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.44, 1.12), mats.pureWhite);
    centerBlock.position.set(0, 1.08, 0);
    group.add(centerBlock);

    // Tall Cylindrical Drum supporting Big Central Dome
    var drum = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.52, 0.4, 16), mats.pureWhite);
    drum.position.set(0, 1.48, 0);
    group.add(drum);

    var drumRing = new THREE.Mesh(new THREE.TorusGeometry(0.51, 0.035, 6, 20), mats.gold);
    drumRing.rotation.x = Math.PI / 2;
    drumRing.position.set(0, 1.66, 0);
    group.add(drumRing);

    // Big Pure White Central Dome
    var bigDome = new THREE.Mesh(new THREE.SphereGeometry(0.54, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), mats.pureWhite);
    bigDome.position.set(0, 1.66, 0);
    group.add(bigDome);

    // Golden Lantern Turret & Spire
    var lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.18, 8), mats.gold);
    lantern.position.set(0, 2.25, 0);
    group.add(lantern);

    var spire = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.36, 8), mats.brightGold);
    spire.position.set(0, 2.48, 0);
    group.add(spire);

    group.scale.set(0.84, 0.84, 0.84);
    group.position.y = -0.36;
    return group;
  }

  // --------------------------------------------------------------------------
  // MODEL 9: Chamundi Hills
  // A green hill with a winding stair path, Nandi bull halfway up,
  // and a golden-topped gopuram temple at the top
  // --------------------------------------------------------------------------
  function buildChamundiHillsModel() {
    var mats = getSharedMaterials();
    var group = new THREE.Group();

    // 1. Multi-Tiered Lush Green Hill
    var hillBase = new THREE.Mesh(new THREE.CylinderGeometry(1.48, 1.88, 0.72, 18), mats.hillGreen);
    hillBase.position.y = 0.36;
    group.add(hillBase);

    var hillMid = new THREE.Mesh(new THREE.CylinderGeometry(1.04, 1.46, 0.56, 16), mats.grassGreen);
    hillMid.position.y = 0.98;
    group.add(hillMid);

    var hillTop = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 1.0, 0.44, 14), mats.hillGreen);
    hillTop.position.y = 1.46;
    group.add(hillTop);

    // 2. Winding Stone Stair Path Spiralling up the Hillside
    var stairSteps = [
      { x: 0.42, y: 0.08, z: 1.65, ry: 0.1 },
      { x: 0.25, y: 0.22, z: 1.56, ry: 0.25 },
      { x: 0.05, y: 0.36, z: 1.48, ry: 0.35 },
      { x: -0.15, y: 0.5, z: 1.4, ry: 0.25 },
      { x: -0.25, y: 0.64, z: 1.32, ry: 0.1 },
      { x: -0.1, y: 0.78, z: 1.24, ry: -0.2 },
      { x: 0.15, y: 0.94, z: 1.15, ry: -0.35 },
      { x: 0.32, y: 1.1, z: 1.02, ry: -0.25 },
      { x: 0.28, y: 1.25, z: 0.88, ry: 0.1 },
      { x: 0.12, y: 1.4, z: 0.78, ry: 0.25 },
      { x: 0.0, y: 1.56, z: 0.68, ry: 0.0 }
    ];
    stairSteps.forEach(function (st) {
      var step = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 0.22), mats.creamStone);
      step.position.set(st.x, st.y, st.z);
      step.rotation.y = st.ry;
      group.add(step);
    });

    // 3. Monolithic Granite Nandi Bull Halfway Up
    var nandiGroup = new THREE.Group();
    nandiGroup.position.set(-0.62, 0.85, 0.96);
    nandiGroup.rotation.y = 0.45;
    nandiGroup.scale.set(1.28, 1.28, 1.28);

    var pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.38, 0.14, 12), mats.stonePlinth);
    pedestal.position.y = 0.0;
    nandiGroup.add(pedestal);

    var nTorso = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.2), mats.nandiGranite);
    nTorso.position.set(0, 0.18, 0);
    nandiGroup.add(nTorso);

    var nHump = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 6), mats.nandiGranite);
    nHump.position.set(0.08, 0.3, 0);
    nandiGroup.add(nHump);

    var nHead = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.15, 0.14), mats.nandiGranite);
    nHead.position.set(0.2, 0.28, 0);
    nandiGroup.add(nHead);

    // Horns & Golden Bell Garland
    [-0.05, 0.05].forEach(function (z) {
      var horn = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.12, 6), mats.nandiGranite);
      horn.rotation.z = -0.35;
      horn.position.set(0.22, 0.39, z);
      nandiGroup.add(horn);
    });

    var garland = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.025, 6, 12), mats.gold);
    garland.rotation.y = Math.PI / 2;
    garland.position.set(0.12, 0.22, 0);
    nandiGroup.add(garland);

    group.add(nandiGroup);

    // 4. Golden-Topped Dravidian Gopuram Temple at the Top (Summit y = 1.68)
    var templeGroup = new THREE.Group();
    templeGroup.position.set(0, 1.68, 0);

    // Temple Mandapam Hall
    var hall = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.28, 0.72), mats.creamStone);
    hall.position.y = 0.14;
    templeGroup.add(hall);

    // 4-Tiered Sculpted Gopuram Pyramid
    var tiers = [
      { w: 0.64, h: 0.2, d: 0.44, y: 0.38, mat: mats.maroon },
      { w: 0.54, h: 0.18, d: 0.38, y: 0.56, mat: mats.creamStone },
      { w: 0.44, h: 0.16, d: 0.32, y: 0.72, mat: mats.maroon },
      { w: 0.34, h: 0.14, d: 0.26, y: 0.86, mat: mats.gold }
    ];
    tiers.forEach(function (tr) {
      var tierMesh = new THREE.Mesh(new THREE.BoxGeometry(tr.w, tr.h, tr.d), tr.mat);
      tierMesh.position.y = tr.y;
      templeGroup.add(tierMesh);
    });

    // Golden Barrel Vault Crest (Shikhara)
    var shikhara = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.36, 8), mats.brightGold);
    shikhara.rotation.z = Math.PI / 2;
    shikhara.position.y = 1.0;
    templeGroup.add(shikhara);

    // 5 Golden Kalasa Finials across the Peak
    [-0.12, -0.06, 0, 0.06, 0.12].forEach(function (x) {
      var kalasa = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.12, 6), mats.brightGold);
      kalasa.position.set(x, 1.14, 0);
      templeGroup.add(kalasa);
    });

    group.add(templeGroup);

    group.scale.set(0.76, 0.76, 0.76);
    group.position.y = -0.36;
    return group;
  }

  // --------------------------------------------------------------------------
  // MODEL 10: Brindavan Gardens
  // Terraced garden levels with a central fountain with animated water
  // particles and a small dam wall behind
  // --------------------------------------------------------------------------
  function buildBrindavanGardensModel() {
    var mats = getSharedMaterials();
    var group = new THREE.Group();

    // 1. Small KRS Dam Wall Behind (z = -1.05)
    var damWall = new THREE.Mesh(new THREE.BoxGeometry(2.85, 1.05, 0.36), mats.gothicGrey);
    damWall.position.set(0, 0.52, -1.08);
    group.add(damWall);

    // Dam Roadway Crest & Gold Rail
    var damTop = new THREE.Mesh(new THREE.BoxGeometry(2.94, 0.12, 0.44), mats.creamStone);
    damTop.position.set(0, 1.08, -1.08);
    group.add(damTop);

    var damRail = new THREE.Mesh(new THREE.BoxGeometry(2.94, 0.06, 0.06), mats.maroon);
    damRail.position.set(0, 1.17, -0.9);
    group.add(damRail);

    // Dam Arched Spillway Sluice Bays along front face
    [-0.9, -0.45, 0, 0.45, 0.9].forEach(function (x) {
      var bay = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.56, 0.08), mats.stoneDark);
      bay.position.set(x, 0.38, -0.9);
      group.add(bay);
    });

    // Small Blue Reservoir Strip Behind Dam Wall
    var reservoir = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.65, 0.25), mats.lakeWater);
    reservoir.position.set(0, 0.32, -1.38);
    group.add(reservoir);

    // 2. Stepped Terraced Garden Levels
    // Upper Terrace
    var upperGarden = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.36, 0.78), mats.grassGreen);
    upperGarden.position.set(0, 0.18, -0.52);
    group.add(upperGarden);

    var upperWall = new THREE.Mesh(new THREE.BoxGeometry(2.74, 0.08, 0.06), mats.creamStone);
    upperWall.position.set(0, 0.34, -0.13);
    group.add(upperWall);

    // Middle & Lower Garden Terrace Lawn
    var mainLawn = new THREE.Mesh(new THREE.CylinderGeometry(1.68, 1.74, 0.16, 28), mats.grassGreen);
    mainLawn.position.set(0, 0.08, 0.12);
    group.add(mainLawn);

    // Colorful Geometric Flowerbeds on Left and Right Terraces
    [-1.05, 1.05].forEach(function (x) {
      var bed1 = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.08, 0.45), mats.produceKumkum);
      bed1.position.set(x, 0.4, -0.52);
      group.add(bed1);

      var bed2 = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 0.65), mats.produceMarigold);
      bed2.position.set(x, 0.18, 0.42);
      group.add(bed2);

      var bed3 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.32), mats.rosePink);
      bed3.position.set(x * 0.65, 0.18, 0.85);
      group.add(bed3);
    });

    // Illuminated Golden Garden Lamps
    [-0.75, 0.75].forEach(function (x) {
      var post = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.35, 6), mats.maroon);
      post.position.set(x, 0.34, 0.3);
      group.add(post);

      var globe = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 6), mats.brightGold);
      globe.position.set(x, 0.54, 0.3);
      group.add(globe);
    });

    // 3. Central Musical Fountain
    var fountainX = 0;
    var fountainZ = 0.42;

    var poolRim = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.66, 0.18, 24), mats.creamStone);
    poolRim.position.set(fountainX, 0.22, fountainZ);
    group.add(poolRim);

    var poolWater = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.19, 24), mats.lakeWater);
    poolWater.position.set(fountainX, 0.23, fountainZ);
    group.add(poolWater);

    var innerTier = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.34, 14), mats.creamStone);
    innerTier.position.set(fountainX, 0.4, fountainZ);
    group.add(innerTier);

    var nozzleRing = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.035, 6, 16), mats.gold);
    nozzleRing.rotation.x = Math.PI / 2;
    nozzleRing.position.set(fountainX, 0.58, fountainZ);
    group.add(nozzleRing);

    // 4. Animated Fountain Water Particles
    var waterParticles = [];
    var numParticles = 20;
    var dropletGeo = new THREE.SphereGeometry(0.048, 6, 6);

    for (var i = 0; i < numParticles; i++) {
      var droplet = new THREE.Mesh(dropletGeo, mats.waterFoam);
      group.add(droplet);
      waterParticles.push({
        mesh: droplet,
        angle: (i / numParticles) * Math.PI * 2 + (i % 3) * 0.4,
        phase: (i / numParticles),
        maxH: 0.48 + (i % 4) * 0.1,
        radius: 0.42 + (i % 2) * 0.08
      });
    }

    // Smooth parabolic particle animation updated per visible frame
    group.userData.updateAnimation = function (time) {
      waterParticles.forEach(function (p) {
        var t = (time * 1.15 + p.phase) % 1;
        var parabola = 4 * p.maxH * t * (1 - t); // peaks smoothly at t = 0.5
        var r = p.radius * t;

        p.mesh.position.x = fountainX + Math.cos(p.angle) * r;
        p.mesh.position.z = fountainZ + Math.sin(p.angle) * r;
        p.mesh.position.y = 0.58 + parabola;

        var s = Math.max(0.25, Math.sin(t * Math.PI));
        p.mesh.scale.set(s, s, s);
      });
    };

    group.scale.set(0.86, 0.86, 0.86);
    group.position.y = -0.36;
    return group;
  }

  // Factory selector
  function getModelForPlaceId(placeId) {
    switch (placeId) {
      case 'mysore-palace':
        return buildMysorePalaceModel();
      case 'jaganmohan-palace':
        return buildJaganmohanPalaceModel();
      case 'st-philomenas-church':
        return buildStPhilomenasChurchModel();
      case 'devaraja-market':
        return buildDevarajaMarketModel();
      case 'karanji-lake':
        return buildKaranjiLakeModel();
      case 'mysore-zoo':
        return buildMysoreZooModel();
      case 'railway-museum':
        return buildRailwayMuseumModel();
      case 'lalitha-mahal-palace':
        return buildLalithaMahalPalaceModel();
      case 'chamundi-hills':
        return buildChamundiHillsModel();
      case 'brindavan-gardens':
        return buildBrindavanGardensModel();
      default:
        return buildMysorePalaceModel();
    }
  }

  // --------------------------------------------------------------------------
  // Main Engine Initialization
  // --------------------------------------------------------------------------
  function initTrailModels() {
    if (typeof THREE === 'undefined') {
      if (initRetries < 15 && !window.__threeLoadFailed) {
        initRetries++;
        setTimeout(initTrailModels, 100);
      } else {
        activateNonWebGLFallback();
      }
      return;
    }

    var stages = document.querySelectorAll('.place-model-stage');
    if (!stages || !stages.length) return;

    if (!isWebGLAvailable()) {
      activateNonWebGLFallback();
      return;
    }

    var RENDER_WIDTH = 400;
    var RENDER_HEIGHT = 320;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);

    if (!sharedRenderer) {
      try {
        sharedRenderer = new THREE.WebGLRenderer({
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance'
        });
        sharedRenderer.setPixelRatio(dpr);
        sharedRenderer.setSize(RENDER_WIDTH, RENDER_HEIGHT, false);
        sharedRenderer.toneMapping = THREE.ACESFilmicToneMapping;
        sharedRenderer.toneMappingExposure = 1.05;
      } catch (e) {
        sharedRenderer = null;
        activateNonWebGLFallback();
        return;
      }
    }

    clock = new THREE.Clock();

    if (!observer) {
      observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          var pId = entry.target.getAttribute('data-place-id');
          if (stopsMap[pId]) {
            stopsMap[pId].isVisible = entry.isIntersecting;
          }
        });
      }, {
        threshold: 0.05,
        rootMargin: '120px 0px 120px 0px'
      });
    }

    stages.forEach(function (stage, index) {
      var placeId = stage.getAttribute('data-place-id');
      if (placeId === 'mysore-palace') return;
      if (stopsMap[placeId] && document.body.contains(stopsMap[placeId].canvas)) return;

      var canvas = stage.querySelector('.model-canvas');
      var shimmer = stage.querySelector('.model-shimmer');
      if (!canvas) return;

      var ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Small THREE.Scene per stop
      var scene = new THREE.Scene();

      // Framed camera with comfortable margins around plinth and tallest spires
      var camera = new THREE.PerspectiveCamera(36, RENDER_WIDTH / RENDER_HEIGHT, 0.1, 100);
      camera.position.set(0, 2.35, 7.6);
      camera.lookAt(0, 0.55, 0);

      // Warm lighting setup
      var ambLight = new THREE.AmbientLight(0xFFF3D8, 0.58);
      scene.add(ambLight);

      var dirLight = new THREE.DirectionalLight(0xFFE8B5, 1.08);
      dirLight.position.set(4.5, 7.5, 5.5);
      scene.add(dirLight);

      var fillLight = new THREE.DirectionalLight(0xB2D7E5, 0.35);
      fillLight.position.set(-4.5, 3.0, -3.5);
      scene.add(fillLight);

      // Model + plinth holder
      var modelHolder = new THREE.Group();
      var plinth = createPlinthWithShadow();
      var model = getModelForPlaceId(placeId);

      // Give each model a slight front-facing 3/4 isometric angle
      modelHolder.rotation.y = 0.25;

      modelHolder.add(plinth);
      modelHolder.add(model);
      scene.add(modelHolder);

      var stopData = {
        placeId: placeId,
        index: index,
        stageEl: stage,
        canvas: canvas,
        ctx: ctx,
        shimmerEl: shimmer,
        scene: scene,
        camera: camera,
        model: model,
        modelHolder: modelHolder,
        isVisible: false,
        isLoaded: false,
        targetTiltX: 0,
        targetTiltZ: 0
      };

      // Initialize custom particle/secondary animations at t=0
      if (model.userData && typeof model.userData.updateAnimation === 'function') {
        model.userData.updateAnimation(0);
      }

      // Hover tilt interaction
      stage.addEventListener('mousemove', function (e) {
        var rect = stage.getBoundingClientRect();
        var nx = (e.clientX - rect.left) / rect.width - 0.5;
        var ny = (e.clientY - rect.top) / rect.height - 0.5;
        stopData.targetTiltZ = -nx * 0.35;
        stopData.targetTiltX = ny * 0.25;
      });

      stage.addEventListener('mouseleave', function () {
        stopData.targetTiltX = 0;
        stopData.targetTiltZ = 0;
      });

      // Synchronous check for immediately visible stages
      var stageRect = stage.getBoundingClientRect();
      var winHeight = window.innerHeight || document.documentElement.clientHeight;
      if (stageRect.top < winHeight + 150 && stageRect.bottom > -150) {
        stopData.isVisible = true;
        sharedRenderer.render(stopData.scene, stopData.camera);
        stopData.ctx.clearRect(0, 0, stopData.canvas.width, stopData.canvas.height);
        stopData.ctx.drawImage(sharedRenderer.domElement, 0, 0, stopData.canvas.width, stopData.canvas.height);
        stopData.isLoaded = true;
        if (stopData.shimmerEl) {
          stopData.shimmerEl.classList.add('loaded');
          stopData.shimmerEl.style.display = 'none';
        }
      }

      stopsMap[placeId] = stopData;
      observer.observe(stage);
    });

    if (!isInitialized) {
      isInitialized = true;
      animate();
    }
  }

  // Shared renderer size tracker
  var currentRenderW = 400;
  var currentRenderH = 320;

  function ensureRendererSize(w, h) {
    if (!sharedRenderer) return;
    if (currentRenderW !== w || currentRenderH !== h) {
      sharedRenderer.setSize(w, h, false);
      currentRenderW = w;
      currentRenderH = h;
    }
  }

  // Dedicated Large Modal Model Showcase State
  var modalState = {
    active: false,
    placeId: null,
    stageEl: null,
    canvas: null,
    ctx: null,
    shimmerEl: null,
    scene: null,
    camera: null,
    model: null,
    modelHolder: null,
    targetTiltX: 0,
    targetTiltZ: 0
  };

  function startModalModel(placeId) {
    var stage = document.getElementById('modal-model-stage');
    var canvas = document.getElementById('modal-model-canvas');
    var shimmer = document.getElementById('modal-model-shimmer');
    var fallback = document.getElementById('modal-model-fallback');
    if (!stage || !canvas) return;

    if (typeof THREE === 'undefined' || !isWebGLAvailable()) {
      canvas.style.display = 'none';
      if (shimmer) shimmer.style.display = 'none';
      if (fallback) {
        fallback.style.display = 'flex';
        var emojiEl = fallback.querySelector('.fallback-emoji');
        if (emojiEl) emojiEl.textContent = FALLBACK_EMOJIS[placeId] || '🏛️';
        var nameEl = fallback.querySelector('.fallback-name');
        if (nameEl) {
          var placesList = (typeof window !== 'undefined' && Array.isArray(window.places)) ? window.places : [];
          var found = placesList.find(function (p) { return p.id === placeId; });
          nameEl.textContent = found ? found.name : 'Heritage Landmark';
        }
      }
      return;
    }

    canvas.style.display = 'block';
    if (fallback) fallback.style.display = 'none';

    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (!sharedRenderer) {
      try {
        sharedRenderer = new THREE.WebGLRenderer({
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance'
        });
        sharedRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        sharedRenderer.toneMapping = THREE.ACESFilmicToneMapping;
        sharedRenderer.toneMappingExposure = 1.05;
      } catch (e) {
        canvas.style.display = 'none';
        if (shimmer) shimmer.style.display = 'none';
        if (fallback) fallback.style.display = 'flex';
        return;
      }
    }

    if (!clock) clock = new THREE.Clock();

    var MODAL_W = 600;
    var MODAL_H = 380;
    ensureRendererSize(MODAL_W, MODAL_H);

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(34, MODAL_W / MODAL_H, 0.1, 100);
    camera.position.set(0, 2.25, 6.75);
    camera.lookAt(0, 0.55, 0);

    var ambLight = new THREE.AmbientLight(0xFFF3D8, 0.58);
    scene.add(ambLight);

    var dirLight = new THREE.DirectionalLight(0xFFE8B5, 1.08);
    dirLight.position.set(4.5, 7.5, 5.5);
    scene.add(dirLight);

    var fillLight = new THREE.DirectionalLight(0xB2D7E5, 0.35);
    fillLight.position.set(-4.5, 3.0, -3.5);
    scene.add(fillLight);

    var modelHolder = new THREE.Group();
    var plinth = createPlinthWithShadow();
    var model = getModelForPlaceId(placeId);

    modelHolder.rotation.y = 0.28;
    modelHolder.add(plinth);
    modelHolder.add(model);
    scene.add(modelHolder);

    if (model.userData && typeof model.userData.updateAnimation === 'function') {
      model.userData.updateAnimation(0);
    }

    modalState.active = true;
    modalState.placeId = placeId;
    modalState.stageEl = stage;
    modalState.canvas = canvas;
    modalState.ctx = ctx;
    modalState.shimmerEl = shimmer;
    modalState.scene = scene;
    modalState.camera = camera;
    modalState.model = model;
    modalState.modelHolder = modelHolder;
    modalState.targetTiltX = 0;
    modalState.targetTiltZ = 0;

    // Hover mouse tilt inside modal stage (disabled under reduced motion)
    stage.onmousemove = function (e) {
      if (prefersReducedMotion()) return;
      var rect = stage.getBoundingClientRect();
      var nx = (e.clientX - rect.left) / rect.width - 0.5;
      var ny = (e.clientY - rect.top) / rect.height - 0.5;
      modalState.targetTiltZ = -nx * 0.35;
      modalState.targetTiltX = ny * 0.25;
    };

    stage.onmouseleave = function () {
      modalState.targetTiltX = 0;
      modalState.targetTiltZ = 0;
    };

    // Immediate first frame draw
    sharedRenderer.render(scene, camera);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(sharedRenderer.domElement, 0, 0, canvas.width, canvas.height);

    if (shimmer) {
      shimmer.classList.add('loaded');
      shimmer.style.display = 'none';
    }

    if (!isInitialized) {
      isInitialized = true;
      animate();
    }
  }

  function stopModalModel() {
    modalState.active = false;
    modalState.scene = null;
    modalState.camera = null;
    modalState.model = null;
    modalState.modelHolder = null;
  }

  function animate() {
    animationFrameId = requestAnimationFrame(animate);

    if (!sharedRenderer || !clock) return;

    var time = clock.getElapsedTime();
    var reduced = prefersReducedMotion();

    // If modal showcase is open, prioritize smooth 60fps large model rendering
    if (modalState.active && modalState.scene && modalState.camera && modalState.ctx) {
      ensureRendererSize(600, 380);
      if (!reduced) {
        modalState.modelHolder.rotation.y += 0.011;
        modalState.modelHolder.position.y = Math.sin(time * 2.0) * 0.06;
        modalState.modelHolder.rotation.x = THREE.MathUtils.lerp(modalState.modelHolder.rotation.x, modalState.targetTiltX, 0.08);
        modalState.modelHolder.rotation.z = THREE.MathUtils.lerp(modalState.modelHolder.rotation.z, modalState.targetTiltZ, 0.08);

        if (modalState.model && modalState.model.userData && typeof modalState.model.userData.updateAnimation === 'function') {
          modalState.model.userData.updateAnimation(time);
        }
      }

      sharedRenderer.render(modalState.scene, modalState.camera);
      modalState.ctx.clearRect(0, 0, modalState.canvas.width, modalState.canvas.height);
      modalState.ctx.drawImage(sharedRenderer.domElement, 0, 0, modalState.canvas.width, modalState.canvas.height);
      return;
    }

    ensureRendererSize(400, 320);

    Object.keys(stopsMap).forEach(function (placeId) {
      var stop = stopsMap[placeId];
      if (!stop) return;

      // Render ONLY stops currently visible in viewport
      if (stop.isVisible) {
        // Under reduced motion, draw once cleanly without spinning/bobbing
        if (reduced && stop.isLoaded) return;

        if (!reduced) {
          stop.modelHolder.rotation.y += 0.01;
          stop.modelHolder.position.y = Math.sin(time * 2.2 + stop.index * 0.75) * 0.065;
          stop.modelHolder.rotation.x = THREE.MathUtils.lerp(stop.modelHolder.rotation.x, stop.targetTiltX, 0.08);
          stop.modelHolder.rotation.z = THREE.MathUtils.lerp(stop.modelHolder.rotation.z, stop.targetTiltZ, 0.08);

          if (stop.model && stop.model.userData && typeof stop.model.userData.updateAnimation === 'function') {
            stop.model.userData.updateAnimation(time);
          }
        }

        // Shared renderer draw -> 2D canvas drawImage
        sharedRenderer.render(stop.scene, stop.camera);
        stop.ctx.clearRect(0, 0, stop.canvas.width, stop.canvas.height);
        stop.ctx.drawImage(sharedRenderer.domElement, 0, 0, stop.canvas.width, stop.canvas.height);

        // Dismiss shimmer
        if (!stop.isLoaded) {
          stop.isLoaded = true;
          if (stop.shimmerEl) {
            stop.shimmerEl.classList.add('loaded');
            stop.shimmerEl.style.display = 'none';
          }
        }
      }
    });
  }

  window.initTrailModels = initTrailModels;
  window.startModalModel = startModalModel;
  window.stopModalModel = stopModalModel;
  window.isWebGLAvailable = isWebGLAvailable;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      setTimeout(initTrailModels, 80);
    });
  } else {
    setTimeout(initTrailModels, 80);
  }

})();
