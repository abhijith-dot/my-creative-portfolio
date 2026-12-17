import * as THREE from '../../vendor/three.module.min.js';

/**
 * World-Class Studio 3D WebGL Engine.
 * - Procedural PMREM Studio Lightformer Environment (clearcoat specular + cavity contrast).
 * - 15 Sculpted Physical Primitives (Deep Charcoal matte, Satin White, Clearcoat Egyptian Blue, Racing Red).
 * - Twin Sweeping Sculptural Spline Ribbons bridging chapters dynamically across scroll.
 * - 6 Bidirectional Scroll-Linked Chapters (0% Hero Constellation -> 100% Contact Reassembly).
 * - Purely Cursor/Scroll-Driven Inertia Physics that settle stationary when idle (zero autonomous loop).
 */
const CHAPTER_KEYFRAMES = [
  // Chapter 1: Hero — Expressive Egyptian Blue to Racing Red + Molten Yellow Highlights
  {
    p: 0.0,
    camX: 0.0, camY: 0.0, camZ: 10.0, lookX: 0.0, lookY: 0.0, fov: 42,
    clusterY: -1.18, clusterScale: 0.72, clusterRotY: 0.0, clusterRotX: 0.08,
    split: 0.0, spreadZ: 0.0, ribbonY: -1.18, ribbonScale: 0.62, ribbonRotZ: -0.14,
    redLight: 6.4, blueLight: 8.2, whiteKey: 2.5, yellowMix: 0.24, gradientDir: 0.0, lightMix: 0.0
  },
  // Chapter 2: About — Warm Sunlit Neutral & Tinted Gradient Paper
  {
    p: 0.16,
    camX: -1.1, camY: 0.25, camZ: 7.8, lookX: 0.15, lookY: -0.1, fov: 46,
    clusterY: -0.1, clusterScale: 0.9, clusterRotY: 0.65, clusterRotX: -0.1,
    split: 1.52, spreadZ: 1.5, ribbonY: -0.35, ribbonScale: 1.12, ribbonRotZ: 0.22,
    redLight: 6.0, blueLight: 6.8, whiteKey: 2.2, yellowMix: 0.24, gradientDir: 0.35, lightMix: 0.92
  },
  // Chapter 3a: Creative Showcase Entry — Fast return to Rich Royal Egyptian Blue
  {
    p: 0.27,
    camX: -0.45, camY: 0.15, camZ: 9.2, lookX: 0.05, lookY: -0.04, fov: 50,
    clusterY: -0.04, clusterScale: 0.93, clusterRotY: 1.0, clusterRotX: 0.04,
    split: 1.48, spreadZ: 2.1, ribbonY: -0.28, ribbonScale: 1.2, ribbonRotZ: 0.42,
    redLight: 6.0, blueLight: 8.0, whiteKey: 1.9, yellowMix: 0.2, gradientDir: 0.55, lightMix: 0.0
  },
  // Chapter 3b: Creative Showcase Mid — Vibrant Royal Blue-to-Crimson Exhibition Canvas
  {
    p: 0.46,
    camX: 0.0, camY: 0.1, camZ: 10.2, lookX: 0.0, lookY: 0.0, fov: 54,
    clusterY: 0.0, clusterScale: 0.92, clusterRotY: 1.35, clusterRotX: 0.12,
    split: 1.76, spreadZ: 2.6, ribbonY: -0.25, ribbonScale: 1.24, ribbonRotZ: 0.58,
    redLight: 6.2, blueLight: 7.8, whiteKey: 1.8, yellowMix: 0.18, gradientDir: 0.8, lightMix: 0.0
  },
  // Chapter 4: Projects — Bold Red-to-Blue Horizontal Gradient + Racing Yellow Focus
  {
    p: 0.66,
    camX: 1.35, camY: -0.1, camZ: 8.4, lookX: -0.18, lookY: 0.05, fov: 48,
    clusterY: 0.05, clusterScale: 0.94, clusterRotY: 2.15, clusterRotX: -0.14,
    split: 1.62, spreadZ: 2.2, ribbonY: -0.3, ribbonScale: 1.18, ribbonRotZ: -0.45,
    redLight: 7.6, blueLight: 7.0, whiteKey: 2.0, yellowMix: 0.34, gradientDir: 1.25, lightMix: 0.0
  },
  // Chapter 5: Skills & Experience — Sunlit Yellow & Cobalt Warm Editorial Wash
  {
    p: 0.78,
    camX: -0.6, camY: 0.2, camZ: 8.8, lookX: 0.0, lookY: 0.0, fov: 43,
    clusterY: 0.0, clusterScale: 0.88, clusterRotY: 2.75, clusterRotX: 0.06,
    split: 1.72, spreadZ: 1.7, ribbonY: -0.32, ribbonScale: 0.96, ribbonRotZ: 0.12,
    redLight: 6.4, blueLight: 6.8, whiteKey: 2.1, yellowMix: 0.32, gradientDir: 1.55, lightMix: 0.94
  },
  // Chapter 5b: Experience Mid — Hold Warm Sunlit Wash
  {
    p: 0.85,
    camX: -0.3, camY: 0.22, camZ: 9.2, lookX: 0.0, lookY: -0.04, fov: 43,
    clusterY: -0.04, clusterScale: 0.9, clusterRotY: 2.95, clusterRotX: 0.05,
    split: 1.66, spreadZ: 1.4, ribbonY: -0.34, ribbonScale: 0.94, ribbonRotZ: 0.05,
    redLight: 6.6, blueLight: 7.0, whiteKey: 2.2, yellowMix: 0.32, gradientDir: 1.72, lightMix: 0.9
  },
  // Chapter 6a: Contact Entry — Immediate Rich Blue-Red Sunset Aurora
  {
    p: 0.92,
    camX: -0.1, camY: 0.24, camZ: 10.2, lookX: 0.0, lookY: -0.08, fov: 44,
    clusterY: -0.08, clusterScale: 0.99, clusterRotY: 3.2, clusterRotX: 0.04,
    split: 0.78, spreadZ: 0.85, ribbonY: -0.32, ribbonScale: 0.96, ribbonRotZ: -0.06,
    redLight: 7.2, blueLight: 7.8, whiteKey: 2.3, yellowMix: 0.4, gradientDir: 1.9, lightMix: 0.0
  },
  // Chapter 6: Contact — Radiant Tricolor Sunset Aurora Closing Experience
  {
    p: 1.0,
    camX: 0.0, camY: 0.25, camZ: 10.8, lookX: 0.0, lookY: -0.1, fov: 44,
    clusterY: -0.1, clusterScale: 1.0, clusterRotY: 3.35, clusterRotX: 0.04,
    split: 0.64, spreadZ: 0.7, ribbonY: -0.35, ribbonScale: 0.96, ribbonRotZ: -0.1,
    redLight: 7.4, blueLight: 7.8, whiteKey: 2.3, yellowMix: 0.42, gradientDir: 2.0, lightMix: 0.0
  }
];

function smoothstep01(t) {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

function sampleChapter(progress) {
  const p = Math.max(0, Math.min(1, progress));
  let a = CHAPTER_KEYFRAMES[0];
  let b = CHAPTER_KEYFRAMES[CHAPTER_KEYFRAMES.length - 1];

  for (let i = 0; i < CHAPTER_KEYFRAMES.length - 1; i++) {
    if (p >= CHAPTER_KEYFRAMES[i].p && p <= CHAPTER_KEYFRAMES[i + 1].p) {
      a = CHAPTER_KEYFRAMES[i];
      b = CHAPTER_KEYFRAMES[i + 1];
      break;
    }
  }

  const span = Math.max(0.0001, b.p - a.p);
  const t = smoothstep01((p - a.p) / span);
  const out = {};

  for (const key of Object.keys(a)) {
    if (key === 'p') continue;
    out[key] = a[key] + (b[key] - a[key]) * t;
  }
  return out;
}

/**
 * Generates an offscreen Studio Area-Light Environment Map via PMREMGenerator
 * so physical materials catch crisp softbox reflections with zero network assets.
 */
function createStudioEnvironment(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x090c1a);

  const shell = new THREE.Mesh(
    new THREE.BoxGeometry(24, 18, 24),
    new THREE.MeshBasicMaterial({ color: 0x0a0d1c, side: THREE.BackSide })
  );
  envScene.add(shell);

  const cards = [];
  const addLightformer = (color, intensity, size, pos, rot) => {
    const col = new THREE.Color(color).multiplyScalar(intensity);
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(size[0], size[1]),
      new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide })
    );
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.rotation.set(rot[0], rot[1], rot[2]);
    envScene.add(mesh);
    cards.push(mesh);
  };

  // Overhead warm ivory key diffuser
  addLightformer(0xfffdf8, 3.8, [12, 4.5], [0, 8.2, 2.0], [Math.PI / 2, 0, 0]);
  // Molten Racing Yellow rim strip top-back
  addLightformer(0xffd500, 3.2, [10, 3], [0, 6.2, -6.5], [0.65, 0, 0]);
  // Egyptian Blue studio softbox left
  addLightformer(0x1e4eff, 5.8, [7, 10], [-9.2, 1.0, 2.0], [0, Math.PI / 2, 0]);
  // Racing Red tall strip reflector right
  addLightformer(0xe60c32, 5.6, [6, 10], [9.2, 1.2, 2.4], [0, -Math.PI / 2, 0]);
  // Warm slate-cobalt ground bounce card
  addLightformer(0x283668, 2.2, [16, 12], [0, -7.8, 0], [-Math.PI / 2, 0, 0]);

  const rt = pmrem.fromScene(envScene, 0.035);
  shell.geometry.dispose();
  shell.material.dispose();
  cards.forEach((m) => {
    m.geometry.dispose();
    m.material.dispose();
  });
  pmrem.dispose();
  return rt;
}

/**
 * Builds sculpted physical primitives (cross-links, capped C-arcs, turned vessels).
 */
function buildArchetypeGeometries() {
  // Archetype A: Capped Sculptural Cross-Link
  const capRadius = 0.24;
  const barLen = 0.92;
  const armCyl = new THREE.CylinderGeometry(capRadius, capRadius, barLen, 28);
  const capGeo = new THREE.SphereGeometry(capRadius, 24, 18);
  const ringCollar = new THREE.TorusGeometry(capRadius * 1.04, 0.028, 12, 32);

  // Archetype B: Chamfered Open Sculpture Ring Arc (Torus segment + hemispherical end caps)
  const arcRadius = 0.56;
  const tubeRadius = 0.19;
  const arcAngle = Math.PI * 1.42;
  const arcTorus = new THREE.TorusGeometry(arcRadius, tubeRadius, 24, 52, arcAngle);
  const arcCap = new THREE.SphereGeometry(tubeRadius, 20, 16);

  // Archetype C: Turned Concave Totem (LatheGeometry silhouette echoing hand sculpting)
  const lathePts = [
    new THREE.Vector2(0.0, -0.58),
    new THREE.Vector2(0.24, -0.56),
    new THREE.Vector2(0.32, -0.34),
    new THREE.Vector2(0.2, 0.0),
    new THREE.Vector2(0.34, 0.34),
    new THREE.Vector2(0.22, 0.56),
    new THREE.Vector2(0.0, 0.58)
  ];
  const totemGeo = new THREE.LatheGeometry(lathePts, 40);

  return {
    armCyl,
    capGeo,
    ringCollar,
    barLen,
    arcTorus,
    arcCap,
    arcRadius,
    arcAngle,
    totemGeo,
    disposeAll: () => {
      armCyl.dispose();
      capGeo.dispose();
      ringCollar.dispose();
      arcTorus.dispose();
      arcCap.dispose();
      totemGeo.dispose();
    }
  };
}

function instantiateSculpture(archetypeIndex, material, geos) {
  const g = new THREE.Group();

  if (archetypeIndex === 0) {
    // 3-axis intersecting sculptural cross-capsule
    for (let axis = 0; axis < 3; axis++) {
      const arm = new THREE.Group();
      const cyl = new THREE.Mesh(geos.armCyl, material);
      const capA = new THREE.Mesh(geos.capGeo, material);
      const capB = new THREE.Mesh(geos.capGeo, material);
      const half = geos.barLen * 0.5;
      capA.position.y = half;
      capB.position.y = -half;
      arm.add(cyl, capA, capB);

      if (axis === 1) arm.rotation.z = Math.PI / 2;
      if (axis === 2) arm.rotation.x = Math.PI / 2;
      g.add(arm);
    }
    const belt = new THREE.Mesh(geos.ringCollar, material);
    g.add(belt);
  } else if (archetypeIndex === 1) {
    // Capped sculptural open ring arc
    const arc = new THREE.Mesh(geos.arcTorus, material);
    const capStart = new THREE.Mesh(geos.arcCap, material);
    const capEnd = new THREE.Mesh(geos.arcCap, material);
    capStart.position.set(geos.arcRadius, 0, 0);
    capEnd.position.set(
      Math.cos(geos.arcAngle) * geos.arcRadius,
      Math.sin(geos.arcAngle) * geos.arcRadius,
      0
    );
    g.add(arc, capStart, capEnd);
  } else {
    // Turned sculptural concave totem
    const totem = new THREE.Mesh(geos.totemGeo, material);
    g.add(totem);
  }

  return g;
}

export function initLusionStage(canvas) {
  if (!canvas) {
    document.body.classList.add('webgl-fallback');
    return { setScrollProgress: () => {}, destroy: () => {} };
  }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let renderer;

  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance'
    });
  } catch {
    document.body.classList.add('webgl-fallback');
    return { setScrollProgress: () => {}, destroy: () => {} };
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.setClearColor(0x091e63, 1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.14;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x102875, 0.036);

  const envTarget = createStudioEnvironment(renderer);
  scene.environment = envTarget.texture;

  const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 100);

  // 1. Continuous Flowing Gradient Shader (Egyptian Blue <-> Racing Red <-> Warm Light + Yellow Glow)
  const bgUniforms = {
    uPhase: { value: 0 },
    uMouse: { value: new THREE.Vector2(0.5, 0.5) },
    uScroll: { value: 0 },
    uYellowMix: { value: 0.24 },
    uGradientDir: { value: 0.0 },
    uLightMix: { value: 0.0 },
    uMouseEnergy: { value: 0 },
    uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
    uBand1: { value: new THREE.Vector4(-10, -11, -12, -13) },
    uBand2: { value: new THREE.Vector4(-10, -11, -12, -13) },
    uUseBands: { value: 0.0 }
  };

  const bgMat = new THREE.ShaderMaterial({
    uniforms: bgUniforms,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.9999, 1.0);
      }
    `,
    fragmentShader: `
      precision highp float;
      varying vec2 vUv;
      uniform float uPhase;
      uniform vec2 uMouse;
      uniform float uScroll;
      uniform float uYellowMix;
      uniform float uGradientDir;
      uniform float uLightMix;
      uniform float uMouseEnergy;
      uniform vec2 uResolution;
      uniform vec4 uBand1;
      uniform vec4 uBand2;
      uniform float uUseBands;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 3; i++) {
          v += a * noise(p);
          p *= 2.03;
          a *= 0.5;
        }
        return v;
      }

      float smoother5(float t) {
        float c = clamp(t, 0.0, 1.0);
        return c * c * c * (c * (c * 6.0 - 15.0) + 10.0);
      }

      float evalRampDown(float y, float topY, float botY, float organicWave) {
        float span = max(topY - botY, 0.035);
        float lin = clamp((topY - y) / span, 0.0, 1.0);
        // Bell curve hits 0 at both endpoints so adjacent dark/light typography never catches haze
        float curved = clamp(lin + organicWave * 0.28 * sin(lin * 3.14159265), 0.0, 1.0);
        return smoother5(curved);
      }

      float evalBandMask(float y, vec4 b, float organicWave) {
        float enterT = evalRampDown(y, b.x, b.y, organicWave);
        float exitT = 1.0 - evalRampDown(y, b.z, b.w, -organicWave * 0.85);
        return enterT * exitT;
      }

      void main() {
        vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
        vec2 st = (vUv - 0.5) * aspect;
        vec2 mouseDelta = (vUv - uMouse) * aspect;
        float dist = length(mouseDelta);

        float mist = fbm(st * 1.25 + vec2(uPhase * 0.14, uScroll * 2.2));
        float wave = fbm(st * 1.85 - mouseDelta * exp(-dist * 2.2) * 0.35 + vec2(-uPhase * 0.1, uGradientDir * 0.65));

        vec3 deepBlue = vec3(0.039, 0.118, 0.412);    // deep cobalt shadow
        vec3 egyptian = vec3(0.063, 0.204, 0.651);    // #1034A6
        vec3 brightBlue = vec3(0.180, 0.392, 0.945);  // luminous azure highlight
        vec3 indigoBridge = vec3(0.125, 0.110, 0.425);// clean sapphire-indigo bridge
        vec3 deepRed = vec3(0.490, 0.012, 0.106);
        vec3 racingRed = vec3(0.851, 0.016, 0.161);   // #D90429
        vec3 racingYellow = vec3(1.0, 0.835, 0.0);    // #FFD500

        float sweep = clamp(
          0.52 + (vUv.x - 0.5) * cos(uGradientDir * 1.8) + (0.5 - vUv.y) * sin(uGradientDir * 1.8) + (mist - 0.5) * 0.55,
          0.0,
          1.0
        );

        vec3 blueTone = mix(deepBlue, egyptian, smoother5(clamp((mist - 0.2) / 0.65, 0.0, 1.0)));
        blueTone = mix(blueTone, brightBlue, smoothstep(0.62, 0.95, wave) * 0.32);
        vec3 redTone = mix(deepRed, racingRed, smoother5(clamp((wave - 0.18) / 0.7, 0.0, 1.0)));

        // Multi-stop Blue -> Deep Sapphire Indigo -> Racing Red blend without dull grey midtones
        float sweepS = smoother5(clamp((sweep - 0.16) / 0.72, 0.0, 1.0));
        vec3 vibrantCol = mix(blueTone, indigoBridge, sin(sweepS * 3.14159265) * 0.42);
        vibrantCol = mix(vibrantCol, redTone, sweepS);

        // Apply Racing Yellow highlights predominantly along crimson/warm-crest paths so blue never turns olive
        float warmSide = smoothstep(0.32, 0.86, sweep);
        float yellowCrest = smoothstep(0.56, 0.96, wave * 0.7 + mist * 0.38);
        float cursorGlow = exp(-dist * 2.55) * (0.18 + uMouseEnergy * 0.42);
        vibrantCol = mix(vibrantCol, brightBlue, cursorGlow * (1.0 - warmSide) * 0.42);
        vibrantCol = mix(vibrantCol, racingYellow, yellowCrest * warmSide * (uYellowMix * 0.54) + cursorGlow * warmSide * 0.36);

        // Sunlit Warm Ivory Paper (Airy Off-White -> Champagne Cream -> Delicate Tinted Veil, zero patchy grey)
        vec3 warmIvory = vec3(0.992, 0.976, 0.945);   // #FDF9F1
        vec3 sunlitChampagne = vec3(1.0, 0.949, 0.824); // #FFF2D2
        vec3 skyWhisper = vec3(0.938, 0.958, 1.0);
        vec3 blushWhisper = vec3(1.0, 0.938, 0.922);

        vec3 warmCol = mix(warmIvory, sunlitChampagne, smoother5(clamp(mist * 0.55 + sweep * 0.45, 0.0, 1.0)));
        warmCol = mix(warmCol, skyWhisper, smoothstep(0.52, 0.94, wave) * 0.34);
        warmCol = mix(warmCol, blushWhisper, smoothstep(0.58, 0.96, 1.0 - mist) * 0.24);
        warmCol = mix(warmCol, sunlitChampagne, cursorGlow * 0.35);

        // Viewport-exact multi-stop organic cloud horizon transition
        float horizonWave = (mist - 0.5) * 1.15 + (wave - 0.5) * 0.65 + sin(vUv.x * 3.2 + uPhase * 0.16 + uScroll * 4.2) * 0.24;
        horizonWave = clamp(horizonWave, -1.0, 1.0);

        float lightMask = uLightMix;
        if (uUseBands > 0.5) {
          float b1 = evalBandMask(vUv.y, uBand1, horizonWave);
          float b2 = evalBandMask(vUv.y, uBand2, horizonWave);
          lightMask = clamp(max(b1, b2), 0.0, 1.0);
        }

        float s = smoother5(lightMask);
        // Zero pow() on dynamic edge values so GLSL never hits NaN at s = 0 or s = 1
        float sinVal = max(0.0, sin(clamp(s, 0.0, 1.0) * 3.14159265));
        float bridgeBell = sinVal * (0.4 + 0.6 * sinVal);

        // Luminous Chromatic Horizon Bridge (Sky Azure on Blue side, Soft Golden Apricot on Red side — ZERO muddy grey!)
        vec3 coolSkyBridge = vec3(0.49, 0.64, 0.99);
        vec3 warmApricotBridge = vec3(1.0, 0.78, 0.46);
        vec3 horizonBridge = mix(coolSkyBridge, warmApricotBridge, smoother5(clamp((sweep - 0.18) / 0.68, 0.0, 1.0)));

        vec3 col = mix(vibrantCol, warmCol, s);
        col = mix(col, horizonBridge, bridgeBell * 0.44);

        // Preserve luminous airy margins inside sunlit bands instead of graying out cream corners
        float vignette = smoothstep(1.42, 0.28, length(vUv - 0.5));
        float edgeFloor = mix(0.84, 0.975, s);
        col *= mix(edgeFloor, 1.0, vignette);

        // Sub-LSB micro-dithering to eliminate any 8-bit display gradient banding
        float dither = (hash(gl_FragCoord.xy) - 0.5) * (1.25 / 255.0);
        col = clamp(col + vec3(dither), 0.0, 1.0);

        gl_FragColor = vec4(col, 1.0);
      }
    `,
    depthTest: false,
    depthWrite: false
  });
  const bgMesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), bgMat);
  bgMesh.frustumCulled = false;
  bgMesh.renderOrder = -10;
  scene.add(bgMesh);

  // 2. Sculpted Studio Lights (Warm White key + Egyptian Blue + Racing Red + Subtle Yellow Accent)
  const ambient = new THREE.AmbientLight(0x283668, 1.15);
  scene.add(ambient);

  const whiteKeyDir = new THREE.DirectionalLight(0xfffdf8, 2.5);
  whiteKeyDir.position.set(2.5, 6.5, 5.5);
  scene.add(whiteKeyDir);

  const bluePoint = new THREE.PointLight(0x2856eb, 7.6, 28);
  bluePoint.position.set(-4.2, 2.0, 4.2);
  scene.add(bluePoint);

  const redPoint = new THREE.PointLight(0xd90429, 6.8, 28);
  redPoint.position.set(4.0, -1.2, 4.0);
  scene.add(redPoint);

  // 3. Colourful 5-Material Studio Finish Library (Luminous Navy-Slate, Off-White, Egyptian Blue, Racing Red, Racing Yellow)
  const materials = {
    charcoal: new THREE.MeshPhysicalMaterial({
      color: 0x162458,
      roughness: 0.48,
      metalness: 0.18,
      clearcoat: 0.45,
      clearcoatRoughness: 0.28,
      envMapIntensity: 1.45
    }),
    white: new THREE.MeshPhysicalMaterial({
      color: 0xfaf4ea,
      roughness: 0.28,
      metalness: 0.04,
      clearcoat: 0.72,
      clearcoatRoughness: 0.16,
      envMapIntensity: 1.35
    }),
    blue: new THREE.MeshPhysicalMaterial({
      color: 0x1034a6,
      roughness: 0.18,
      metalness: 0.22,
      clearcoat: 1.0,
      clearcoatRoughness: 0.07,
      envMapIntensity: 2.05
    }),
    red: new THREE.MeshPhysicalMaterial({
      color: 0xd90429,
      roughness: 0.16,
      metalness: 0.2,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      envMapIntensity: 1.95
    }),
    yellow: new THREE.MeshPhysicalMaterial({
      color: 0xffd500,
      roughness: 0.14,
      metalness: 0.16,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      envMapIntensity: 1.85
    })
  };

  // 4. Sculpted Constellation (Blue/Red/Yellow Primary + Warm Cream & Deep Indigo)
  const geos = buildArchetypeGeometries();
  const clusterRoot = new THREE.Group();
  scene.add(clusterRoot);

  const SCULPTURE_SPECS = [
    { type: 0, mat: 'blue', hero: [0.05, 0.1, 0.55], rot: [0.35, 0.48, 0.2], scale: 1.15, split: [-2.8, 0.6, -1.2], weight: 1.1 },
    { type: 0, mat: 'white', hero: [1.55, 0.48, 0.25], rot: [0.7, -0.4, 0.55], scale: 0.96, split: [3.4, 0.9, -0.8], weight: 1.0 },
    { type: 0, mat: 'charcoal', hero: [-1.45, -0.35, 0.15], rot: [-0.4, 0.85, 0.3], scale: 1.04, split: [-3.5, -0.7, -0.9], weight: 1.05 },
    { type: 1, mat: 'red', hero: [0.95, -0.72, 0.65], rot: [0.5, 0.25, -0.6], scale: 1.05, split: [3.1, -1.1, -0.5], weight: 1.15 },
    { type: 2, mat: 'red', hero: [-0.95, 0.92, -0.3], rot: [0.4, -0.3, 0.85], scale: 1.08, split: [-3.2, 1.5, -1.6], weight: 0.9 },
    { type: 1, mat: 'white', hero: [-2.35, 0.35, -0.45], rot: [-0.55, 0.5, 0.35], scale: 0.92, split: [-4.0, 0.4, -1.4], weight: 0.95 },
    { type: 2, mat: 'blue', hero: [2.25, -0.15, -0.5], rot: [0.25, 0.7, -0.8], scale: 1.08, split: [4.1, 0.2, -1.4], weight: 0.9 },
    { type: 0, mat: 'yellow', hero: [-0.42, -1.08, 0.38], rot: [0.85, 0.2, -0.45], scale: 0.76, split: [-2.6, -1.6, -1.1], weight: 1.1 },
    { type: 1, mat: 'yellow', hero: [0.55, 1.1, -0.65], rot: [-0.3, -0.75, 0.4], scale: 0.84, split: [2.8, 1.7, -1.7], weight: 0.85 },
    { type: 0, mat: 'blue', hero: [-2.05, -1.18, -1.1], rot: [0.2, 0.9, 0.7], scale: 0.84, split: [-4.3, -1.4, -2.0], weight: 0.75 },
    { type: 2, mat: 'white', hero: [1.95, 1.05, -1.15], rot: [-0.45, 0.35, -0.65], scale: 0.86, split: [4.2, 1.4, -2.1], weight: 0.75 },
    { type: 1, mat: 'red', hero: [-2.9, 1.15, -1.35], rot: [0.65, -0.55, 0.25], scale: 0.78, split: [-4.5, 1.9, -2.2], weight: 0.7 },
    { type: 0, mat: 'charcoal', hero: [2.85, -1.05, -1.25], rot: [-0.3, 0.65, 0.9], scale: 0.84, split: [4.6, -1.5, -2.0], weight: 0.7 },
    { type: 2, mat: 'charcoal', hero: [0.05, 1.54, -1.38], rot: [0.55, 0.2, -0.5], scale: 0.76, split: [2.9, 2.2, -2.4], weight: 0.65 },
    { type: 1, mat: 'blue', hero: [-0.55, -1.6, -1.42], rot: [-0.6, -0.2, 0.75], scale: 0.8, split: [-3.1, -2.1, -2.4], weight: 0.65 }
  ];

  const sculptors = SCULPTURE_SPECS.map((spec, idx) => {
    const meshGroup = instantiateSculpture(spec.type, materials[spec.mat], geos);
    meshGroup.scale.setScalar(spec.scale);
    clusterRoot.add(meshGroup);
    return {
      mesh: meshGroup,
      spec,
      idx,
      offsetX: 0,
      offsetY: 0,
      rotOffsetX: 0,
      rotOffsetY: 0
    };
  });

  // 5. Twin Sweeping Architectural Ribbons Bridging Chapters
  const ribbonCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-8.5, 2.4, -3.5),
    new THREE.Vector3(-3.2, -1.1, -2.1),
    new THREE.Vector3(0.4, 1.5, -1.8),
    new THREE.Vector3(4.2, -0.9, -2.3),
    new THREE.Vector3(8.8, 2.1, -3.8)
  ]);
  const ribbonGeo = new THREE.TubeGeometry(ribbonCurve, 120, 0.085, 14, false);
  const ribbonMat = new THREE.MeshPhysicalMaterial({
    color: 0x1034a6,
    roughness: 0.22,
    metalness: 0.35,
    clearcoat: 1.0,
    clearcoatRoughness: 0.1,
    envMapIntensity: 1.9,
    transparent: true,
    opacity: 0.82
  });
  const accentCurveGeo = new THREE.TubeGeometry(ribbonCurve, 120, 0.025, 10, false);
  const accentCurveMat = new THREE.MeshBasicMaterial({
    color: 0xd90429,
    transparent: true,
    opacity: 0.68
  });

  const ribbonGroup = new THREE.Group();
  const ribbonMain = new THREE.Mesh(ribbonGeo, ribbonMat);
  const ribbonRedLine = new THREE.Mesh(accentCurveGeo, accentCurveMat);
  ribbonRedLine.position.y = 0.095;
  ribbonGroup.add(ribbonMain, ribbonRedLine);
  scene.add(ribbonGroup);

  // 6. Subtle Cursor-Reactive Depth Motes (Settling Calmly When Stationary)
  const P_COUNT = 380;
  const pBase = new Float32Array(P_COUNT * 3);
  const pCurrent = new Float32Array(P_COUNT * 3);
  const pColors = new Float32Array(P_COUNT * 3);
  const pDepth = new Float32Array(P_COUNT);

  const colRed = new THREE.Color(0xd90429);
  const colBlue = new THREE.Color(0x2856eb);
  const colYellow = new THREE.Color(0xffd500);
  const colWhite = new THREE.Color(0xfffdf8);

  for (let i = 0; i < P_COUNT; i++) {
    const ix = i * 3;
    const x = (((i * 79) % 1000) / 1000 - 0.5) * 20;
    const y = (((i * 193) % 1000) / 1000 - 0.5) * 11;
    const z = (((i * 307) % 1000) / 1000 - 0.5) * 11 - 2.0;

    pBase[ix] = x;
    pBase[ix + 1] = y;
    pBase[ix + 2] = z;

    pCurrent[ix] = x;
    pCurrent[ix + 1] = y;
    pCurrent[ix + 2] = z;
    pDepth[i] = 0.4 + ((i * 37) % 100) / 100;

    const pick = i % 10;
    const c = pick < 2 ? colRed : pick < 5 ? colBlue : pick < 7 ? colYellow : colWhite;
    pColors[ix] = c.r;
    pColors[ix + 1] = c.g;
    pColors[ix + 2] = c.b;
  }

  const pGeo = new THREE.BufferGeometry();
  const pAttr = new THREE.BufferAttribute(pCurrent, 3);
  pGeo.setAttribute('position', pAttr);
  pGeo.setAttribute('color', new THREE.BufferAttribute(pColors, 3));

  const particles = new THREE.Points(
    pGeo,
    new THREE.PointsMaterial({ size: 0.036, vertexColors: true, transparent: true, opacity: 0.65 })
  );
  scene.add(particles);

  // Physics / Scroll / Pointer State
  let targetScroll = 0;
  let smoothScroll = 0;
  let targetMouseX = 0;
  let targetMouseY = 0;
  let smoothMouseX = 0;
  let smoothMouseY = 0;
  let mouseEnergy = 0;
  let interactionPhase = 0;
  let rafId = null;
  let isDirty = true;

  const scheduleTick = () => {
    isDirty = true;
    if (!reducedMotion && rafId === null) {
      rafId = requestAnimationFrame(renderFrame);
    }
  };

  const setScrollProgress = (p) => {
    targetScroll = Math.max(0, Math.min(1, p));
    if (reducedMotion) {
      smoothScroll = targetScroll;
      renderFrame();
    } else {
      scheduleTick();
    }
  };

  const updatePointerTarget = (clientX, clientY) => {
    const nx = (clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
    const ny = -((clientY / Math.max(window.innerHeight, 1)) * 2 - 1);
    const delta = Math.hypot(nx - targetMouseX, ny - targetMouseY);
    targetMouseX = nx;
    targetMouseY = ny;
    mouseEnergy = Math.min(1.0, mouseEnergy + delta * 1.5);
    bgUniforms.uMouse.value.set(clientX / Math.max(window.innerWidth, 1), 1 - clientY / Math.max(window.innerHeight, 1));
    scheduleTick();
  };

  let cachedBands = null;
  let lastScrollY = window.scrollY || 0;

  const measureSectionBounds = () => {
    const aboutEl = document.getElementById('about');
    const showcaseEl = document.getElementById('showcase');
    const projectsEl = document.getElementById('projects');
    const skillsEl = document.getElementById('skills');
    const expEl = document.getElementById('experience');
    const contactEl = document.getElementById('contact');
    if (!aboutEl || !showcaseEl || !projectsEl || !skillsEl || !expEl || !contactEl) {
      cachedBands = null;
      return;
    }

    const sy = window.scrollY || window.pageYOffset || 0;
    const metrics = (el) => {
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      const pt = parseFloat(cs.paddingTop) || 0;
      const pb = parseFloat(cs.paddingBottom) || 0;
      const top = r.top + sy;
      const bottom = r.bottom + sy;
      return { top, bottom, pt, pb };
    };

    const ab = metrics(aboutEl);
    const sh = metrics(showcaseEl);
    const pr = metrics(projectsEl);
    const sk = metrics(skillsEl);
    const ex = metrics(expEl);
    const co = metrics(contactEl);

    cachedBands = {
      b1EnterStart: ab.top + 4,
      b1EnterEnd: ab.top + Math.max(ab.pt * 0.52, 26),
      b1ExitStart: ab.bottom - Math.max(ab.pb * 0.56, 26),
      b1ExitEnd: sh.top + Math.max(sh.pt * 0.56, 30),
      b2EnterStart: pr.bottom - Math.max(pr.pb * 0.72, 24),
      b2EnterEnd: sk.top + Math.max(sk.pt * 0.52, 26),
      b2ExitStart: ex.bottom - Math.max(ex.pb * 0.56, 26),
      b2ExitEnd: co.top + Math.max(co.pt * 0.56, 30)
    };
  };

  measureSectionBounds();
  const bodyObserver = typeof ResizeObserver !== 'undefined'
    ? new ResizeObserver(() => {
        measureSectionBounds();
        scheduleTick();
      })
    : null;
  if (bodyObserver && document.body) {
    bodyObserver.observe(document.body);
  }

  const handleResize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    bgUniforms.uResolution.value.set(w, h);
    measureSectionBounds();
    scheduleTick();
  };

  const handleNativeScroll = () => {
    const nowY = window.scrollY || window.pageYOffset || 0;
    if (Math.abs(nowY - lastScrollY) > 0.5) {
      lastScrollY = nowY;
      scheduleTick();
    }
  };

  const handlePointerMove = (e) => updatePointerTarget(e.clientX, e.clientY);
  const handleTouchMove = (e) => {
    if (e.touches && e.touches.length > 0) {
      updatePointerTarget(e.touches[0].clientX, e.touches[0].clientY);
    }
  };

  window.addEventListener('resize', handleResize);
  window.addEventListener('scroll', handleNativeScroll, { passive: true });
  window.addEventListener('load', () => {
    measureSectionBounds();
    scheduleTick();
  });
  window.addEventListener('pointermove', handlePointerMove, { passive: true });
  window.addEventListener('touchmove', handleTouchMove, { passive: true });

  function renderFrame() {
    rafId = null;

    const scrollDelta = targetScroll - smoothScroll;
    const mxDelta = targetMouseX - smoothMouseX;
    const myDelta = targetMouseY - smoothMouseY;

    if (!reducedMotion) {
      smoothScroll += scrollDelta * 0.11;
      smoothMouseX += mxDelta * 0.085;
      smoothMouseY += myDelta * 0.085;
      interactionPhase += Math.hypot(mxDelta, myDelta) * 0.7;
      mouseEnergy *= 0.9;
      if (mouseEnergy < 0.002) mouseEnergy = 0;
    }

    const k = sampleChapter(smoothScroll);
    const isNarrow = window.innerWidth < 860;
    const xMult = isNarrow ? 0.42 : 1.0;

    bgUniforms.uPhase.value = interactionPhase;
    bgUniforms.uScroll.value = smoothScroll;
    bgUniforms.uYellowMix.value = k.yellowMix;
    bgUniforms.uGradientDir.value = k.gradientDir;
    bgUniforms.uLightMix.value = k.lightMix;
    bgUniforms.uMouseEnergy.value = mouseEnergy;

    if (cachedBands) {
      const sy = window.scrollY || window.pageYOffset || 0;
      const vh = Math.max(window.innerHeight || 1, 1);
      const toUvY = (docY) => 1.0 - (docY - sy) / vh;
      bgUniforms.uBand1.value.set(
        toUvY(cachedBands.b1EnterStart),
        toUvY(cachedBands.b1EnterEnd),
        toUvY(cachedBands.b1ExitStart),
        toUvY(cachedBands.b1ExitEnd)
      );
      bgUniforms.uBand2.value.set(
        toUvY(cachedBands.b2EnterStart),
        toUvY(cachedBands.b2EnterEnd),
        toUvY(cachedBands.b2ExitStart),
        toUvY(cachedBands.b2ExitEnd)
      );
      bgUniforms.uUseBands.value = 1.0;
    } else {
      bgUniforms.uUseBands.value = 0.0;
    }

    // Responsive camera adjustment so Hero cluster sits centered inside both Desktop & Mobile apertures
    const heroFade = 1.0 - smoothstep01(smoothScroll * 4.5);
    const mobileDrop = isNarrow ? heroFade * -0.52 : 0.0;
    camera.fov = k.fov + (isNarrow ? 6 : 0);
    camera.updateProjectionMatrix();
    camera.position.set(
      k.camX * xMult + smoothMouseX * 0.44,
      k.camY + smoothMouseY * 0.26,
      k.camZ + (isNarrow ? 2.4 : 0)
    );
    camera.lookAt(k.lookX * xMult + smoothMouseX * 0.14, k.lookY + smoothMouseY * 0.1, 0);

    // Dynamic Studio Lights Follow Pointer & Chapter
    whiteKeyDir.intensity = k.whiteKey;
    bluePoint.intensity = k.blueLight + mouseEnergy * 1.6;
    redPoint.intensity = k.redLight + mouseEnergy * 1.8;
    bluePoint.position.set(-4.0 + smoothMouseX * 3.8, 1.8 + smoothMouseY * 2.4, 4.2);
    redPoint.position.set(3.8 - smoothMouseX * 3.2, -1.0 - smoothMouseY * 2.0, 4.2);

    // Sculpted Cluster Choreography + Magnetic Cursor Physics
    const cScale = k.clusterScale * (isNarrow ? 0.84 : 1.0);
    clusterRoot.scale.setScalar(cScale);
    clusterRoot.position.set(smoothMouseX * -0.18, k.clusterY + mobileDrop + smoothMouseY * -0.12, 0);
    clusterRoot.rotation.set(k.clusterRotX + smoothMouseY * 0.08, k.clusterRotY + smoothMouseX * 0.14, 0);

    const worldCurX = smoothMouseX * 4.4;
    const worldCurY = smoothMouseY * 2.6 + (k.clusterY + mobileDrop) * 0.45;
    let objMoving = false;

    for (let i = 0; i < sculptors.length; i++) {
      const item = sculptors[i];
      const { spec, mesh } = item;

      const baseX = (spec.hero[0] + spec.split[0] * k.split) * (isNarrow ? 0.62 : 1.0);
      const baseY = spec.hero[1] + spec.split[1] * k.split;
      const baseZ = spec.hero[2] + spec.split[2] * k.spreadZ;

      const dx = baseX - worldCurX;
      const dy = baseY - worldCurY;
      const dist = Math.hypot(dx, dy);
      const prox = dist < 2.8 ? (1.0 - dist / 2.8) : 0.0;

      const targetOffX = (dx / Math.max(dist, 0.25)) * prox * 0.48 * spec.weight + smoothMouseX * 0.22 * spec.weight;
      const targetOffY = (dy / Math.max(dist, 0.25)) * prox * 0.42 * spec.weight + smoothMouseY * 0.22 * spec.weight;
      const targetRotX = smoothMouseY * 0.35 * spec.weight + prox * 0.45 * Math.sin(item.idx + 1.0);
      const targetRotY = smoothMouseX * 0.42 * spec.weight + prox * 0.55 * Math.cos(item.idx + 0.5);

      if (!reducedMotion) {
        item.offsetX += (targetOffX - item.offsetX) * 0.09;
        item.offsetY += (targetOffY - item.offsetY) * 0.09;
        item.rotOffsetX += (targetRotX - item.rotOffsetX) * 0.09;
        item.rotOffsetY += (targetRotY - item.rotOffsetY) * 0.09;
        if (
          Math.abs(targetOffX - item.offsetX) > 0.0004 ||
          Math.abs(targetOffY - item.offsetY) > 0.0004 ||
          Math.abs(targetRotX - item.rotOffsetX) > 0.0004
        ) {
          objMoving = true;
        }
      } else {
        item.offsetX = targetOffX;
        item.offsetY = targetOffY;
        item.rotOffsetX = targetRotX;
        item.rotOffsetY = targetRotY;
      }

      mesh.position.set(baseX + item.offsetX, baseY + item.offsetY, baseZ);
      mesh.rotation.set(
        spec.rot[0] + item.rotOffsetX + smoothScroll * (item.idx % 2 === 0 ? 1.4 : -1.2),
        spec.rot[1] + item.rotOffsetY + smoothScroll * (item.idx % 2 === 0 ? -1.1 : 1.5),
        spec.rot[2] + smoothScroll * 0.55
      );
    }

    // Chapter Ribbon Bridge Transformation
    ribbonGroup.scale.setScalar(k.ribbonScale * (isNarrow ? 0.78 : 1.0));
    ribbonGroup.position.set(smoothMouseX * 0.28, k.ribbonY + mobileDrop * 0.65 + smoothMouseY * 0.2, -1.0);
    ribbonGroup.rotation.set(smoothScroll * 0.65 + smoothMouseY * 0.06, smoothMouseX * 0.1, k.ribbonRotZ);

    // Subtle Pointer-Reactive Spatial Dust
    const pCurX = smoothMouseX * 5.0;
    const pCurY = smoothMouseY * 3.0;
    for (let i = 0; i < P_COUNT; i++) {
      const ix = i * 3;
      const d = pDepth[i];
      const bx = pBase[ix] + smoothMouseX * 0.55 * d;
      const by = pBase[ix + 1] + Math.sin(bx * 0.35 + smoothScroll * 5.0) * 0.25 + smoothMouseY * 0.45 * d;
      const bz = pBase[ix + 2] + ((smoothScroll * 5.2 + i * 0.01) % 4.0) - 2.0;

      const dx = bx - pCurX;
      const dy = by - pCurY;
      const d2 = dx * dx + dy * dy;
      const push = d2 < 4.2 ? (1.0 - d2 / 4.2) * 0.55 : 0.0;

      pCurrent[ix] = bx + dx * push;
      pCurrent[ix + 1] = by + dy * push;
      pCurrent[ix + 2] = bz;
    }
    pAttr.needsUpdate = true;

    renderer.render(scene, camera);

    const settled =
      !objMoving &&
      Math.abs(scrollDelta) < 0.0002 &&
      Math.abs(mxDelta) < 0.0002 &&
      Math.abs(myDelta) < 0.0002 &&
      mouseEnergy === 0;

    if (!reducedMotion && (!settled || isDirty)) {
      isDirty = false;
      if (!settled) {
        rafId = requestAnimationFrame(renderFrame);
      }
    }
  }

  renderFrame();

  return {
    setScrollProgress,
    refreshBounds: () => {
      measureSectionBounds();
      scheduleTick();
    },
    destroy: () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (bodyObserver) bodyObserver.disconnect();
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('scroll', handleNativeScroll);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('touchmove', handleTouchMove);
      geos.disposeAll();
      ribbonGeo.dispose();
      ribbonMat.dispose();
      accentCurveGeo.dispose();
      accentCurveMat.dispose();
      pGeo.dispose();
      Object.values(materials).forEach((m) => m.dispose());
      envTarget.dispose();
      renderer.dispose();
    }
  };
}
