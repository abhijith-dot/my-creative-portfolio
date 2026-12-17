import * as THREE from '../../vendor/three.module.min.js';

/**
 * Interactive Three.js 3D blue crystalline lattice & particle environment for the Hero section.
 * Combines subtle pointer reactivity, mode toggling (Lattice / Orbital / Pulse),
 * and automatic pausing when scrolled offscreen or under reduced-motion preferences.
 */
export function initHeroScene(canvas, stageEl, modeButtons = []) {
  if (!canvas) return () => {};

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let renderer;

  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
  } catch {
    return () => {};
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(canvas.clientWidth || window.innerWidth, canvas.clientHeight || window.innerHeight, false);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x030816, 0.065);

  const camera = new THREE.PerspectiveCamera(
    42,
    (canvas.clientWidth || 480) / (canvas.clientHeight || 360),
    0.1,
    100
  );
  camera.position.set(0, 0.1, 6.4);

  // Lighting — strictly midnight, electric, and icy blue tones
  const ambientLight = new THREE.AmbientLight(0x1e3a8a, 1.45);
  scene.add(ambientLight);

  const keyLight = new THREE.DirectionalLight(0x93c5fd, 2.5);
  keyLight.position.set(4, 5, 6);
  scene.add(keyLight);

  const rimLight = new THREE.PointLight(0x2563eb, 4.4, 22);
  rimLight.position.set(-4.2, -2.5, 4.5);
  scene.add(rimLight);

  const topAccentLight = new THREE.PointLight(0x60a5fa, 3.2, 18);
  topAccentLight.position.set(2.5, 4.0, -2.0);
  scene.add(topAccentLight);

  const rig = new THREE.Group();
  rig.position.set(0, 0, 0);
  scene.add(rig);

  // Core sculpted metallic-blue icosahedron + wireframe shell
  const coreGeo = new THREE.IcosahedronGeometry(1.18, 1);
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0x0a1c47,
    metalness: 0.78,
    roughness: 0.22,
    flatShading: true
  });
  const coreMesh = new THREE.Mesh(coreGeo, coreMat);
  rig.add(coreMesh);

  const wireGeo = new THREE.IcosahedronGeometry(1.42, 1);
  const wireMat = new THREE.MeshBasicMaterial({
    color: 0x60a5fa,
    wireframe: true,
    transparent: true,
    opacity: 0.38
  });
  const wireMesh = new THREE.Mesh(wireGeo, wireMat);
  rig.add(wireMesh);

  // Sculpted Torus-Knot inner resonance ring
  const knotGeo = new THREE.TorusKnotGeometry(0.68, 0.16, 110, 18, 2, 3);
  const knotMat = new THREE.MeshStandardMaterial({
    color: 0x2563eb,
    emissive: 0x0d2b75,
    emissiveIntensity: 0.65,
    metalness: 0.65,
    roughness: 0.25
  });
  const knotMesh = new THREE.Mesh(knotGeo, knotMat);
  knotMesh.visible = false;
  rig.add(knotMesh);

  // Three angled metallic blue orbital rings
  const ringConfigs = [
    { radius: 2.05, tube: 0.014, rx: 1.12, ry: 0.35, color: 0x93c5fd, opacity: 0.55 },
    { radius: 2.42, tube: 0.011, rx: -0.78, ry: 0.92, color: 0x3b82f6, opacity: 0.42 },
    { radius: 2.8, tube: 0.009, rx: 0.44, ry: -1.05, color: 0x4b6c9e, opacity: 0.35 }
  ];

  const rings = ringConfigs.map((cfg) => {
    const geo = new THREE.TorusGeometry(cfg.radius, cfg.tube, 12, 96);
    const mat = new THREE.MeshBasicMaterial({
      color: cfg.color,
      transparent: true,
      opacity: cfg.opacity
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.set(cfg.rx, cfg.ry, 0);
    rig.add(mesh);
    return mesh;
  });

  // Floating icy-blue particle field
  const particleCount = 320;
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    const r = 2.6 + Math.random() * 5.8;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.72;
    positions[i * 3 + 2] = r * Math.cos(phi) - 1.5;
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const particleMat = new THREE.PointsMaterial({
    color: 0x93c5fd,
    size: 0.042,
    transparent: true,
    opacity: 0.7
  });
  const particles = new THREE.Points(particleGeo, particleMat);
  scene.add(particles);

  let currentMode = 'lattice';
  let targetMouseX = 0;
  let targetMouseY = 0;
  let currentMouseX = 0;
  let currentMouseY = 0;
  let pulseBoost = 0;
  let isVisible = true;
  let rafId = null;

  const updateResponsiveLayout = () => {
    const parent = canvas.parentElement;
    const w = parent?.clientWidth || canvas.clientWidth || 480;
    const h = parent?.clientHeight || canvas.clientHeight || 360;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    rig.position.set(0, 0, 0);
    rig.scale.setScalar(w < 380 ? 0.85 : 0.96);
  };

  updateResponsiveLayout();

  let resizeObserver = null;
  if (typeof ResizeObserver !== 'undefined' && canvas.parentElement) {
    resizeObserver = new ResizeObserver(updateResponsiveLayout);
    resizeObserver.observe(canvas.parentElement);
  }

  const applyMode = (mode) => {
    currentMode = mode;
    if (mode === 'lattice') {
      coreMesh.visible = true;
      wireMesh.visible = true;
      knotMesh.visible = false;
      wireMat.opacity = 0.42;
      pulseBoost = 0.35;
    } else if (mode === 'orbital') {
      coreMesh.visible = false;
      wireMesh.visible = true;
      knotMesh.visible = true;
      wireMat.opacity = 0.24;
      pulseBoost = 0.55;
    } else {
      coreMesh.visible = true;
      wireMesh.visible = true;
      knotMesh.visible = true;
      wireMat.opacity = 0.55;
      pulseBoost = 1.0;
    }
    modeButtons.forEach((btn) => {
      const active = btn.dataset.sceneMode === mode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  };

  modeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      applyMode(btn.dataset.sceneMode || 'lattice');
      if (reducedMotion) renderer.render(scene, camera);
    });
  });

  const onPointerMove = (e) => {
    const x = (e.clientX / window.innerWidth) * 2 - 1;
    const y = -((e.clientY / window.innerHeight) * 2 - 1);
    targetMouseX = x;
    targetMouseY = y;
  };

  const onStageClick = () => {
    pulseBoost = 1.1;
  };

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('resize', updateResponsiveLayout);
  if (stageEl) stageEl.addEventListener('click', onStageClick);

  const observer = new IntersectionObserver(
    (entries) => {
      isVisible = entries.some((entry) => entry.isIntersecting);
      if (isVisible && !reducedMotion && rafId === null) {
        rafId = requestAnimationFrame(animate);
      }
    },
    { threshold: 0.05 }
  );
  observer.observe(canvas);

  const clock = new THREE.Clock();

  function animate() {
    if (!isVisible || reducedMotion) {
      rafId = null;
      return;
    }

    const elapsed = clock.getElapsedTime();
    pulseBoost *= 0.94;

    currentMouseX += (targetMouseX - currentMouseX) * 0.06;
    currentMouseY += (targetMouseY - currentMouseY) * 0.06;

    const speedFactor = currentMode === 'pulse' ? 1.55 : currentMode === 'orbital' ? 1.15 : 0.8;

    rig.rotation.y = elapsed * 0.22 * speedFactor + currentMouseX * 0.45;
    rig.rotation.x = Math.sin(elapsed * 0.35) * 0.14 + currentMouseY * 0.32;

    coreMesh.rotation.y -= 0.0045 * speedFactor;
    wireMesh.rotation.x += 0.003 * speedFactor;
    knotMesh.rotation.z += 0.007 * speedFactor;

    const scalePulse = 1 + pulseBoost * 0.08 + Math.sin(elapsed * 2.1) * 0.015;
    wireMesh.scale.setScalar(scalePulse);

    rings.forEach((ring, idx) => {
      ring.rotation.z += (0.0028 + idx * 0.0014) * (idx % 2 === 0 ? 1 : -1) * speedFactor;
    });

    particles.rotation.y = elapsed * 0.035 + currentMouseX * 0.08;
    particles.rotation.x = currentMouseY * 0.05;

    renderer.render(scene, camera);
    rafId = requestAnimationFrame(animate);
  }

  if (reducedMotion) {
    renderer.render(scene, camera);
  } else {
    rafId = requestAnimationFrame(animate);
  }

  return () => {
    if (rafId !== null) cancelAnimationFrame(rafId);
    observer.disconnect();
    if (resizeObserver) resizeObserver.disconnect();
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('resize', updateResponsiveLayout);
    if (stageEl) stageEl.removeEventListener('click', onStageClick);
    renderer.dispose();
  };
}
