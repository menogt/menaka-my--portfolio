import type * as THREE from "three";
import { KEYS } from "./layout";

export const KB_Y = 4.4;
export const BOARD_SLIDE = -26;
export const BOARD_DROP = 1.5;
const rowZ = (r: number) => KEYS.find((k) => k.row === r)!.z;
export const LANE_Z = (rowZ(3) + rowZ(4)) / 2;
const LANE_Y = 1.4;

export const HERO = { target: [0, 5.1, 0.9], az: -0.06, el: 0.34, dist: 45, fov: 30 };
type V3 = [number, number, number];
const heroPos: V3 = [
  HERO.target[0] + HERO.dist * Math.cos(HERO.el) * Math.sin(HERO.az),
  HERO.target[1] + HERO.dist * Math.sin(HERO.el) - KB_Y,
  HERO.target[2] + HERO.dist * Math.cos(HERO.el) * Math.cos(HERO.az),
];
const heroAim: V3 = [HERO.target[0], HERO.target[1] - KB_Y, HERO.target[2]];

type Keyframe = [camera: V3, aim: V3, roll: number, fov: number];
const KEYFRAMES: Keyframe[] = [
  [[-29.5, -0.4, 0.7], [-23.0, -1.0, 1.2], -0.12, 44],
  [[-23.0, -0.25, 1.1], [-16.5, -0.6, 1.4], -0.17, 44],
  [[-18.2, 0.6, 1.42], [-12.0, 0.95, LANE_Z], -0.22, 43],
  [[-14.6, LANE_Y, LANE_Z], [-8.4, LANE_Y, LANE_Z], -0.24, 42],
  [[-10.4, LANE_Y, LANE_Z], [-4.4, LANE_Y, LANE_Z], -0.3, 42],
  [[-8.6, 2.5, 1.65], [-2.0, 1.3, 0.9], -0.55, 40],
  [[-8.0, 4.3, 4.4], [3.0, 1.2, -0.2], -0.95, 38],
  [[-11.5, 5.9, 13.0], [3.0, 1.0, 1.0], -0.85, 36],
  [[-9.0, 7.6, 25.0], [0.6, 0.85, 1.0], -0.32, 32],
  [heroPos, heroAim, 0, HERO.fov],
];

export const FLIGHT_END = 3.9;
const FEEL: [number, number][] = [
  [0.0, 1.7],
  [0.9, 1.6],
  [1.25, 1.3],
  [1.6, 0.75],
  [2.2, 0.38],
  [2.9, 0.18],
  [3.5, 0.06],
  [FLIGHT_END, 0],
];

const BOXES = [
  { x0: -14.4, x1: 14.4, y0: 0, y1: 1.95, z0: -5.9, z1: 5.9 },
  { x0: -14.4 + BOARD_SLIDE, x1: 14.4 + BOARD_SLIDE, y0: -1.3, y1: -0.8, z0: -5.9, z1: 5.9 },
];
const NEAREST = 0.7;

function monotone(xs: number[], ys: number[]) {
  const n = xs.length - 1;
  const h = xs.slice(1).map((x, i) => x - xs[i]);
  const s = h.map((hi, i) => (ys[i + 1] - ys[i]) / hi);
  const m = ys.map((_, i) => (i === 0 ? s[0] : i === n ? s[n - 1] : s[i - 1] * s[i] <= 0 ? 0 : (s[i - 1] + s[i]) / 2));
  for (let i = 0; i < n; i++) {
    if (s[i] === 0) {
      m[i] = m[i + 1] = 0;
      continue;
    }
    const al = m[i] / s[i];
    const be = m[i + 1] / s[i];
    const r = al * al + be * be;
    if (r > 9) {
      const k = 3 / Math.sqrt(r);
      m[i] = k * al * s[i];
      m[i + 1] = k * be * s[i];
    }
  }
  return (x: number) => {
    x = Math.min(xs[n], Math.max(xs[0], x));
    let i = 0;
    while (i < n - 1 && x > xs[i + 1]) i++;
    const u = (x - xs[i]) / h[i];
    const u2 = u * u;
    const u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * ys[i] + (u3 - 2 * u2 + u) * h[i] * m[i] + (-2 * u3 + 3 * u2) * ys[i + 1] + (u3 - u2) * h[i] * m[i + 1];
  };
}

const along = [0];
for (let i = 1; i < KEYFRAMES.length; i++) {
  const [p, q] = [KEYFRAMES[i - 1][0], KEYFRAMES[i][0]];
  along.push(along[i - 1] + Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]));
}
const LENGTH = along[along.length - 1];
const channel = (pick: (k: Keyframe) => number) => monotone(along, KEYFRAMES.map(pick));
const pos = [0, 1, 2].map((j) => channel((k) => k[0][j]));
const aim = [0, 1, 2].map((j) => channel((k) => k[1][j]));
const roll = channel((k) => k[2]);
const fov = channel((k) => k[3]);

const N = 4000;
const feltAt = new Float64Array(N + 1);
const clearance = (q: number[]) =>
  Math.hypot(
    NEAREST,
    Math.min(
      ...BOXES.map((b) =>
        Math.hypot(Math.max(b.x0 - q[0], q[0] - b.x1, 0), Math.max(b.y0 - q[1], q[1] - b.y1, 0), Math.max(b.z0 - q[2], q[2] - b.z1, 0)),
      ),
    ),
  );
{
  const pts = Array.from({ length: N + 1 }, (_, i) => pos.map((f) => f((i / N) * LENGTH)));
  let D = pts.map(clearance);
  const R = Math.round((2.5 / LENGTH) * N);
  for (let pass = 0; pass < 3; pass++) {
    const sum = [0];
    for (const v of D) sum.push(sum[sum.length - 1] + v);
    D = D.map((_, i) => {
      const lo = Math.max(0, i - R);
      const hi = Math.min(N, i + R);
      return (sum[hi + 1] - sum[lo]) / (hi - lo + 1);
    });
  }
  for (let i = 1; i <= N; i++) {
    const [p, q] = [pts[i - 1], pts[i]];
    feltAt[i] = feltAt[i - 1] + Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) / D[i];
  }
}
const distanceOfFelt = (f: number) => {
  let lo = 0;
  let hi = N;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (feltAt[mid] < f) lo = mid;
    else hi = mid;
  }
  const u = (f - feltAt[lo]) / (feltAt[hi] - feltAt[lo] || 1);
  return ((lo + Math.min(1, Math.max(0, u))) / N) * LENGTH;
};
const STEP = 1 / 500;
const feel = monotone(
  FEEL.map((k) => k[0]),
  FEEL.map((k) => k[1]),
);
const steps = Math.round(FLIGHT_END / STEP);
const felt = new Float64Array(steps + 2);
for (let i = 1; i < felt.length; i++) felt[i] = felt[i - 1] + ((feel((i - 1) * STEP) + feel(i * STEP)) / 2) * STEP;
const scale = feltAt[N] / felt[steps];
const distanceAt = (t: number) => {
  const x = Math.min(FLIGHT_END, Math.max(0, t)) / STEP;
  const i = Math.min(steps, Math.floor(x));
  return distanceOfFelt((felt[i] + (felt[i + 1] - felt[i]) * (x - i)) * scale);
};

export const keyTimes = along.map((d) => {
  let i = 0;
  while (i < steps && distanceAt(i * STEP) < d - 1e-6) i++;
  return i * STEP;
});

export interface FlightState {
  mix: number;
  pos: THREE.Vector3;
  target: THREE.Vector3;
  roll: number;
  fov: number;
  near: number;
  fit: number;
}

export function flightAt(t: number, out: FlightState) {
  const d = distanceAt(t);
  out.pos.set(pos[0](d), pos[1](d) + KB_Y, pos[2](d));
  out.target.set(aim[0](d), aim[1](d) + KB_Y, aim[2](d));
  out.roll = roll(d);
  out.fov = fov(d);
  const reach = Math.hypot(out.pos.x - out.target.x, out.pos.y - out.target.y, out.pos.z - out.target.z);
  const f = Math.min(1, Math.max(0, Math.log(reach / 12) / Math.log(HERO.dist / 12)));
  out.fit = f * f * (3 - 2 * f);
  return out;
}
