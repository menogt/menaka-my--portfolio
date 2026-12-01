import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { KEYS, BODY_W, BODY_D, U, CAP_GAP, type Key } from "./layout";
export interface LegendAtlas { texture: THREE.Texture; rects: [number, number, number, number][] }
export interface SurfaceMaps { metalNormal: THREE.Texture; capNormal: THREE.Texture; smudge: THREE.Texture; capSmudge: THREE.Texture }

export const LAYERS = {
  caps: { y: 1.93, lift: 10.0 }, // 1.64–2.22
  switch: { y: 1.12, lift: 7.2 },
  plate: { y: 1.045, lift: 4.6 }, // 0.97–1.12
  foam: { y: 0.825, lift: 1.9 }, // 0.70–0.95
  pcb: { y: 0.6, lift: -1.4 }, // 0.52–0.68
  battery: { y: 0.3, lift: -3.9 },
  base: { y: 0.575, lift: -7.2 }, // the case, 0–1.15
};
export type LayerName = keyof typeof LAYERS;
export const LAYER_ORDER: LayerName[] = ["caps", "switch", "plate", "foam", "pcb", "battery", "base"];

const CAP = { h: 0.58, inset: 0.12, rBot: 0.13, rTop: 0.2, fillet: 0.07, dish: 0.032, wall: 0.1 };
export const CAP_H = CAP.h;
const PLATE_H = 0.15;
const CUTOUT = 1.4; // 14 mm
const TOP = { base: 1.5, top: 1.2, h: 0.44, ring: 0.33 };
const STEM = { y: 0.66 };
const HOVER_LIFT = 0.24;
const PAD_Y = 0.006;

export const WHITE = new THREE.Color(0.84, 0.9, 1.0);
const CAP_BODY = new THREE.Color(0x2d313c);
const CAP_MOD = new THREE.Color(0x1d2028);
const CAP_VIBE = new THREE.Color(0xe0482e);
const CAP_ACCEPT = new THREE.Color(0x28a55f);
export const GLOW = new THREE.Color(1.0, 0.48, 0.2);
const PCB_LIFT = "vec3(0.025, 0.055, 0.065)";

const capColor = (k: Key) => {
  if (k.vibe) return k.vibe === "accept" ? CAP_ACCEPT : CAP_VIBE;
  return k.legend.c || k.legend.t || k.id === "space" ? CAP_BODY : CAP_MOD;
};

const STABS = KEYS.map((k) => ({ k, u: (k.w + CAP_GAP) / U }))
  .filter((s) => s.u >= 2)
  .map((s) => ({ ...s, half: (s.u >= 3 ? 3.81 : 2.38) / 2 }));

/* ------------------------------------------------------------- geometry */

function rrect<P extends THREE.Path>(p: P, w: number, h: number, r: number, cx = 0, cy = 0): P {
  r = Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4);
  const x0 = cx - w / 2;
  const x1 = cx + w / 2;
  const y0 = cy - h / 2;
  const y1 = cy + h / 2;
  p.moveTo(x0 + r, y0);
  p.lineTo(x1 - r, y0);
  p.absarc(x1 - r, y0 + r, r, -Math.PI / 2, 0, false);
  p.lineTo(x1, y1 - r);
  p.absarc(x1 - r, y1 - r, r, 0, Math.PI / 2, false);
  p.lineTo(x0 + r, y1);
  p.absarc(x0 + r, y1 - r, r, Math.PI / 2, Math.PI, false);
  p.lineTo(x0, y0 + r);
  p.absarc(x0 + r, y0 + r, r, Math.PI, Math.PI * 1.5, false);
  return p;
}

function slab(w: number, d: number, h: number, r: number, bevel = 0, segs = 8, holes: THREE.Path[] = [], bevelSegs = 3) {
  const shape = rrect(new THREE.Shape(), w - 2 * bevel, d - 2 * bevel, Math.max(r - bevel, 0.01));
  shape.holes = holes;
  const depth = h - 2 * bevel;
  const g = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: bevel > 0 ? bevelSegs : 0,
    curveSegments: segs,
  });
  g.rotateX(-Math.PI / 2);
  g.translate(0, -depth / 2, 0);
  g.computeVertexNormals();
  return g;
}

const flat = (g: THREE.BufferGeometry) => (g.index ? g.toNonIndexed() : g);
const merge = (list: THREE.BufferGeometry[]) => mergeGeometries(list)!;

function flatPlane(w = 1, d = 1) {
  return new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2);
}

type P2 = [number, number];
type P3 = [number, number, number];

const PER_CORNER = 5;
function outline(w: number, d: number, r: number): P2[] {
  r = Math.max(0.005, Math.min(r, w / 2 - 1e-3, d / 2 - 1e-3));
  const pts: P2[] = [];
  const cs: P3[] = [
    [w / 2 - r, d / 2 - r, 0],
    [-(w / 2 - r), d / 2 - r, Math.PI / 2],
    [-(w / 2 - r), -(d / 2 - r), Math.PI],
    [w / 2 - r, -(d / 2 - r), Math.PI * 1.5],
  ];
  for (const [cx, cz, a0] of cs) {
    for (let i = 0; i <= PER_CORNER; i++) {
      const a = a0 + (i / PER_CORNER) * (Math.PI / 2);
      pts.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]);
    }
  }
  return pts;
}

function loft(rings: P3[][], { out = true } = {}) {
  const pos: number[] = [];
  const uvs: number[] = [];
  const idx: number[] = [];
  const starts: number[] = [];
  rings.forEach((ring, r) => {
    starts.push(pos.length / 3);
    ring.forEach(([x, y, z], i) => {
      pos.push(x, y, z);
      uvs.push(i / ring.length, r / (rings.length - 1));
    });
  });
  for (let r = 0; r < rings.length - 1; r++) {
    const A = starts[r];
    const B = starts[r + 1];
    const n = rings[r].length;
    const m = rings[r + 1].length;
    for (let i = 0; i < Math.max(n, m); i++) {
      const a0 = A + (i % n);
      const a1 = A + ((i + 1) % n);
      const b0 = B + (i % m);
      const b1 = B + ((i + 1) % m);
      const tris: P3[] = [];
      if (n > 1) tris.push([a0, b0, a1]);
      if (m > 1) tris.push([a1, b0, b1]);
      for (const [p, q, s] of tris) idx.push(...(out ? [p, q, s] : [p, s, q]));
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g.toNonIndexed();
}

const ring = (pts: P2[], y: number, dy: (x: number, z: number) => number = () => 0): P3[] => pts.map(([x, z]) => [x, y + dy(x, z), z]);
const centre = (y: number): P3[] => [[0, y, 0]];

const dishAt = (x: number, z: number, hw: number, hd: number) => CAP.dish * Math.max(0, 1 - (x / hw) ** 2 - (z / hd) ** 2);

function capGeometry(w: number, d: number) {
  const { h, inset, rBot, rTop, fillet: f, wall } = CAP;
  const wt = w - 2 * inset;
  const dt = d - 2 * inset;
  const rings: P3[][] = [];
  for (let k = 0; k <= 5; k++) {
    const t = k / 5;
    const bulge = 0.012 * Math.sin(Math.PI * t);
    rings.push(ring(outline(w + (wt - w) * t + bulge * 2, d + (dt - d) * t + bulge * 2, rBot + (rTop - rBot) * t), t * (h - f)));
  }
  for (let j = 1; j <= 3; j++) {
    const a = (j / 3) * (Math.PI / 2);
    const s = f * (1 - Math.cos(a));
    rings.push(ring(outline(wt - 2 * s, dt - 2 * s, rTop - s), h - f + f * Math.sin(a)));
  }
  const fw = wt - 2 * f;
  const fd = dt - 2 * f;
  const face = outline(fw, fd, rTop - f);
  for (let m = 1; m <= 4; m++) {
    const s = 1 - m / 5;
    rings.push(face.map(([x, z]): P3 => [x * s, h - dishAt(x * s, z * s, fw / 2, fd / 2), z * s]));
  }
  rings.push(centre(h - CAP.dish));
  const shell = loft(rings, { out: true });

  const iw = w - 2 * wall;
  const id = d - 2 * wall;
  const iwt = wt - 2 * wall;
  const idt = dt - 2 * wall;
  const ceil = h - wall - CAP.dish;
  const inner = loft([ring(outline(iw, id, rBot - wall / 2), 0), ring(outline(iwt, idt, rTop - wall / 2), ceil), centre(ceil)], { out: false });
  const rim = loft([ring(outline(w, d, rBot), 0), ring(outline(iw, id, rBot - wall / 2), 0)], { out: false });

  const boss = new THREE.Shape().absarc(0, 0, 0.27, 0, Math.PI * 2, false);
  const a = 0.205;
  const b = 0.062;
  const cross = new THREE.Path();
  const crossPts: P2[] = [
    [b, b], [a, b], [a, -b], [b, -b], [b, -a], [-b, -a],
    [-b, -b], [-a, -b], [-a, b], [-b, b], [-b, a], [b, a],
  ];
  crossPts.forEach(([x, y], i) => (i ? cross.lineTo(x, y) : cross.moveTo(x, y)));
  boss.holes.push(cross);
  const socket = new THREE.ExtrudeGeometry(boss, { depth: ceil - 0.06, bevelEnabled: false, curveSegments: 10 });
  socket.rotateX(-Math.PI / 2);
  socket.translate(0, 0.06, 0);

  const g = merge([shell, inner, rim, flat(socket)]);
  g.translate(0, -h / 2, 0);
  return g;
}

function legendGeometry() {
  const g = new THREE.PlaneGeometry(1, 1, 10, 10).rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, -dishAt(p.getX(i), p.getZ(i), 0.5, 0.5));
  g.computeVertexNormals();
  return g;
}

function topHousingGeometry() {
  const { base, top, h, ring: rr } = TOP;
  const body = loft(
    [
      ring(outline(base, base, 0.08), 0),
      ring(outline(base - 0.02, base - 0.02, 0.09), 0.07),
      ring(outline(top + 0.04, top + 0.04, 0.15), h - 0.03),
      ring(outline(top, top, 0.16), h),
      ring(outline(top * 0.62, top * 0.62, 0.1), h),
      centre(h),
    ],
    { out: true },
  );
  const wallRing = new THREE.CylinderGeometry(rr, rr + 0.01, 0.05, 28, 1, true).translate(0, h + 0.025, 0);
  const lip = new THREE.RingGeometry(rr - 0.05, rr, 28).rotateX(-Math.PI / 2).translate(0, h + 0.05, 0);
  const clips = [-1, 1].flatMap((sx) => [-0.32, 0.32].map((z) => new THREE.BoxGeometry(0.05, 0.12, 0.2).translate(sx * (base / 2 + 0.01), 0.15, z)));
  return merge([body, flat(wallRing), flat(lip), ...clips.map(flat)]);
}

function bottomHousingGeometry() {
  const body = slab(1.38, 1.38, 0.27, 0.06, 0.02, 3, [], 1).translate(0, -0.285, 0);
  const post = new THREE.CylinderGeometry(0.2, 0.2, 0.1, 16).translate(0, -0.47, 0);
  const pins = (
    [
      [-0.381, -0.254],
      [0.254, -0.508],
    ] as P2[]
  ).map(([x, z]) => new THREE.CylinderGeometry(0.03, 0.03, 0.12, 6).translate(x, -0.48, z));
  return merge([flat(body), flat(post), ...pins.map(flat)]);
}

function stemGeometry() {
  const body = new THREE.BoxGeometry(0.42, 0.14, 0.42).translate(0, -0.12, 0);
  return merge([body, new THREE.BoxGeometry(0.4, 0.26, 0.12), new THREE.BoxGeometry(0.12, 0.26, 0.4)]);
}

class Coil extends THREE.Curve<THREE.Vector3> {
  turns = 6;
  constructor() {
    super();
  }
  override getPoint(t: number, out = new THREE.Vector3()) {
    const a = t * this.turns * Math.PI * 2;
    return out.set(Math.cos(a) * 0.2, (t - 0.5) * 0.62, Math.sin(a) * 0.2);
  }
}
function springGeometry() {
  return new THREE.TubeGeometry(new Coil(), 140, 0.024, 5, false);
}

function stabGeometries() {
  const housings: THREE.BufferGeometry[] = [];
  const inserts: THREE.BufferGeometry[] = [];
  const wires: THREE.BufferGeometry[] = [];
  for (const { k, half } of STABS) {
    for (const s of [-1, 1]) {
      const x = k.x + s * half;
      housings.push(slab(0.62, 1.05, 0.4, 0.06, 0.02, 3, [], 1).translate(x, 0.2, k.z));
      housings.push(new THREE.BoxGeometry(0.6, 0.22, 1.0).translate(x, -0.26, k.z));
      inserts.push(new THREE.BoxGeometry(0.26, 0.34, 0.3).translate(x, 0.52, k.z + 0.05));
      wires.push(new THREE.CylinderGeometry(0.028, 0.028, 0.22, 8).translate(x, 0.18, k.z - 0.62));
    }
    wires.push(new THREE.CylinderGeometry(0.028, 0.028, half * 2, 8).rotateZ(Math.PI / 2).translate(k.x, 0.08, k.z - 0.62));
  }
  const m = (list: THREE.BufferGeometry[]) => merge(list.map(flat));
  return { housings: m(housings), inserts: m(inserts), wires: m(wires) };
}

/* ------------------------------------------------------------ glow spill */

type SpillUniforms = Record<string, THREE.IUniform>;

function addSpill(mat: THREE.Material, kind: "FRAME" | "CAP", uniforms: SpillUniforms) {
  mat.defines = { ...(mat.defines ?? {}), [`SPILL_${kind}`]: "" };
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nuniform mat4 uKbInv;\nvarying vec3 vKbPos;\nvarying vec3 vKbNormal;")
      .replace(
        "#include <worldpos_vertex>",
        `#include <worldpos_vertex>
  mat4 kbM = uKbInv * modelMatrix;
  #ifdef USE_INSTANCING
    kbM = kbM * instanceMatrix;
  #endif
  vKbPos = (kbM * vec4(transformed, 1.0)).xyz;
  vKbNormal = mat3(kbM) * objectNormal;`,
      );
    sh.fragmentShader = sh.fragmentShader
      .replace(
        "#include <common>",
        "#include <common>\nuniform sampler2D glowMap;\nuniform vec2 uGlowSize;\nuniform float uSpill;\nuniform float uCapTop;\nvarying vec3 vKbPos;\nvarying vec3 vKbNormal;",
      )
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
  {
    vec2 guv = vec2(vKbPos.x / uGlowSize.x + 0.5, 0.5 - vKbPos.z / uGlowSize.y);
    vec3 glow = texture2D(glowMap, guv, 1.0).rgb * 0.55 + texture2D(glowMap, guv, 3.5).rgb * 0.9;
    vec3 kbN = vKbNormal / max(length(vKbNormal), 1e-4);
    float wall = 1.0 - abs(kbN.y);
    #ifdef SPILL_FRAME
      float f = wall * 0.6 + (1.0 - wall) * 0.12 * step(0.0, kbN.y);
    #else
      float f = (wall * 0.6 + max(-kbN.y, 0.0)) * (1.0 - smoothstep(1.62, uCapTop, vKbPos.y));
    #endif
    totalEmissiveRadiance += glow * f * uSpill;
  }`,
      );
  };
  mat.customProgramCacheKey = () => `spill-${kind}`;
}

/* -------------------------------------------------------------- builder */

export interface KeyState {
  off: THREE.Vector3;
  q: THREE.Quaternion;
  s: number;
  press: number;
  white: number;
  lit: number;
  parts: number;
  inner: number;
  led: number;
  hover: number;
  lift: { cap: number; switch: number; spring: number; pad: number };
}
export type KeyPart = "cap" | "switch" | "spring" | "pad";

export interface KeyboardInputs {
  legend: LegendAtlas;
  padTexture: THREE.Texture;
  pcbTexture: THREE.Texture;
  batteryTexture: THREE.Texture;
  surface: SurfaceMaps;
}

export type Keyboard = ReturnType<typeof createKeyboard>;

export function createKeyboard({ legend, padTexture, pcbTexture, batteryTexture, surface }: KeyboardInputs) {
  const root = new THREE.Group();
  const N = KEYS.length;
  const n2 = (v: number) => new THREE.Vector2(v, v);

  const mats = {
    cap: new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.44,
      metalness: 0.04,
      clearcoat: 0.22,
      clearcoatRoughness: 0.45,
      sheen: 0.28,
      sheenRoughness: 0.7,
      sheenColor: new THREE.Color(0.55, 0.58, 0.66),
      envMapIntensity: 1.45,
      normalMap: surface.capNormal,
      normalScale: n2(0.11),
      roughnessMap: surface.capSmudge,
    }),
    frame: new THREE.MeshPhysicalMaterial({
      color: 0x1a1d24,
      roughness: 0.34,
      metalness: 0.72,
      envMapIntensity: 1.15,
      normalMap: surface.metalNormal,
      normalScale: n2(0.12),
      roughnessMap: surface.smudge,
    }),
    base: new THREE.MeshPhysicalMaterial({
      color: 0x262933,
      roughness: 0.36,
      metalness: 0.62,
      clearcoat: 0.16,
      clearcoatRoughness: 0.45,
      envMapIntensity: 1.35,
      normalMap: surface.metalNormal,
      normalScale: n2(0.14),
      roughnessMap: surface.smudge,
    }),
    baseInner: new THREE.MeshStandardMaterial({ color: 0x171920, roughness: 0.75, metalness: 0.35 }),
    rubber: new THREE.MeshStandardMaterial({ color: 0x090a0d, roughness: 0.92 }),
    port: new THREE.MeshBasicMaterial({ color: 0x020202 }),
    legend: new THREE.MeshStandardMaterial({
      map: legend.texture,
      color: 0xf4f0e6,
      roughness: 0.45,
      emissive: 0xffffff,
      emissiveMap: legend.texture,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3,
    }),
    housing: new THREE.MeshPhysicalMaterial({
      color: 0x1a1d24,
      roughness: 0.18,
      metalness: 0.04,
      clearcoat: 0.9,
      clearcoatRoughness: 0.15,
      emissive: 0xffffff,
    }),
    housingLow: new THREE.MeshStandardMaterial({ color: 0x22252e, roughness: 0.45, metalness: 0.12 }),
    stem: new THREE.MeshStandardMaterial({ color: 0xe6e3da, roughness: 0.34, emissive: new THREE.Color(0) }),
    spring: new THREE.MeshStandardMaterial({ color: 0xd8dce3, roughness: 0.22, metalness: 1 }),
    window: new THREE.MeshBasicMaterial({ color: 0xffffff }),
    stab: new THREE.MeshStandardMaterial({ color: 0x181a20, roughness: 0.45 }),
    insert: new THREE.MeshStandardMaterial({ color: 0xe2dfd6, roughness: 0.4 }),
    wire: new THREE.MeshStandardMaterial({ color: 0xd0d4dc, roughness: 0.2, metalness: 1 }),
    foam: new THREE.MeshStandardMaterial({
      color: 0x3b3f4a,
      roughness: 0.95,
      metalness: 0,
      normalMap: surface.capNormal,
      normalScale: n2(0.65),
    }),
    pad: new THREE.MeshBasicMaterial({
      map: padTexture,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
    led: new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.8, 1.2) }),
    diode: new THREE.MeshStandardMaterial({ color: 0x111216, roughness: 0.35 }),
    pcb: new THREE.MeshStandardMaterial({ color: 0x121d20, roughness: 0.5, metalness: 0.35 }),
    pcbTop: new THREE.MeshStandardMaterial({
      map: pcbTexture,
      color: new THREE.Color(0.62, 0.9, 0.84),
      roughness: 0.52,
      metalness: 0.18,
      emissive: new THREE.Color(0.45, 0.8, 0.72),
      emissiveMap: pcbTexture,
      emissiveIntensity: 0.32,
    }),
    chip: new THREE.MeshStandardMaterial({ color: 0x0c0d10, roughness: 0.3, metalness: 0.25 }),
    can: new THREE.MeshStandardMaterial({ color: 0xbac0ca, roughness: 0.25, metalness: 1 }),
    micRing: new THREE.MeshBasicMaterial({ color: GLOW.clone() }),
    battery: new THREE.MeshStandardMaterial({
      map: batteryTexture,
      roughness: 0.34,
      metalness: 0.78,
      emissive: 0xffffff,
      emissiveMap: batteryTexture,
      emissiveIntensity: 0.16,
    }),
    batteryEdge: new THREE.MeshStandardMaterial({ color: 0x9aa0aa, roughness: 0.32, metalness: 0.92 }),
  };

  mats.pcbTop.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace(
      "#include <map_fragment>",
      `#include <map_fragment>\ndiffuseColor.rgb = ${PCB_LIFT} + diffuseColor.rgb * (1.0 - ${PCB_LIFT});`,
    );
  };

  mats.legend.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nattribute vec4 aUvRect;")
      .replace("#include <uv_vertex>", "#include <uv_vertex>\nvMapUv = aUvRect.xy + uv * aUvRect.zw;\nvEmissiveMapUv = vMapUv;");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <color_fragment>", "")
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n#ifdef USE_COLOR\ntotalEmissiveRadiance *= vColor.rgb;\n#endif");
  };

  mats.housing.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nvarying float vHy;")
      .replace("#include <begin_vertex>", `#include <begin_vertex>\nvHy = position.y / ${(TOP.h + 0.05).toFixed(3)};`);
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying float vHy;")
      .replace("#include <color_fragment>", "")
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
#ifdef USE_COLOR
  float rim = 1.0 - abs(dot(normalize(vNormal), normalize(vViewPosition)));
  totalEmissiveRadiance *= vColor.rgb * (mix(2.6, 0.04, smoothstep(0.0, 0.45, vHy)) + rim * rim * 0.3);
#endif`,
      );
  };

  const spillShared: SpillUniforms = {
    glowMap: { value: null },
    uKbInv: { value: new THREE.Matrix4() },
    uGlowSize: { value: new THREE.Vector2(BODY_W, BODY_D) },
  };
  const spillFrame: SpillUniforms = { ...spillShared, uSpill: { value: 1 }, uCapTop: { value: 1.9 } };
  const spillCap: SpillUniforms = { ...spillShared, uSpill: { value: 1 }, uCapTop: { value: 1.9 } };
  addSpill(mats.frame, "FRAME", spillFrame);
  addSpill(mats.cap, "CAP", spillCap);

  const instanced = (geo: THREE.BufferGeometry, mat: THREE.Material, count: number, { shadow = false } = {}) => {
    const m = new THREE.InstancedMesh(geo, mat, count);
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    m.frustumCulled = false;
    m.castShadow = shadow;
    m.receiveShadow = shadow;
    root.add(m);
    return m;
  };

  const capRefs: { mesh: THREE.InstancedMesh; slot: number }[] = new Array(N);
  const bySize = new Map<string, { w: number; d: number; keys: number[] }>();
  KEYS.forEach((k, i) => {
    const id = `${k.w.toFixed(3)}x${k.d.toFixed(3)}`;
    if (!bySize.has(id)) bySize.set(id, { w: k.w, d: k.d, keys: [] });
    bySize.get(id)!.keys.push(i);
  });
  const capMeshes: THREE.InstancedMesh[] = [];
  for (const { w, d, keys } of bySize.values()) {
    const mesh = instanced(capGeometry(w, d), mats.cap, keys.length, { shadow: true });
    keys.forEach((ki, slot) => {
      capRefs[ki] = { mesh, slot };
      mesh.setColorAt(slot, capColor(KEYS[ki]));
    });
    capMeshes.push(mesh);
  }

  const legendGeo = legendGeometry();
  const uvRects = new Float32Array(N * 4);
  legend.rects.forEach((r, i) => uvRects.set(r, i * 4));
  legendGeo.setAttribute("aUvRect", new THREE.InstancedBufferAttribute(uvRects, 4));
  const legendMesh = instanced(legendGeo, mats.legend, N);
  legendMesh.renderOrder = 2;

  const housingMesh = instanced(topHousingGeometry(), mats.housing, N, { shadow: true });
  const lowerMesh = instanced(bottomHousingGeometry(), mats.housingLow, N);
  const stemMesh = instanced(stemGeometry(), mats.stem, N, { shadow: true });
  const springMesh = instanced(springGeometry(), mats.spring, N);
  const windowMesh = instanced(new THREE.BoxGeometry(0.42, 0.012, 0.16), mats.window, N);
  KEYS.forEach((_, i) => housingMesh.setColorAt(i, new THREE.Color(0, 0, 0)));

  const stabs = new THREE.Group();
  const sg = stabGeometries();
  stabs.add(new THREE.Mesh(sg.housings, mats.stab), new THREE.Mesh(sg.inserts, mats.insert), new THREE.Mesh(sg.wires, mats.wire));
  const shadows = (o: THREE.Object3D) => {
    if (o instanceof THREE.Mesh) o.castShadow = o.receiveShadow = true;
  };
  stabs.traverse(shadows);
  root.add(stabs);

  const padMesh = instanced(flatPlane(), mats.pad, N);
  padMesh.renderOrder = 1;
  padMesh.layers.enable(1);

  const glowRT = new THREE.WebGLRenderTarget(256, Math.round((256 * BODY_D) / BODY_W), {
    type: THREE.HalfFloatType,
    generateMipmaps: true,
    minFilter: THREE.LinearMipmapLinearFilter,
    magFilter: THREE.LinearFilter,
    depthBuffer: false,
  });
  spillShared.glowMap.value = glowRT.texture;
  const glowCam = new THREE.OrthographicCamera(-BODY_W / 2, BODY_W / 2, BODY_D / 2, -BODY_D / 2, 0.1, 40);
  glowCam.up.set(0, 0, -1);
  glowCam.position.set(0, 20, 0);
  glowCam.lookAt(0, 0, 0);
  glowCam.layers.set(1);
  root.add(glowCam);

  const fitOf = (k: Key) => Math.min(1, (k.d + 0.1) / TOP.base);

  const PW = BODY_W - 1.1;
  const PD = BODY_D - 1.1;
  const plateHoles = [
    ...KEYS.map((k) => rrect(new THREE.Path(), CUTOUT, CUTOUT * fitOf(k), 0.03, k.x, -k.z)),
    ...STABS.flatMap(({ k, half }) => [-1, 1].map((s) => rrect(new THREE.Path(), 0.68, 1.25, 0.05, k.x + s * half, -k.z))),
  ];
  const plateMesh = new THREE.Mesh(slab(PW, PD, PLATE_H, 0.5, 0.02, 5, plateHoles, 1), mats.frame);
  plateMesh.castShadow = plateMesh.receiveShadow = true;
  const plate = new THREE.Group().add(plateMesh);

  const foamHoles = [
    ...KEYS.map((k) => rrect(new THREE.Path(), 1.5, 1.5 * fitOf(k), 0.08, k.x, -k.z)),
    ...STABS.flatMap(({ k, half }) => [-1, 1].map((s) => rrect(new THREE.Path(), 0.72, 1.1, 0.06, k.x + s * half, -k.z))),
  ];
  const foamMesh = new THREE.Mesh(slab(BODY_W - 1.2, BODY_D - 1.2, 0.25, 0.45, 0, 4, foamHoles), mats.foam);
  foamMesh.receiveShadow = true;
  const foam = new THREE.Group().add(foamMesh);

  const pcb = new THREE.Group();
  const board = new THREE.Mesh(slab(BODY_W - 1.3, BODY_D - 1.3, 0.16, 0.5, 0.012), mats.pcb);
  const boardTop = new THREE.Mesh(flatPlane(BODY_W - 1.34, BODY_D - 1.34), mats.pcbTop);
  boardTop.position.y = 0.081;
  const chip = new THREE.Mesh(slab(1.6, 1.6, 0.12, 0.1, 0.02), mats.chip);
  chip.position.set(9.6, 0.14, -2.9);
  const usb = new THREE.Mesh(slab(0.9, 0.75, 0.32, 0.12, 0.03), mats.can);
  usb.position.set(11.5, 0.24, -4.85);
  pcb.add(board, boardTop, chip, usb);
  const leds = new THREE.InstancedMesh(new THREE.BoxGeometry(0.3, 0.06, 0.14), mats.led, N);
  const diodes = new THREE.InstancedMesh(new THREE.BoxGeometry(0.2, 0.06, 0.1), mats.diode, N);
  KEYS.forEach((k, i) => {
    leds.setMatrixAt(i, new THREE.Matrix4().makeTranslation(k.x, 0.111, k.z - 0.42 * fitOf(k)));
    leds.setColorAt(i, new THREE.Color(1, 1, 1));
    diodes.setMatrixAt(i, new THREE.Matrix4().makeTranslation(k.x + 0.62, 0.111, k.z + 0.48 * fitOf(k)));
  });
  pcb.add(leds, diodes);
  for (const x of [-1.1, 0, 1.1]) {
    const can = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.1, 28), mats.can);
    can.position.set(x, 0.13, -4.25);
    const micRing = new THREE.Mesh(new THREE.RingGeometry(0.08, 0.13, 28).rotateX(-Math.PI / 2), mats.micRing);
    micRing.position.set(x, 0.182, -4.25);
    pcb.add(can, micRing);
  }
  pcb.traverse(shadows);

  const battery = new THREE.Group();
  for (const x of [-6.7, 6.7]) {
    const cell = new THREE.Mesh(slab(12.2, 3.6, 0.2, 0.3, 0.035), mats.batteryEdge);
    cell.position.set(x, 0, -1.4);
    const label = new THREE.Mesh(flatPlane(11.9, 3.3), mats.battery);
    label.position.set(x, 0.101, -1.4);
    battery.add(cell, label);
  }
  battery.traverse(shadows);

  const base = new THREE.Group();
  const CASE_H = 1.15;
  const walls = new THREE.Mesh(slab(BODY_W, BODY_D, CASE_H, 0.9, 0.045, 8, [rrect(new THREE.Path(), BODY_W - 0.9, BODY_D - 0.9, 0.48)], 3), mats.base);
  const floor = new THREE.Mesh(slab(BODY_W - 0.4, BODY_D - 0.4, 0.15, 0.7, 0), mats.baseInner);
  floor.position.y = -CASE_H / 2 + 0.075;
  base.add(walls, floor);
  const feet: P2[] = [
    [-12.2, 4.2],
    [12.2, 4.2],
    [-12.2, -4.2],
    [12.2, -4.2],
  ];
  for (const [x, z] of feet) {
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.45, 0.06, 24), mats.rubber);
    foot.position.set(x, -CASE_H / 2 - 0.03, z);
    base.add(foot);
  }
  const port = new THREE.Mesh(new THREE.ShapeGeometry(rrect(new THREE.Shape(), 0.95, 0.34, 0.17), 6), mats.port);
  port.rotation.y = Math.PI;
  port.position.set(11.5, 0.6 - LAYERS.base.y, -BODY_D / 2 - 0.004);
  base.add(port);
  base.traverse((o) => o !== port && shadows(o));

  const layerGroups = { plate, foam, pcb, battery, base };
  for (const [name, g] of Object.entries(layerGroups) as [keyof typeof layerGroups, THREE.Group][]) {
    g.position.y = LAYERS[name].y;
    root.add(g);
  }

  /* --------------------------------------------------------- live state */

  const keys: KeyState[] = KEYS.map(() => ({
    off: new THREE.Vector3(),
    q: new THREE.Quaternion(),
    s: 1,
    press: 0,
    white: 0,
    lit: 0,
    parts: 0,
    inner: 1,
    led: 1,
    hover: 0,
    lift: { cap: 0, switch: 0, spring: 0, pad: 0 },
  }));
  const explode: Record<LayerName, number> = { caps: 0, switch: 0, plate: 0, foam: 0, pcb: 0, battery: 0, base: 0 };
  const slide = { pcb: 0, battery: 0, base: 0 };
  const look = { legendGlow: 0.42, mic: 0, capGlowTop: 1.9 };

  let seed = 3;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5;
  const jitter = KEYS.map(() => ({
    q: new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd() * 0.009, 0, rnd() * 0.009)),
    y: rnd() * 0.008,
  }));
  const qj = new THREE.Quaternion();

  const m = new THREE.Matrix4();
  const m2 = new THREE.Matrix4();
  const p = new THREE.Vector3();
  const s = new THREE.Vector3();
  const qI = new THREE.Quaternion();
  const col = new THREE.Color();
  const easeIO = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
  const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
  const faceInset = CAP.inset + CAP.fillet;

  const capLift = (row: number) => easeIO(clamp01(explode.caps * 1.45 - row * 0.09));
  const capLiftOf = (i: number) => capLift(KEYS[i].row);
  const switchY = () => LAYERS.switch.y + LAYERS.switch.lift * explode.switch;
  const plateTop = () => LAYERS.plate.y + LAYERS.plate.lift * explode.plate + PLATE_H / 2;

  const animated = [...capMeshes, legendMesh, housingMesh, lowerMesh, windowMesh, stemMesh, springMesh, padMesh];

  function update() {
    let litSum = 0;
    const swBase = switchY();
    const padBase = plateTop() + PAD_Y;
    for (let i = 0; i < N; i++) {
      const k = KEYS[i];
      const st = keys[i];
      const fit = fitOf(k);

      const capY = LAYERS.caps.y + LAYERS.caps.lift * capLift(k.row) + st.lift.cap - st.press + st.hover * HOVER_LIFT;
      p.set(k.x + st.off.x, capY + st.off.y + jitter[i].y, k.z + st.off.z);
      s.setScalar(st.s);
      m.compose(p, qj.copy(st.q).multiply(jitter[i].q), s);
      capRefs[i].mesh.setMatrixAt(capRefs[i].slot, m);
      m2.makeScale(k.w - 2 * faceInset, 1, k.d - 2 * faceInset).setPosition(0, CAP_H / 2 + 0.003, 0);
      m2.premultiply(m);
      legendMesh.setMatrixAt(i, m2);

      const g = clamp01(st.lit * 0.75) * look.legendGlow;
      col.copy(GLOW).multiplyScalar(g * 2.4);
      legendMesh.setColorAt(i, col);

      const swY = swBase + st.lift.switch;
      p.set(k.x, swY, k.z);
      s.set(st.inner, st.inner, fit * st.inner);
      m.compose(p, qI, s);
      housingMesh.setMatrixAt(i, m);
      lowerMesh.setMatrixAt(i, m);
      col.copy(GLOW).multiplyScalar(0.01 + Math.min(st.lit, 1.6) * 0.075);
      housingMesh.setColorAt(i, col);
      p.set(k.x, swY + TOP.h + 0.004, k.z - 0.4 * fit);
      m.compose(p, qI, s);
      windowMesh.setMatrixAt(i, m);
      col.copy(GLOW).multiplyScalar(0.2 + Math.min(st.lit, 1.6) * 1.1);
      windowMesh.setColorAt(i, col);
      p.set(k.x, swY + STEM.y - Math.min(st.press, 0.25), k.z);
      s.set(st.inner, st.inner, st.inner);
      m.compose(p, qI, s);
      stemMesh.setMatrixAt(i, m);
      p.set(k.x, swBase + 0.2 + st.lift.spring, k.z);
      s.setScalar(st.parts * st.inner);
      m.compose(p, qI, s);
      springMesh.setMatrixAt(i, m);

      p.set(k.x, padBase + st.lift.pad, k.z);
      s.set(k.w * 1.06 * st.inner, 1, k.d * 1.1 * st.inner);
      m.compose(p, qI, s);
      padMesh.setMatrixAt(i, m);
      col.setRGB(WHITE.r * st.white + GLOW.r * st.lit, WHITE.g * st.white + GLOW.g * st.lit, WHITE.b * st.white + GLOW.b * st.lit);
      padMesh.setColorAt(i, col);
      litSum += st.lit;
    }

    for (const mesh of animated) {
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor && mesh.material !== mats.cap) mesh.instanceColor.needsUpdate = true;
    }
    stabs.position.y = swBase;

    for (const [name, grp] of Object.entries(layerGroups) as [keyof typeof layerGroups, THREE.Group][]) {
      grp.position.y = LAYERS[name].y + LAYERS[name].lift * explode[name];
      grp.position.x = name in slide ? slide[name as keyof typeof slide] : 0;
    }
    let ledsOn = true;
    for (let i = 0; i < N; i++) {
      const v = keys[i].led;
      if (v !== 1) ledsOn = false;
      leds.setColorAt(i, col.setScalar(v));
    }
    if (!ledsOn || leds.userData.wasDimmed) leds.instanceColor!.needsUpdate = true;
    leds.userData.wasDimmed = !ledsOn;

    const glowMean = litSum / N;
    mats.stem.emissive.copy(GLOW).multiplyScalar(0.03 + glowMean * 0.12);
    mats.micRing.color.copy(GLOW).multiplyScalar(0.5 + look.mic * 4);
    springMesh.visible = keys.some((k) => k.parts > 0.001);
    const sealed = explode.switch + explode.plate + explode.foam + explode.pcb + explode.battery + explode.base < 1e-4 && slide.pcb === 0 && slide.base === 0;
    foam.visible = pcb.visible = battery.visible = !sealed;
    lowerMesh.visible = !sealed || keys.some((k) => k.lift.switch > 1e-3);
    spillFrame.uSpill.value = 1.25;
    spillCap.uCapTop.value = look.capGlowTop;
  }

  let glowFrame = 0;
  function renderGlow(renderer: THREE.WebGLRenderer, scene: THREE.Scene) {
    (spillShared.uKbInv.value as THREE.Matrix4).copy(root.matrixWorld).invert();
    if (glowFrame++ % 2) return;
    const auto = renderer.shadowMap.autoUpdate;
    const target = renderer.getRenderTarget();
    renderer.shadowMap.autoUpdate = false;
    renderer.setRenderTarget(glowRT);
    renderer.clear();
    renderer.render(scene, glowCam);
    renderer.setRenderTarget(target);
    renderer.shadowMap.autoUpdate = auto;
  }

  const corners = [0, 1, 2, 3].map(() => new THREE.Vector3());
  const layerCorners = (name: LayerName) => {
    const y =
      name === "caps"
        ? LAYERS.caps.y + LAYERS.caps.lift * capLift(5)
        : name === "switch"
          ? switchY() + TOP.h / 2
          : LAYERS[name].y + LAYERS[name].lift * explode[name];
    const hx = BODY_W / 2 - 0.4;
    const hz = BODY_D / 2 - 0.5;
    corners[0].set(-hx, y, hz);
    corners[1].set(-hx, y, -hz);
    corners[2].set(hx, y, hz);
    corners[3].set(hx, y, -hz);
    for (const c of corners) root.localToWorld(c);
    return corners;
  };

  const keyPart = (i: number, part: KeyPart, out: THREE.Vector3) => {
    const k = KEYS[i];
    const st = keys[i];
    let y: number;
    if (part === "cap") y = LAYERS.caps.y + LAYERS.caps.lift * capLiftOf(i) + st.lift.cap - st.press + CAP_H / 2;
    else if (part === "switch") y = switchY() + st.lift.switch + TOP.h / 2;
    else if (part === "spring") y = switchY() + 0.2 + st.lift.spring;
    else y = plateTop() + PAD_Y + st.lift.pad;
    out.set(k.x + st.off.x, y + st.off.y, k.z + st.off.z);
    return root.localToWorld(out);
  };

  function dispose() {
    glowRT.dispose();
    root.traverse((o) => {
      if (o instanceof THREE.Mesh) o.geometry.dispose();
      if (o instanceof THREE.InstancedMesh) o.dispose();
    });
    for (const mat of Object.values(mats)) mat.dispose();
  }

  update();
  return { root, keys, explode, slide, look, update, renderGlow, layerCorners, keyPart, mats, dispose };
}
