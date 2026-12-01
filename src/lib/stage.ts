import * as THREE from "three";
import { loadTextures, createStudioEnvironment } from "./textures";
import { createKeyboard } from "./keyboard";
import { createRig } from "./rig";
import { createPost } from "./post";
import { createPreloader } from "./preloader";
import { createScroll, type Scroll } from "./scroll";
import { createLabels } from "./labels";
import { createKeyHover } from "./hover";
import { KEYS, VIBE, ACCEPT_INDEX } from "./layout";
import {
  STAGE_SECTIONS,
  isStageSection,
  isPortfolioTarget,
  type NavSection,
  type UiRefs,
} from "./ui";

export interface Stage {
  desk: number;
  idle: number;
  shadow: number;
  tilt: number;
  hoverKeys: number;
  light: number;
  rim: number;
  rake: number;
  kbPose: { y: number; rx: number; ry: number; rz: number };
  focusOverride: "keyStack" | null;
}

const FONTS = [
  '400 1em "Instrument Sans"',
  '500 1em "Instrument Sans"',
  '600 1em "Instrument Sans"',
  '600 1em "Fraunces"',
];

export interface Experience {
  goToSection: (name: string) => void;
  skipPreloader: () => void;
  dispose: () => void;
}

export async function startExperience({
  canvas,
  ui,
  onSection,
  cancelled,
}: {
  canvas: HTMLCanvasElement;
  ui: UiRefs;
  onSection: (name: NavSection | null) => void;
  cancelled: AbortSignal;
}): Promise<Experience | null> {
  const [textures] = await Promise.all([loadTextures(), ...FONTS.map((f) => document.fonts.load(f))]);
  if (cancelled.aborted) return null;
  const abort = new AbortController();
  const { signal } = abort;

  history.scrollRestoration = "manual";
  if (!location.hash || location.hash === "#overview") {
    scrollTo(0, 0);
  }

  const params = import.meta.env.DEV ? new URLSearchParams(location.search) : new URLSearchParams();
  const FROZEN = params.has("t") || params.has("p");

  /* ----------------------------------------------------------- renderer */

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: false,
    stencil: false,
    depth: false,
    powerPreference: "default",
  });
  const DPR_CAP = Math.min(devicePixelRatio, 1.75);
  let dprScale = 1;
  renderer.setPixelRatio(DPR_CAP);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0e0f12);
  const env = createStudioEnvironment(renderer);
  scene.environment = env;
  scene.environmentIntensity = 0.85;

  const camera = new THREE.PerspectiveCamera(32, innerWidth / innerHeight, 0.3, 400);

  /* -------------------------------------------------------------- stage */

  const kb = createKeyboard(textures);
  scene.add(kb.root);

  const deskMat = new THREE.MeshLambertMaterial({ color: 0x111318 });
  const deskColor = deskMat.color.clone();
  const desk = new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), deskMat);
  desk.receiveShadow = true;
  scene.add(desk);

  const keyLight = new THREE.SpotLight(0xf6f7ff, 2.9, 0, 0.44, 1, 0);
  keyLight.position.set(-8, 36, 22);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.near = 15;
  keyLight.shadow.camera.far = 90;
  keyLight.shadow.bias = -0.0002;
  keyLight.shadow.normalBias = 0.02;
  keyLight.shadow.radius = 3;
  scene.add(keyLight, keyLight.target);

  const rim = new THREE.DirectionalLight(0xffe1cf, 1.35);
  const RIM_HOME = new THREE.Vector3(5, 10, -26);
  const RAKE_DIR = new THREE.Vector3(14, 1.7, 8);
  rim.position.copy(RIM_HOME);
  scene.add(rim);

  const stage: Stage = {
    desk: 0,
    idle: 0,
    shadow: 1,
    tilt: 0,
    hoverKeys: 0,
    light: 1,
    rim: 1,
    rake: 0,
    kbPose: { y: 0, rx: 0, ry: 0, rz: 0 },
    focusOverride: null,
  };

  const rowFocus = new THREE.Vector3(VIBE.reduce((x, i) => x + KEYS[i].x, 0) / VIBE.length, 2.0, KEYS[VIBE[0]].z);
  const focusTmp = new THREE.Vector3();

  const rig = createRig(signal);
  const lean = { x: 0, y: 0, vx: 0, vy: 0 };
  function springLean(dt: number) {
    const h = Math.min(dt, 1 / 30);
    lean.vx += ((rig.pointer.x - lean.x) * 38 - lean.vx * 8.5) * h;
    lean.vy += ((rig.pointer.y - lean.y) * 38 - lean.vy * 8.5) * h;
    lean.x += lean.vx * h;
    lean.y += lean.vy * h;
  }

  const post = createPost(renderer, scene, camera);
  const labels = createLabels({ kb, camera, root: ui.labels });
  const hover = createKeyHover({ kb, camera, signal });

  let W = 0;
  let H = 0;
  function resize() {
    W = innerWidth;
    H = innerHeight;
    renderer.setSize(W, H, false);
    post.composer.setSize(W, H, false);
  }
  addEventListener("resize", resize, { signal });
  resize();

  /* ----------------------------------------------------------- sequence */

  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let scroll: Scroll | null = null;
  const preloader = createPreloader({ kb, rig, post, stage, ui, onDone: finishPreloader });

  function finishPreloader() {
    if (scroll) return;
    preloader.tl.pause();
    preloader.update();
    document.body.classList.remove("is-locked");
    scroll = createScroll({ kb, rig, post, stage, ui, signal });
  }

  function skipPreloader() {
    if (scroll) return;
    preloader.tl.seek(preloader.end);
    finishPreloader();
  }

  function goToSection(name: string) {
    skipPreloader();
    if (isStageSection(name)) {
      scroll!.goTo(STAGE_SECTIONS[name]);
      history.replaceState(null, "", name === "overview" ? location.pathname : `#${name}`);
      return;
    }
    if (isPortfolioTarget(name)) {
      scroll!.pin(1);
      const target = document.getElementById(name);
      if (target) {
        target.scrollIntoView({ behavior: reduced ? "instant" : "smooth", block: "start" });
        history.replaceState(null, "", `#${name}`);
      }
    }
  }

  let activeSection: NavSection | null | undefined;
  function computeSection(): NavSection | null {
    if (!scroll) return "overview";
    const max = scroll.maxScroll();
    if (scrollY < max + innerHeight * 0.25) {
      return scroll.progress() < 0.2 ? "overview" : "craft";
    }
    const threshold = innerHeight * 0.42;
    const checks: [string, NavSection][] = [
      ["contact", "contact"],
      ["experience", "experience"],
      ["capabilities", "experience"],
      ["work", "work"],
      ["featured", "work"],
    ];
    for (const [id, section] of checks) {
      const el = document.getElementById(id);
      if (el && el.getBoundingClientRect().top <= threshold) return section;
    }
    return "work";
  }

  function markSection() {
    const name = computeSection();
    if (name === activeSection) return;
    activeSection = name;
    onSection(name);
  }

  const impatient = () => preloader.tl.time() > 0.7 && skipPreloader();
  addEventListener("wheel", (e) => e.deltaY > 30 && impatient(), { passive: true, signal });
  addEventListener("touchmove", impatient, { passive: true, signal });
  addEventListener("keydown", (e) => ["ArrowDown", "PageDown", " ", "Escape"].includes(e.key) && impatient(), { signal });

  /* --------------------------------------------------------------- loop */

  let last = performance.now();

  function frame(now = performance.now()) {
    const dt = FROZEN ? 0 : Math.min(0.1, Math.max(0, (now - last) / 1000));
    last = now;
    const t = FROZEN ? 0 : now / 1000;

    if (scroll) {
      scroll.update(dt);
      markSection();
      // Pause heavy 3D rendering when the opaque portfolio below completely covers the viewport
      if (scroll.isCovered()) return;
    } else {
      preloader.advance(dt);
      preloader.update();
      markSection();
    }

    const idle = stage.idle;
    springLean(dt);
    const tilt = stage.tilt;
    kb.root.position.y = stage.kbPose.y + Math.sin(t * 0.9) * 0.16 * idle - lean.y * 0.3 * tilt;
    kb.root.rotation.set(
      stage.kbPose.rx + Math.sin(t * 0.7 + 1) * 0.012 * idle + lean.y * 0.07 * tilt,
      stage.kbPose.ry + Math.sin(t * 0.45) * 0.02 * idle + lean.x * 0.15 * tilt,
      stage.kbPose.rz + Math.sin(t * 0.55) * 0.012 * idle - lean.x * 0.03 * tilt,
    );
    kb.root.updateMatrixWorld();
    hover.update(dt, stage.hoverKeys);
    kb.update();

    deskMat.color.copy(deskColor).multiplyScalar(stage.desk);
    desk.visible = stage.desk > 0.002;
    keyLight.target.position.set(0, kb.root.position.y, 0);
    keyLight.shadow.intensity = stage.shadow;
    keyLight.intensity = 2.9 * stage.light;
    rim.position.lerpVectors(RIM_HOME, RAKE_DIR, stage.rake);
    rim.intensity = THREE.MathUtils.lerp(1.35 * stage.light * stage.rim, 1.35, stage.rake);
    scene.environmentIntensity = 0.85 * (0.28 + 0.72 * stage.light);

    rig.apply(camera, W, H, dt);
    camera.updateMatrixWorld();
    if (stage.focusOverride === "keyStack") kb.keyPart(ACCEPT_INDEX, "switch", post.focusTarget);
    else post.focusTarget.lerpVectors(rig.target, kb.root.localToWorld(focusTmp.copy(rowFocus)), post.fx.focusRow);
    post.apply();

    labels.update(W, H, scroll?.glow);
    kb.renderGlow(renderer, scene);
    post.composer.render(dt);
  }

  renderer.compile(scene, camera);

  let slowFor = 0;
  let fastFor = 0;
  function adaptResolution(interval: number) {
    if (interval > 1 / 40) slowFor += interval;
    else slowFor = Math.max(0, slowFor - interval * 0.5);
    if (interval < 1 / 57) fastFor += interval;
    else fastFor = 0;
    let next = dprScale;
    if (slowFor > 1) next = Math.max(0.8 / DPR_CAP, dprScale - 0.12);
    else if (fastFor > 4) next = Math.min(1, dprScale + 0.06);
    if (next !== dprScale) {
      dprScale = next;
      slowFor = fastFor = 0;
      renderer.setPixelRatio(DPR_CAP * dprScale);
      post.composer.setSize(W, H, false);
    }
  }

  let lastInput = performance.now();
  for (const type of ["pointermove", "pointerdown", "wheel", "scroll", "keydown", "touchstart"]) {
    addEventListener(type, () => (lastInput = performance.now()), { passive: true, signal });
  }
  let tick = 0;
  let lastLoop = 0;
  function loop(now: number) {
    if (scroll !== null && scroll.isCovered()) {
      ui.stageUi.style.opacity = "0";
      ui.stageUi.style.visibility = "hidden";
      markSection();
      return;
    }
    const resting = scroll !== null && scroll.isSettled() && now - lastInput > 1500;
    if (resting && tick++ % 2) return;
    if (!resting && lastLoop && scroll && !FROZEN) adaptResolution((now - lastLoop) / 1000);
    lastLoop = resting ? 0 : now;
    frame(now);
  }

  renderer.setAnimationLoop(loop);

  const hash = location.hash.slice(1);
  if (params.has("t")) {
    preloader.tl.seek(Number(params.get("t")));
  } else if (params.has("p")) {
    skipPreloader();
    scroll!.pin(Number(params.get("p")));
  } else if (isStageSection(hash) && hash !== "overview") {
    skipPreloader();
    const p = STAGE_SECTIONS[hash];
    scrollTo({ top: p * scroll!.maxScroll(), behavior: "instant" });
    scroll!.pin(p);
  } else if (isPortfolioTarget(hash) || hash.startsWith("project=")) {
    skipPreloader();
    scroll!.pin(1);
    requestAnimationFrame(() => {
      const targetId = hash.startsWith("project=") ? "work" : hash;
      document.getElementById(targetId)?.scrollIntoView({ behavior: "instant" });
    });
  } else if (reduced) {
    skipPreloader();
  } else {
    preloader.play();
  }

  return {
    goToSection,
    skipPreloader,
    dispose() {
      abort.abort();
      renderer.setAnimationLoop(null);
      preloader.tl.kill();
      (scroll as Scroll | null)?.dispose();
      post.composer.dispose();
      kb.dispose();
      env.dispose();
      deskMat.dispose();
      desk.geometry.dispose();
      renderer.dispose();
    },
  };
}
