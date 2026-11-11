// Mysuru's Heritage Trail - 3D Interactive World Engine
// Built with Three.js (Classic Script, zero build tools, zero external assets)

(function () {
  'use strict';

  // Global references
  let scene, camera, renderer;
  let roadCurve, roadMesh;
  let avatarGroup, leftLeg, rightLeg, leftArm, rightArm;
  let beacons = [];
  const stopSlots = [];
  const stopFractions = [0.08, 0.17, 0.26, 0.35, 0.44, 0.53, 0.62, 0.71, 0.80, 0.89];

  // Motion and Progress State
  let currentProgress = 0.01;
  let targetProgress = 0.01;
  let walkCycle = 0;
  const currentLookTarget = new THREE.Vector3();
  const keys = { forward: false, backward: false };

  // Place metadata (from js/data.js or fallback)
  const heritagePlaces = (typeof window !== 'undefined' && window.places) ? window.places : [
    { id: 'mysore-palace', name: 'Mysore Palace' },
    { id: 'jaganmohan-palace', name: 'Jaganmohan Palace' },
    { id: 'st-philomenas-church', name: "St. Philomena's Church" },
    { id: 'devaraja-market', name: 'Devaraja Market' },
    { id: 'karanji-lake', name: 'Karanji Lake' },
    { id: 'mysore-zoo', name: 'Mysore Zoo' },
    { id: 'railway-museum', name: 'Railway Museum' },
    { id: 'lalitha-mahal-palace', name: 'Lalitha Mahal Palace' },
    { id: 'chamundi-hills', name: 'Chamundi Hills' },
    { id: 'brindavan-gardens', name: 'Brindavan Gardens' }
  ];

  // Initialize Scene
  function init() {
    const container = document.getElementById('webgl-container');
    if (!container) return;

    // 1. Scene with Warm Golden-Hour Fog & Sky
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0xFBE7C2);
    scene.fog = new THREE.FogExp2(0xFBE7C2, 0.0075);

    // 2. Camera Setup
    camera = new THREE.PerspectiveCamera(54, window.innerWidth / window.innerHeight, 0.1, 1000);

    // 3. Renderer with High Performance & Shadow Support
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    container.appendChild(renderer.domElement);

    // 4. Lighting (Golden-Hour Sunlight + Warm Ambient)
    setupLighting();

    // 5. Stylized Ground & Landscape (Hills, Trees, Boulders)
    setupLandscape();

    // 6. Winding Road along CatmullRomCurve3
    setupWindingRoad();

    // 7. 10 Alternating Landmark Slots (stop-1 to stop-10) with Plinths
    setupLandmarkSlots();

    // 8. Low-Poly Traveller Avatar in Maroon Coat
    setupAvatar();

    // 9. Input & Event Listeners
    setupEventListeners();

    // 10. Minimap and HUD Setup
    setupHUD();

    // 11. Initial Frame & Dismiss Loading Screen
    currentLookTarget.copy(avatarGroup.position);
    updateCameraAndAvatar(0);

    const loader = document.getElementById('loading-screen');
    if (loader) {
      setTimeout(function () {
        loader.classList.add('fade-out');
        setTimeout(function () { loader.style.display = 'none'; }, 600);
      }, 350);
    }

    // Start Animation Loop
    animate();
  }

  // Lighting
  function setupLighting() {
    // Ambient light with warm gold tint
    const ambientLight = new THREE.AmbientLight(0xFFF3D6, 0.65);
    scene.add(ambientLight);

    // Main Golden Sun
    const sunLight = new THREE.DirectionalLight(0xF4C95D, 1.25);
    sunLight.position.set(70, 110, -50);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 10;
    sunLight.shadow.camera.far = 350;
    const d = 80;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.0005;
    scene.add(sunLight);

    // Secondary Warm Terracotta Fill Light
    const fillLight = new THREE.DirectionalLight(0xE59866, 0.45);
    fillLight.position.set(-80, 50, 70);
    scene.add(fillLight);
  }

  // Landscape: Ground Plane, Low-Poly Hills, Trees & Boulders
  function setupLandscape() {
    // Stylized Green & Gold Ground Plane
    const groundGeo = new THREE.PlaneGeometry(1600, 1600, 32, 32);
    const groundMat = new THREE.MeshLambertMaterial({
      color: 0x5D8239,
      roughness: 0.9
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(0, -0.05, 450);
    ground.receiveShadow = true;
    scene.add(ground);

    // Low-poly Rolling Hills on Left and Right
    const hillMat1 = new THREE.MeshLambertMaterial({ color: 0x486B28, flatShading: true });
    const hillMat2 = new THREE.MeshLambertMaterial({ color: 0x6E8532, flatShading: true });
    const hillMat3 = new THREE.MeshLambertMaterial({ color: 0x93883C, flatShading: true });

    for (let i = 0; i < 36; i++) {
      const radius = 25 + Math.random() * 45;
      const height = 18 + Math.random() * 38;
      const hillGeo = new THREE.ConeGeometry(radius, height, 7);
      const mats = [hillMat1, hillMat2, hillMat3];
      const hill = new THREE.Mesh(hillGeo, mats[i % 3]);
      
      const side = (i % 2 === 0) ? -1 : 1;
      const dist = 75 + Math.random() * 140;
      const zPos = (i * 26) + (Math.random() * 20);

      hill.position.set(side * dist, height / 2 - 2, zPos);
      hill.rotation.y = Math.random() * Math.PI;
      scene.add(hill);
    }

    // Low-Poly Trees along the Road
    const trunkMat = new THREE.MeshLambertMaterial({ color: 0x4A3728 });
    const foliageColors = [0x2E7D32, 0x388E3C, 0x558B2F, 0xC49A28, 0x7B2D26];

    for (let i = 0; i < 160; i++) {
      const treeGroup = new THREE.Group();
      
      // Trunk
      const trunkGeo = new THREE.CylinderGeometry(0.3, 0.45, 2.5, 6);
      const trunk = new THREE.Mesh(trunkGeo, trunkMat);
      trunk.position.y = 1.25;
      trunk.castShadow = true;
      treeGroup.add(trunk);

      // Foliage (Stacked Low-Poly Cones)
      const color = foliageColors[Math.floor(Math.random() * foliageColors.length)];
      const folMat = new THREE.MeshLambertMaterial({ color: color, flatShading: true });

      const cone1 = new THREE.Mesh(new THREE.ConeGeometry(2.2, 3.2, 6), folMat);
      cone1.position.y = 3.2;
      cone1.castShadow = true;
      treeGroup.add(cone1);

      const cone2 = new THREE.Mesh(new THREE.ConeGeometry(1.6, 2.6, 6), folMat);
      cone2.position.y = 4.8;
      cone2.castShadow = true;
      treeGroup.add(cone2);

      const side = (i % 2 === 0) ? -1 : 1;
      const dist = 18 + Math.random() * 65;
      const zPos = (i * 5.6) + (Math.random() * 6);
      const scale = 0.75 + Math.random() * 0.5;

      treeGroup.position.set(side * dist, 0, zPos);
      treeGroup.scale.set(scale, scale, scale);
      treeGroup.rotation.y = Math.random() * Math.PI;
      scene.add(treeGroup);
    }

    // Scattered Low-Poly Boulders
    const rockMat = new THREE.MeshLambertMaterial({ color: 0xB5AC98, flatShading: true });
    for (let i = 0; i < 50; i++) {
      const rockGeo = new THREE.DodecahedronGeometry(1.2 + Math.random() * 1.6, 0);
      const rock = new THREE.Mesh(rockGeo, rockMat);
      const side = (i % 2 === 0) ? -1 : 1;
      rock.position.set(side * (12 + Math.random() * 35), 0.6, i * 18 + Math.random() * 10);
      rock.rotation.set(Math.random(), Math.random(), Math.random());
      rock.castShadow = true;
      scene.add(rock);
    }
  }

  // Procedural Road Canvas Texture (Zero External Assets)
  function createRoadTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    // Dark Warm Asphalt
    ctx.fillStyle = '#262321';
    ctx.fillRect(0, 0, 256, 512);

    // Subtle Asphalt Grain Texture
    ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
    for (let y = 0; y < 512; y += 4) {
      ctx.fillRect(0, y, 256, 2);
    }

    // Outer Solid Cream Edges (#FFF8E1)
    ctx.fillStyle = '#FFF8E1';
    ctx.fillRect(10, 0, 8, 512);   // Left cream edge
    ctx.fillRect(238, 0, 8, 512);  // Right cream edge

    // Soft Gold Curb Trim (#F4C95D)
    ctx.fillStyle = '#F4C95D';
    ctx.fillRect(18, 0, 3, 512);
    ctx.fillRect(235, 0, 3, 512);

    // Dashed Cream Center Line
    ctx.fillStyle = '#FFF8E1';
    for (let y = 16; y < 512; y += 96) {
      ctx.fillRect(122, y, 12, 54);
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.ClampToEdgeWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(1, 55);
    return texture;
  }

  // Winding Road (CatmullRomCurve3 through 12 Control Points)
  function setupWindingRoad() {
    const controlPoints = [
      new THREE.Vector3(0, 0, 0),       // Start
      new THREE.Vector3(28, 0, 80),     // Swing Right
      new THREE.Vector3(-32, 0, 170),   // Swing Left
      new THREE.Vector3(36, 0, 260),    // Swing Right
      new THREE.Vector3(-34, 0, 350),   // Swing Left
      new THREE.Vector3(30, 0, 440),    // Swing Right
      new THREE.Vector3(-35, 0, 530),   // Swing Left
      new THREE.Vector3(32, 0, 620),    // Swing Right
      new THREE.Vector3(-28, 0, 710),   // Swing Left
      new THREE.Vector3(26, 0, 800),    // Swing Right
      new THREE.Vector3(-14, 0, 885),   // Swing Left
      new THREE.Vector3(0, 0, 960)      // Final Destination
    ];

    roadCurve = new THREE.CatmullRomCurve3(controlPoints);
    roadCurve.curveType = 'centripetal';
    roadCurve.tension = 0.5;

    // Extrude a Flat Road Ribbon along the curve
    const segments = 600;
    const roadWidth = 7.5;
    const vertices = [];
    const uvs = [];
    const indices = [];

    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const pt = roadCurve.getPoint(t);
      const tangent = roadCurve.getTangent(t).normalize();
      const normal = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();

      const leftPt = pt.clone().add(normal.clone().multiplyScalar(roadWidth / 2));
      const rightPt = pt.clone().add(normal.clone().multiplyScalar(-roadWidth / 2));

      // Slight lift to avoid z-fighting with the ground
      leftPt.y = 0.08;
      rightPt.y = 0.08;

      vertices.push(leftPt.x, leftPt.y, leftPt.z);
      vertices.push(rightPt.x, rightPt.y, rightPt.z);

      uvs.push(0, t);
      uvs.push(1, t);

      if (i < segments) {
        const v1 = i * 2;
        const v2 = i * 2 + 1;
        const v3 = (i + 1) * 2;
        const v4 = (i + 1) * 2 + 1;

        indices.push(v1, v2, v3);
        indices.push(v2, v4, v3);
      }
    }

    const roadGeo = new THREE.BufferGeometry();
    roadGeo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    roadGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    roadGeo.setIndex(indices);
    roadGeo.computeVertexNormals();

    const roadTexture = createRoadTexture();
    const roadMat = new THREE.MeshStandardMaterial({
      map: roadTexture,
      roughness: 0.85,
      metalness: 0.1
    });

    roadMesh = new THREE.Mesh(roadGeo, roadMat);
    roadMesh.receiveShadow = true;
    scene.add(roadMesh);
  }

  // 10 Landmark Slots (Plinths + Empty Groups named stop-1 to stop-10)
  function setupLandmarkSlots() {
    beacons = [];

    const plinthMatBase = new THREE.MeshStandardMaterial({ color: 0xDCD3BC, roughness: 0.75 });
    const plinthMatTop = new THREE.MeshStandardMaterial({ color: 0xEADBBA, roughness: 0.7 });
    const goldRimMat = new THREE.MeshStandardMaterial({ color: 0xF4C95D, roughness: 0.4, metalness: 0.6 });

    for (let i = 0; i < 10; i++) {
      const t = stopFractions[i];
      const pos = roadCurve.getPoint(t);
      const tangent = roadCurve.getTangent(t).normalize();
      const normal = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();

      // Alternating sides: Even index -> Left (-1), Odd index -> Right (+1)
      const side = (i % 2 === 0) ? -1 : 1;
      const offsetDist = 13.5;
      const plinthPos = pos.clone().add(normal.clone().multiplyScalar(side * offsetDist));

      // 1. Plinth Base & Top
      const plinthGroup = new THREE.Group();
      plinthGroup.position.set(plinthPos.x, 0, plinthPos.z);

      const baseMesh = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 5.6, 0.45, 32), plinthMatBase);
      baseMesh.position.y = 0.22;
      baseMesh.receiveShadow = true;
      baseMesh.castShadow = true;
      plinthGroup.add(baseMesh);

      const topMesh = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.7, 0.85, 32), plinthMatTop);
      topMesh.position.y = 0.85;
      topMesh.receiveShadow = true;
      topMesh.castShadow = true;
      plinthGroup.add(topMesh);

      const goldRim = new THREE.Mesh(new THREE.TorusGeometry(4.4, 0.16, 8, 32), goldRimMat);
      goldRim.rotation.x = Math.PI / 2;
      goldRim.position.y = 1.28;
      plinthGroup.add(goldRim);

      // 2. The Empty Group Named stop-1 to stop-10 (For plugging in models later!)
      const slotGroup = new THREE.Group();
      slotGroup.name = 'stop-' + (i + 1);
      slotGroup.position.set(0, 1.28, 0);
      plinthGroup.add(slotGroup);
      stopSlots.push(slotGroup);

      // 3. Floating Golden Beacon Ring & Diamond Marker
      const beaconGroup = new THREE.Group();
      beaconGroup.position.set(0, 4.2, 0);

      const ringGeo = new THREE.TorusGeometry(1.8, 0.1, 8, 24);
      const ringMat = new THREE.MeshBasicMaterial({ color: 0xF4C95D });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI / 2;
      beaconGroup.add(ring);

      const diamondGeo = new THREE.OctahedronGeometry(0.8, 0);
      const diamondMat = new THREE.MeshStandardMaterial({
        color: 0x7B2D26,
        roughness: 0.3,
        metalness: 0.5,
        emissive: 0x4A1510,
        emissiveIntensity: 0.4
      });
      const diamond = new THREE.Mesh(diamondGeo, diamondMat);
      diamond.position.y = 0.2;
      beaconGroup.add(diamond);

      plinthGroup.add(beaconGroup);
      beacons.push({ group: beaconGroup, baseY: 4.2, seed: i * 0.8 });

      scene.add(plinthGroup);
    }
  }

  // Low-Poly Traveller Avatar in Maroon Coat
  function setupAvatar() {
    avatarGroup = new THREE.Group();

    const maroonMat = new THREE.MeshLambertMaterial({ color: 0x7B2D26 });
    const brownMat = new THREE.MeshLambertMaterial({ color: 0x4A3728 });
    const skinMat = new THREE.MeshLambertMaterial({ color: 0xF5CBA7 });
    const goldMat = new THREE.MeshLambertMaterial({ color: 0xF4C95D });
    const bootMat = new THREE.MeshLambertMaterial({ color: 0x241A14 });

    // Torso with Maroon Coat
    const coatGeo = new THREE.BoxGeometry(0.88, 1.15, 0.56);
    const coat = new THREE.Mesh(coatGeo, maroonMat);
    coat.position.y = 1.35;
    coat.castShadow = true;
    avatarGroup.add(coat);

    // Gold Buttons
    for (let b = 0; b < 3; b++) {
      const button = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.08), goldMat);
      button.position.set(0, 1.15 + (b * 0.22), 0.29);
      avatarGroup.add(button);
    }

    // Head
    const headGeo = new THREE.BoxGeometry(0.48, 0.48, 0.48);
    const head = new THREE.Mesh(headGeo, skinMat);
    head.position.y = 2.18;
    head.castShadow = true;
    avatarGroup.add(head);

    // Explorer Fedora Hat
    const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.06, 16), brownMat);
    hatBrim.position.y = 2.44;
    avatarGroup.add(hatBrim);

    const hatCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.38, 0.35, 16), brownMat);
    hatCrown.position.y = 2.62;
    avatarGroup.add(hatCrown);

    const hatBand = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.39, 0.07, 16), goldMat);
    hatBand.position.y = 2.49;
    avatarGroup.add(hatBand);

    // Leather Backpack on Back
    const packGeo = new THREE.BoxGeometry(0.68, 0.82, 0.38);
    const backpack = new THREE.Mesh(packGeo, brownMat);
    backpack.position.set(0, 1.38, -0.42);
    backpack.castShadow = true;
    avatarGroup.add(backpack);

    // Sleeping Roll on top of pack
    const rollGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.72, 12);
    const rollMat = new THREE.MeshLambertMaterial({ color: 0x5D8239 });
    const roll = new THREE.Mesh(rollGeo, rollMat);
    roll.rotation.z = Math.PI / 2;
    roll.position.set(0, 1.88, -0.42);
    avatarGroup.add(roll);

    // Left Arm (Pivot at Shoulder)
    leftArm = new THREE.Group();
    leftArm.position.set(-0.54, 1.82, 0);
    const lSleeve = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.75, 0.26), maroonMat);
    lSleeve.position.y = -0.38;
    lSleeve.castShadow = true;
    leftArm.add(lSleeve);
    const lHand = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.2), skinMat);
    lHand.position.y = -0.82;
    leftArm.add(lHand);
    avatarGroup.add(leftArm);

    // Right Arm (Pivot at Shoulder)
    rightArm = new THREE.Group();
    rightArm.position.set(0.54, 1.82, 0);
    const rSleeve = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.75, 0.26), maroonMat);
    rSleeve.position.y = -0.38;
    rSleeve.castShadow = true;
    rightArm.add(rSleeve);
    const rHand = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.2), skinMat);
    rHand.position.y = -0.82;
    rightArm.add(rHand);
    avatarGroup.add(rightArm);

    // Left Leg (Pivot at Hip)
    leftLeg = new THREE.Group();
    leftLeg.position.set(-0.24, 0.8, 0);
    const lPants = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.65, 0.3), brownMat);
    lPants.position.y = -0.32;
    lPants.castShadow = true;
    leftLeg.add(lPants);
    const lBoot = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.28, 0.42), bootMat);
    lBoot.position.set(0, -0.68, 0.05);
    lBoot.castShadow = true;
    leftLeg.add(lBoot);
    avatarGroup.add(leftLeg);

    // Right Leg (Pivot at Hip)
    rightLeg = new THREE.Group();
    rightLeg.position.set(0.24, 0.8, 0);
    const rPants = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.65, 0.3), brownMat);
    rPants.position.y = -0.32;
    rPants.castShadow = true;
    rightLeg.add(rPants);
    const rBoot = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.28, 0.42), bootMat);
    rBoot.position.set(0, -0.68, 0.05);
    rBoot.castShadow = true;
    rightLeg.add(rBoot);
    avatarGroup.add(rightLeg);

    scene.add(avatarGroup);
  }

  // Input & Event Listeners
  function setupEventListeners() {
    // 1. Mouse Scroll Wheel
    window.addEventListener('wheel', function (e) {
      targetProgress = Math.min(Math.max(targetProgress + e.deltaY * 0.00032, 0.001), 0.999);
    }, { passive: true });

    // 2. Keyboard Navigation (W / S / Arrow Up / Arrow Down)
    window.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowUp' || e.key === 'KeyW' || e.code === 'KeyW' || e.key === 'w' || e.key === 'W') {
        keys.forward = true;
      }
      if (e.key === 'ArrowDown' || e.key === 'KeyS' || e.code === 'KeyS' || e.key === 's' || e.key === 'S') {
        keys.backward = true;
      }
    });

    window.addEventListener('keyup', function (e) {
      if (e.key === 'ArrowUp' || e.key === 'KeyW' || e.code === 'KeyW' || e.key === 'w' || e.key === 'W') {
        keys.forward = false;
      }
      if (e.key === 'ArrowDown' || e.key === 'KeyS' || e.code === 'KeyS' || e.key === 's' || e.key === 'S') {
        keys.backward = false;
      }
    });

    // 3. Touch Drag on Mobile
    let touchStartY = null;
    window.addEventListener('touchstart', function (e) {
      if (e.touches.length > 0) touchStartY = e.touches[0].clientY;
    }, { passive: true });

    window.addEventListener('touchmove', function (e) {
      if (touchStartY === null || e.touches.length === 0) return;
      const currentY = e.touches[0].clientY;
      const deltaY = touchStartY - currentY;
      touchStartY = currentY;
      targetProgress = Math.min(Math.max(targetProgress + deltaY * 0.00075, 0.001), 0.999);
    }, { passive: true });

    window.addEventListener('touchend', function () {
      touchStartY = null;
    });

    // 4. Window Resize Handling
    window.addEventListener('resize', onWindowResize);
  }

  // Window Resize
  function onWindowResize() {
    if (!camera || !renderer) return;
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  }

  // Setup HUD and Interactive Minimap
  function setupHUD() {
    const track = document.getElementById('minimap-track');
    if (!track) return;

    // Clear existing milestones without removing persistent markers if they were inside
    const existingFill = document.getElementById('minimap-progress-fill');
    const existingAvatar = document.getElementById('minimap-avatar');

    track.innerHTML = '';

    if (existingFill) {
      track.appendChild(existingFill);
    } else {
      const fill = document.createElement('div');
      fill.id = 'minimap-progress-fill';
      fill.className = 'minimap-progress-fill';
      track.appendChild(fill);
    }

    // Add 10 Milestone Dots along the Minimap Line
    stopFractions.forEach(function (frac, idx) {
      const dot = document.createElement('div');
      dot.className = 'minimap-milestone';
      dot.style.left = (frac * 100) + '%';
      dot.title = (idx + 1) + '. ' + (heritagePlaces[idx]?.name || 'Stop ' + (idx + 1));

      // Click milestone dot to smooth travel to that stop!
      dot.addEventListener('click', function (e) {
        e.stopPropagation();
        targetProgress = frac;
      });

      track.appendChild(dot);
    });

    if (existingAvatar) {
      track.appendChild(existingAvatar);
    } else {
      const avatar = document.createElement('div');
      avatar.id = 'minimap-avatar';
      avatar.className = 'minimap-avatar';
      avatar.setAttribute('aria-hidden', 'true');
      avatar.innerHTML = '<span class="avatar-emoji">🚶</span>';
      track.appendChild(avatar);
    }

    // Allow clicking anywhere on the track to jump/walk to that progress
    track.addEventListener('click', function (e) {
      const rect = track.getBoundingClientRect();
      if (rect.width > 0) {
        const clickX = e.clientX - rect.left;
        const pct = Math.max(0.001, Math.min(0.999, clickX / rect.width));
        targetProgress = pct;
      }
    });
  }

  // Update HUD text and Minimap Pin
  function updateHUD() {
    // Determine closest stop
    let closestIndex = 0;
    let minDiff = 999;
    stopFractions.forEach(function (frac, idx) {
      const diff = Math.abs(currentProgress - frac);
      if (diff < minDiff) {
        minDiff = diff;
        closestIndex = idx;
      }
    });

    const stopNameEl = document.getElementById('hud-stop-name');
    if (stopNameEl) {
      const place = heritagePlaces[closestIndex];
      const placeName = place ? place.name : 'Heritage Landmark';
      stopNameEl.innerHTML = '<span class="text-maroon fw-bold">Stop ' + (closestIndex + 1) + ' of 10:</span> ' + placeName;
    }

    // Update Minimap Avatar Marker
    const avatarMarker = document.getElementById('minimap-avatar');
    if (avatarMarker) {
      avatarMarker.style.left = (currentProgress * 100) + '%';
    }

    const progressFill = document.getElementById('minimap-progress-fill');
    if (progressFill) {
      progressFill.style.width = (currentProgress * 100) + '%';
    }
  }

  // Smooth Camera and Avatar Motion
  function updateCameraAndAvatar(delta) {
    if (!roadCurve || !avatarGroup) return;

    // Handle Keyboard Continuous Motion
    if (keys.forward) {
      targetProgress = Math.min(targetProgress + 0.0028, 0.999);
    }
    if (keys.backward) {
      targetProgress = Math.max(targetProgress - 0.0028, 0.001);
    }

    // Smooth Easing toward Target
    const prevProgress = currentProgress;
    currentProgress += (targetProgress - currentProgress) * 0.058;
    const speed = Math.abs(currentProgress - prevProgress);

    // Compute Position & Tangent on Road Curve
    const avatarPos = roadCurve.getPointAt(currentProgress);
    const tangent = roadCurve.getTangentAt(currentProgress).normalize();

    // Position Avatar & Rotate toward Path Direction
    avatarGroup.position.set(avatarPos.x, avatarPos.y + 0.1, avatarPos.z);
    avatarGroup.rotation.y = Math.atan2(tangent.x, tangent.z);

    // Walking Leg & Arm Swing Animation
    if (speed > 0.00003) {
      walkCycle += speed * 380;
      const swing = Math.sin(walkCycle) * 0.6;
      leftLeg.rotation.x = swing;
      rightLeg.rotation.x = -swing;
      leftArm.rotation.x = -swing * 0.75;
      rightArm.rotation.x = swing * 0.75;
    } else {
      leftLeg.rotation.x *= 0.85;
      rightLeg.rotation.x *= 0.85;
      leftArm.rotation.x *= 0.85;
      rightArm.rotation.x *= 0.85;
    }

    // Third-Person Follow Camera (Behind and Above Avatar)
    const camOffsetBehind = 11.8;
    const camHeight = 5.8;
    const desiredCamPos = avatarPos.clone().sub(tangent.clone().multiplyScalar(camOffsetBehind));
    desiredCamPos.y += camHeight;

    camera.position.lerp(desiredCamPos, 0.075);

    // Camera Look Target (Slightly above avatar's head, looking forward)
    const desiredLook = avatarPos.clone();
    desiredLook.y += 1.85;
    desiredLook.add(tangent.clone().multiplyScalar(2.0));
    currentLookTarget.lerp(desiredLook, 0.075);
    camera.lookAt(currentLookTarget);

    // Update HUD
    updateHUD();
  }

  // Main Render Loop
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);

    const delta = clock.getDelta();
    const time = clock.getElapsedTime();

    // Animate Floating Golden Beacons
    beacons.forEach(function (b) {
      b.group.position.y = b.baseY + Math.sin(time * 2.5 + b.seed) * 0.35;
      b.group.rotation.y = time * 1.2;
    });

    // Update Position, Easing & Camera
    updateCameraAndAvatar(delta);

    // Render Scene
    renderer.render(scene, camera);
  }

  // Initialize on Window Load
  if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
