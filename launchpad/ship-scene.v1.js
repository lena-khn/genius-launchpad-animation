// Scene (spaceship version): munching an apple in a bright little spaceship -> the ant -> "a... a... a... ACHOO!"
// frameSVG(t) returns one 1920x1080 frame. Character work happens in rig space; a camera maps it to screen.
const { character, resolveArm, arm, crumb, NEUTRAL, ORANGE, INK, HEAD_GEAR } = require('./rig');
const { EAT } = require('./eat-poses');
const { ant } = require('./ant');

const DURATION = 17.5;
const SW = 1920, SH = 1080;
const NAVY = '#000072';

// ---------- easing ----------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const prog = (t, a, b) => clamp((t - a) / (b - a));
const inOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const inOutQ = (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
const outCubic = (x) => 1 - Math.pow(1 - x, 3);
const outBack = (x, s = 1.70158) => 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2);
const r2 = (n) => Math.round(n * 100) / 100;
const rand = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const angLerp = (a, b, t) => { let d = ((b - a + 540) % 360) - 180; return a + d * t; };

// ---------- poses ----------
const HAND = (st) => (st ? 'apple' + st : 'apple');
const REST = { shoulder: 98, bend: 53, hand: 'open' };
const HOLDOUT = { helmet: false, back: { shoulder: 60, bend: -110, hand: 'apple2' }, front: REST,
  eyes: 'normal', look: [5, 4], brows: 'normal', mouth: 'smile' };
const P = (base, extra = {}) => ({ ...NEUTRAL, flare: 1, ...base, ...extra });
const JERK = { shoulder: 118, bend: 70, hand: 'open', handTwist: 0 };   // arm snaps in during the sneeze
const H = (x) => P(HOLDOUT, x);

const KEYS = [
  [0.00, P(EAT.admire(0)), inOut],
  [0.60, P(EAT.admire(0)), inOut],
  [0.82, P(EAT.open(0)), inOut],
  [0.98, P(EAT.bite(0)), outCubic],            // contact: first bite
  [1.22, P(EAT.pull(1)), outCubic],
  [2.55, P(EAT.pull(1)), inOut],
  [2.85, P(EAT.open(1)), inOut],
  [3.02, P(EAT.open(1)), inOut],
  [3.18, P(EAT.bite(1)), outCubic],            // second bite
  [3.42, P(EAT.pull(2)), outCubic],
  [4.60, P(EAT.pull(2)), inOut],
  [4.95, P(EAT.yum(2)), (x) => outBack(x, 1.4)],
  [5.40, P(EAT.yum(2)), inOut],
  [5.85, P(HOLDOUT), inOut],                   // lowers the apple, admires it
  [6.30, P(HOLDOUT), inOut],
  [6.55, P(HOLDOUT, { brows: 'raised', mouth: 'gasp' }), (x) => outBack(x, 2)], // notices the ant
  [7.20, P(HOLDOUT, { brows: 'raised', mouth: 'smile' }), inOut],
  [9.30, P(HOLDOUT, { brows: 'raised', mouth: 'smile' }), inOut],
  [9.60, P(HOLDOUT, { brows: 'raised', mouth: 'gasp' }), inOut],          // it's on my face!
  [10.60, H({ brows: 'raised', mouth: 'gasp' }), inOut],
  // a...  (1) heavy lids, worried brows, nostrils flare, first breath in
  [11.30, H({ eyes: 'half', brows: 'worried', mouth: 'aah', mouthSize: 0.3, head: -5, lean: -1, squash: 1.01, flare: 1.12 }), inOut],
  [11.60, H({ eyes: 'half', brows: 'worried', mouth: 'aah', mouthSize: 0.2, head: -3, lean: -0.5, flare: 1.05 }), inOut],
  // a...  (2) eyes squeeze, bigger breath
  [11.95, H({ eyes: 'squeeze', brows: 'worried', mouth: 'aah', mouthSize: 0.6, head: -10, lean: -2.5, squash: 1.02, flare: 1.18 }), inOut],
  [12.20, H({ eyes: 'squeeze', brows: 'worried', mouth: 'aah', mouthSize: 0.45, head: -7, lean: -1.5, flare: 1.1 }), inOut],
  // a...  (3) biggest breath, arched back -- then a trembling hold where nothing happens
  [12.55, H({ eyes: 'squeeze', brows: 'worried', mouth: 'aah', mouthSize: 1, head: -16, lean: -4.5, squash: 1.035, flare: 1.25 }), inOut],
  [13.06, H({ eyes: 'squeeze', brows: 'worried', mouth: 'aah', mouthSize: 1, head: -17, lean: -5, squash: 1.038, flare: 1.27 }), inOut],
  [13.14, H({ eyes: 'squeeze', brows: 'worried', mouth: 'aah', mouthSize: 1, head: -19, lean: -5.5, squash: 1.04, flare: 1.32 }), inOut],
  // ACHOO: head and body snap forward and down in ~4 frames, arm jerks in
  [13.27, H({ eyes: 'squeeze', brows: 'worried', mouth: 'sneeze', head: 22, lean: 9, squash: 0.93, puff: 0.6, flare: 1.1, front: JERK }), outCubic],
  [13.60, H({ eyes: 'squeeze', brows: 'worried', mouth: 'sneeze', head: 17, lean: 6, squash: 0.96, puff: 0.3, front: JERK }), inOut],
  // recovers: lips shut, sniffles, shakes it off
  [14.20, H({ eyes: 'squeeze', mouth: 'chomp', head: 4, lean: 1, front: REST }), inOut],
  [14.70, H({ eyes: 'half', mouth: 'chewA', head: 0, look: [6, -2] }), inOut],
  [15.30, H({ eyes: 'normal', brows: 'raised', mouth: 'gasp', head: -2, look: [8, -3] }), inOut],   // spots the ant on the window
  [15.90, H({ eyes: 'happy', brows: 'raised', mouth: 'cheer', head: -4, look: [8, -3] }), (x) => outBack(x, 1.5)],
  [DURATION, H({ eyes: 'happy', brows: 'raised', mouth: 'cheer', head: -4, look: [8, -3] }), inOut],
];
const DISCRETE_AT = 0.4;
function blendArm(which, a, b, e, d) {
  const A = resolveArm(which, a), B = resolveArm(which, b);
  return { shoulder: angLerp(A.shoulder, B.shoulder, e), bend: lerp(A.bend, B.bend, e),
    handAngle: angLerp(A.handAngle, B.handAngle, e), hand: d ? B.hand : A.hand };
}
function boyPose(t) {
  let i = KEYS.findIndex((k) => k[0] > t);
  if (i === -1) i = KEYS.length - 1;
  if (i === 0) i = 1;
  const [t0, a] = KEYS[i - 1], [t1, b, ease] = KEYS[i];
  const raw = prog(t, t0, t1), e = ease(raw), d = raw >= DISCRETE_AT;
  const L = (k) => lerp(a[k], b[k], e);
  const p = {
    front: blendArm('front', a.front, b.front, e, d), back: blendArm('back', a.back, b.back, e, d),
    head: L('head'), lean: L('lean'), squash: L('squash'), puff: L('puff'), mouthSize: L('mouthSize'), flare: L('flare'),
    look: [lerp(a.look[0], b.look[0], e), lerp(a.look[1], b.look[1], e)], body: [0, 0],
    eyes: d ? b.eyes : a.eyes, brows: d ? b.brows : a.brows, mouth: d ? b.mouth : a.mouth,
    helmet: false, handFront: d ? b.handFront : a.handFront,
  };
  // apple stage follows the bites
  const stage = t < 0.98 ? 0 : t < 3.18 ? 1 : 2;
  p.back.hand = HAND(stage);
  // chewing: alternate mouths, puffing cheeks, small nods
  for (const [c0, c1] of [[1.22, 2.55], [3.42, 4.6]]) {
    if (t >= c0 && t < c1) {
      const k = Math.floor((t - c0) / 0.17);
      p.mouth = k % 2 ? 'chewB' : 'chewA';
      p.puff = 0.75 + 0.2 * Math.sin((t - c0) * 2 * Math.PI / 0.34);
      p.head += 1.5 * Math.sin((t - c0) * 2 * Math.PI / 0.34);
      p.eyes = 'happy';
    }
  }
  // blinks
  if (['normal'].includes(p.eyes) && [[0.35], [5.6], [7.9], [15.15], [16.6]].some(([bt]) => t >= bt && t < bt + 0.1)) p.eyes = 'blink';
  return p;
}

// ---------- ant path (rig space; the head part is in head space, head angle is 0 during the march) ----------
const HOLD_ARM = arm('back', HOLDOUT.back);
const W = HOLD_ARM.W, E = HOLD_ARM.E, S = [936, 494];
const APPLE_O = [1041, 486.4];
const ap = (x, y) => [x + W[0] - APPLE_O[0], y + W[1] - APPLE_O[1]];   // apple space -> rig space (hand not rotated)
const HOLE = ap(1046, 401);
// The route only ever turns one way (down -> left -> up), so the ant never swings back and forth.
const WAY = [
  HOLE, ap(1046, 430), ap(1046, 462), [W[0] - 6, W[1] + 6],          // out of the apple, down the glove to the cuff
  [lerp(W[0], E[0], 0.6) - 4, lerp(W[1], E[1], 0.6) - 8],             // along the forearm
  [972, 522], [966, 505],                                               // round the elbow onto the upper arm
  [956, 453.5],                                                         // over the collar: from here on it is on the face (head space)
  [946.8, 405], [940.6, 373], [935, 344],                               // one straight climb up the cheek to the nose
];
const FACE_FROM = 7;
function catmull(pts, per = 40) {
  const out = [], seg = [];
  const P = [pts[0], ...pts, pts[pts.length - 1]];
  for (let i = 1; i < P.length - 2; i++) {
    for (let j = 0; j < per; j++) {
      const u = j / per, u2 = u * u, u3 = u2 * u;
      const f = (k) => 0.5 * (2 * P[i][k] + (-P[i - 1][k] + P[i + 1][k]) * u + (2 * P[i - 1][k] - 5 * P[i][k] + 4 * P[i + 1][k] - P[i + 2][k]) * u2 + (-P[i - 1][k] + 3 * P[i][k] - 3 * P[i + 1][k] + P[i + 2][k]) * u3);
      out.push([f(0), f(1)]); seg.push(i - 1);
    }
  }
  out.push(pts[pts.length - 1]); seg.push(pts.length - 2);
  return { pts: out, seg };
}
const PATH = (() => {
  const { pts, seg } = catmull(WAY);
  const len = [0];
  for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  // heading: tangent over a wide window, unwrapped (no 360 jumps), then smoothed -> no extra spinning
  const raw = pts.map((_, i) => {
    const a = pts[Math.max(0, i - 6)], b = pts[Math.min(pts.length - 1, i + 6)];
    return Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
  });
  for (let i = 1; i < raw.length; i++) { while (raw[i] - raw[i - 1] > 180) raw[i] -= 360; while (raw[i] - raw[i - 1] < -180) raw[i] += 360; }
  const WIN = 48;
  let head = raw.slice();
  for (let pass = 0; pass < 2; pass++) {
    head = head.map((_, i) => { let s = 0, n = 0;
      for (let j = i; j >= 0 && len[i] - len[j] <= WIN; j--) { s += head[j]; n++; }
      for (let j = i + 1; j < head.length && len[j] - len[i] <= WIN; j++) { s += head[j]; n++; }
      return s / n; });
  }
  return { pts, seg, len, head, total: len[len.length - 1] };
})();
function pathAt(dist) {
  const L = PATH.len, d = clamp(dist, 0, PATH.total);
  let i = 1; while (i < L.length - 1 && L[i] < d) i++;
  const f = (d - L[i - 1]) / ((L[i] - L[i - 1]) || 1);
  const p = PATH.pts;
  return { x: lerp(p[i - 1][0], p[i][0], f), y: lerp(p[i - 1][1], p[i][1], f), h: lerp(PATH.head[i - 1], PATH.head[i], f), seg: PATH.seg[i] };
}

const T_HOLE = 5.95, T_PEEK = 6.05, T_MARCH = 6.6, T_NOSE = 10.6, T_ACHOO = 13.2;
function antState(t) {
  if (t < T_PEEK) return null;
  const start = pathAt(0), end = pathAt(PATH.total);
  if (t < T_MARCH) {               // climbs out of the hole: grows in place, no turning
    const g = outBack(prog(t, T_PEEK, T_PEEK + 0.45), 1.6);
    return { x: start.x, y: start.y, h: start.h, k: 0.25 + 0.75 * g, phase: t * 14, stride: 0.4, antenna: 1, space: 'upper' };
  }
  if (t < T_NOSE) {                // the march
    const f = inOutQ(prog(t, T_MARCH, T_NOSE));
    const d = f * PATH.total, s = pathAt(d);
    return { x: s.x, y: s.y, h: s.h, k: 1, phase: d / 15 * Math.PI, stride: 1, antenna: 0, space: s.seg >= FACE_FROM ? 'head' : 'upper' };
  }
  if (t < T_ACHOO) {               // tickles the nose: shuffles in place, antennae going
    return { x: end.x + Math.sin(t * 22) * 1.5, y: end.y, h: end.h, k: 1, phase: t * 9, stride: 0.35, antenna: 1, space: 'head' };
  }
  // blown off onto the window glass (world space). Its heading is frozen at take-off: no spinning.
  const take = antTakeoff();
  const dt = t - T_ACHOO, FLY = 0.32;
  if (dt < FLY) {
    const u = outCubic(dt / FLY);
    return { x: lerp(take.x, GLASS[0], u), y: lerp(take.y, GLASS[1], u) - 60 * Math.sin(Math.PI * u), h: take.h, k: 1, sx: 1, sy: 1, phase: t * 30, stride: 0, flail: 1, antenna: 1, space: 'world' };
  }
  const s = dt - FLY;
  const squish = Math.exp(-s * 9) * Math.cos(s * 30);              // splat, then wobbles back into shape
  const slide = 70 * inOutQ(prog(s, 0.25, 2.2));                    // slides slowly down the glass
  const wave = t > 15.4;                                            // ends waving its antennae
  return { x: GLASS[0], y: GLASS[1] + slide, h: take.h, k: 1, sx: 1 + 0.28 * squish, sy: 1 - 0.22 * squish,
    phase: t * (s < 2.2 ? 12 : 4), stride: s < 2.2 ? 0.6 : 0.2, flail: s < 0.25 ? 1 : 0, antenna: wave ? 1 : 0.3, space: 'world' };
}
const antSVG = (a, t) => `<g transform="translate(${r2(a.x)} ${r2(a.y)}) rotate(${r2(a.h)}) scale(${r2(a.k * (a.sx || 1))} ${r2(a.k * (a.sy || 1))})">${ant({ phase: a.phase, stride: a.stride, antenna: a.antenna, flail: a.flail || 0, t })}</g>`;

// ---------- effects ----------
function holeSVG(t) {
  if (t < T_HOLE) return '';
  const g = outBack(prog(t, T_HOLE, T_HOLE + 0.2), 2);
  return `<ellipse cx="${r2(HOLE[0])}" cy="${r2(HOLE[1])}" rx="${r2(9 * g)}" ry="${r2(7 * g)}" fill="#4a1e10" stroke="${INK}" stroke-width="3"/>`;
}
function crumbsSVG(t) {
  let o = '';
  [0.98, 3.18].forEach((bt, n) => {
    for (let i = 0; i < 5; i++) {
      const dt = t - bt; if (dt < 0 || dt > 1.4) continue;
      const vx = -60 - 120 * rand(i + n * 9), vy = -70 + 140 * rand(i + 4 + n * 7);
      o += crumb(940 + vx * dt, 392 + vy * dt + 40 * dt * dt, i * 50 + dt * 120 * (rand(i) - 0.5), 0.9 * (1 - Math.pow(dt / 1.4, 3)));
    }
  });
  return o;
}

// ---------- world mapping (head space -> world), used for the ant's take-off point ----------
const mul = (A, B) => [A[0] * B[0] + A[2] * B[1], A[1] * B[0] + A[3] * B[1], A[0] * B[2] + A[2] * B[3], A[1] * B[2] + A[3] * B[3], A[0] * B[4] + A[2] * B[5] + A[4], A[1] * B[4] + A[3] * B[5] + A[5]];
const Tm = (x, y) => [1, 0, 0, 1, x, y];
const Sm = (x, y) => [x, 0, 0, y, 0, 0];
const Rm = (deg, cx = 0, cy = 0) => { const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return mul(mul(Tm(cx, cy), [c, s, -s, c, 0, 0]), Tm(-cx, -cy)); };
const apply = (M, p) => [M[0] * p[0] + M[2] * p[1] + M[4], M[1] * p[0] + M[3] * p[1] + M[5]];
const recoil = (t) => t < T_ACHOO ? 0 : outCubic(prog(t, T_ACHOO, T_ACHOO + 0.35)) * (1 - inOut(prog(t, T_ACHOO + 0.6, T_ACHOO + 2.6)));
function boyMatrix(t) {
  const rec = recoil(t), calm = t > T_MARCH - 0.3 && t < T_ACHOO ? 0.35 : 1;
  const bob = 12 * calm * Math.sin(t * 2 * Math.PI / 2.2);
  const tilt = 5 + 1.5 * calm * Math.sin(t * 2 * Math.PI / 3.1 + 1) - 10 * rec;
  return { M: mul(Tm(-200 * rec, bob), Rm(tilt, 880, 520)), tilt };
}
function headMatrix(t, p) {
  const B = boyMatrix(t).M;
  const body = mul(mul(mul(Tm(p.body[0], p.body[1]), Tm(880, 870)), Sm(2 - p.squash, p.squash)), Tm(-880, -870));
  return mul(mul(mul(B, body), Rm(p.lean, 880, 640)), Rm(p.head, 880, 470));
}
let TAKE = null;
function antTakeoff() {
  if (TAKE) return TAKE;
  const p = boyPose(T_ACHOO), end = pathAt(PATH.total);
  const [x, y] = apply(headMatrix(T_ACHOO, p), [end.x, end.y]);
  TAKE = { x, y, h: end.h + p.head + p.lean + boyMatrix(T_ACHOO).tilt };
  return TAKE;
}

// ---------- sneeze: air blast, fine mist, shock lines (head space, from mouth and nose) ----------
function sneezeSVG(t) {
  const dt = t - T_ACHOO; if (dt < 0 || dt > 1.0) return '';
  const O = [952, 368];
  let o = '';
  // air blast cone
  const c = outCubic(prog(dt, 0, 0.25)), fade = 1 - prog(dt, 0.15, 0.6);
  if (fade > 0) {
    for (let i = 0; i < 7; i++) {
      const ang = (-22 + 44 * rand(i + 70)) * Math.PI / 180, d = (60 + 300 * rand(i + 80)) * c, rr = (26 + 40 * rand(i + 90)) * (0.4 + c);
      o += `<circle cx="${r2(O[0] + Math.cos(ang) * d)}" cy="${r2(O[1] + Math.sin(ang) * d)}" r="${r2(rr)}" fill="#ffffff" opacity="${r2(0.35 * fade)}" stroke="none"/>`;
    }
  }
  // mist droplets: fly out fast, slow down, shrink away
  for (let i = 0; i < 46; i++) {
    const ang = (-32 + 66 * rand(i + 11)) * Math.PI / 180, sp = 260 + 520 * rand(i + 23), life = 0.45 + 0.45 * rand(i + 37);
    const u = dt / life; if (u >= 1) continue;
    const d = sp * life * (1 - Math.pow(1 - u, 2)) * 0.9;
    const rr = (2 + 4.5 * rand(i + 51)) * (1 - u * u);
    o += `<circle cx="${r2(O[0] + Math.cos(ang) * d)}" cy="${r2(O[1] + 6 + Math.sin(ang) * d + 30 * u * u)}" r="${r2(rr)}" fill="#e9fbff" stroke="#6cc9f0" stroke-width="1.4"/>`;
  }
  // shock lines popping out around the face
  const sl = prog(dt, 0, 0.3), sf = 1 - prog(dt, 0.2, 0.45);
  if (sf > 0) for (let i = 0; i < 7; i++) {
    const a = (-70 + i * 22) * Math.PI / 180, r0 = 95 + 60 * sl, r1 = r0 + 45 * (1 - sl * 0.5);
    o += `<path d="M${r2(900 + Math.cos(a) * r0)} ${r2(360 + Math.sin(a) * r0)}L${r2(900 + Math.cos(a) * r1)} ${r2(360 + Math.sin(a) * r1)}" stroke="${INK}" stroke-width="6" stroke-linecap="round" opacity="${r2(sf)}"/>`;
  }
  return o;
}
// sniffle lines after the sneeze
function sniffSVG(t) {
  let o = '';
  for (const st of [14.32, 14.58]) {
    const u = prog(t, st, st + 0.2); if (u <= 0 || u >= 1) continue;
    const a = Math.sin(Math.PI * u);
    o += `<g opacity="${r2(a)}" stroke="${INK}" stroke-width="4" stroke-linecap="round" fill="none"><path d="M935 318Q942 312 948 316"/><path d="M938 330Q946 328 951 332"/></g>`;
  }
  return o;
}
// distance travelled (in seconds of full speed); the sneeze makes the ship lurch and slow a moment
function travel(t) {
  if (t <= T_ACHOO) return t;
  let d = T_ACHOO; const n = 120, h = (t - T_ACHOO) / n;
  for (let i = 0; i < n; i++) d += h * (1 - 0.6 * recoil(T_ACHOO + (i + 0.5) * h));
  return d;
}

// ---------- the spaceship cabin (world space, bright and round) ----------
const SHIP_INK = NAVY;
const C = { wall: '#c4f1ff', panel: '#e9fbff', stripe: '#ff8a16', yellow: '#ffda40', red: '#fc0332', blue: '#01a7fd', sky: '#99dcfe', lilac: '#b2b2d4', mint: '#7fe0b8', pink: '#ff9ec2' };
const PORT_BIG = { c: [250, 400], r: 270 };
const PORT_SMALL = { c: [1300, 330], r: 135 };
const GLASS = [1238, 300];
function stars(t, cx, cy, R, density, seed) {
  // space seen through a porthole, streaming left (the ship zooms right)
  const tt = travel(t);
  const wrap = (x, w) => ((x % w) + w) % w;
  let o = `<rect x="${cx - R}" y="${cy - R}" width="${2 * R}" height="${2 * R}" fill="#17154a"/>`;
  for (let i = 0; i < density; i++) {
    const x = cx - R + wrap(rand(i + seed) * 2 * R - tt * (120 + 260 * rand(i + seed + 50)), 2 * R), y = cy - R + rand(i + seed + 99) * 2 * R;
    const far = rand(i + seed + 7) < 0.6;
    o += far ? `<circle cx="${r2(x)}" cy="${r2(y)}" r="${r2(1.5 + 2 * rand(i + seed + 3))}" fill="#fff"/>`
      : `<path d="M${r2(x)} ${r2(y)}h${r2(30 + 60 * rand(i + seed + 5))}" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity="0.7"/>`;
  }
  const px = cx - R + wrap(R * 1.6 - tt * 60, 2 * R + 300) - 150;
  o += `<g transform="translate(${r2(px)} ${cy - R * 0.35})"><circle r="${R * 0.22}" fill="${C.yellow}" stroke="${SHIP_INK}" stroke-width="5"/><path d="M${-R * 0.38} ${R * 0.06}Q0 ${-R * 0.12} ${R * 0.38} ${-R * 0.06}" fill="none" stroke="${C.stripe}" stroke-width="7" stroke-linecap="round"/></g>`;
  return o;
}
function porthole(t, P, ring, id, seed) {
  const [cx, cy] = P.c, R = P.r;
  let bolts = '';
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; bolts += `<circle cx="${r2(cx + Math.cos(a) * (R + 26))}" cy="${r2(cy + Math.sin(a) * (R + 26))}" r="7" fill="#fff" stroke="${SHIP_INK}" stroke-width="3"/>`; }
  return `<defs><clipPath id="${id}"><circle cx="${cx}" cy="${cy}" r="${R}"/></clipPath></defs>
<g clip-path="url(#${id})">${stars(t, cx, cy, R, Math.round(R / 3.2), seed)}
<path d="M${cx - R * 0.62} ${cy - R * 0.2}A${R * 0.7} ${R * 0.7} 0 0 1 ${cx - R * 0.15} ${cy - R * 0.66}" stroke="#fff" stroke-width="${R * 0.09}" fill="none" stroke-linecap="round" opacity="0.35"/></g>
<circle cx="${cx}" cy="${cy}" r="${R + 26}" fill="none" stroke="${SHIP_INK}" stroke-width="64"/><circle cx="${cx}" cy="${cy}" r="${R + 26}" fill="none" stroke="${ring}" stroke-width="48"/>${bolts}`;
}
function cabinSVG(t) {
  const blink = (i) => (Math.floor(t * 3 + i * 1.7) % 3 === 0 ? 1 : 0.45);
  let o = `<rect x="-700" y="-600" width="3300" height="2200" fill="${C.wall}"/>`;
  // rounded wall panels
  for (let row = 0; row < 2; row++) for (let i = 0; i < 9; i++) {
    const x = -660 + i * 380 + (row ? 190 : 0), y = row ? 390 : -100, h = row ? 440 : 470;
    o += `<rect x="${x}" y="${y}" width="364" height="${h}" rx="70" fill="${C.panel}" stroke="#7fcde8" stroke-width="5"/>`;
    o += `<circle cx="${x + 182}" cy="${y + h / 2}" r="9" fill="#bfe6f5"/>`;
  }
  // pipe along the wall
  o += `<path d="M-700 880H2600" stroke="${SHIP_INK}" stroke-width="44" stroke-linecap="round"/><path d="M-700 880H2600" stroke="${C.lilac}" stroke-width="30"/>`;
  for (let i = 0; i < 9; i++) o += `<rect x="${-560 + i * 380}" y="852" width="34" height="56" rx="8" fill="${C.pink}" stroke="${SHIP_INK}" stroke-width="5"/>`;
  // ceiling with round lamps
  o += `<path d="M-700 -600H2600V-150Q960 -60 -700 -150Z" fill="${C.stripe}" stroke="${SHIP_INK}" stroke-width="7"/>`;
  for (let i = 0; i < 8; i++) { const x = -500 + i * 400; o += `<circle cx="${x}" cy="-150" r="30" fill="${C.yellow}" stroke="${SHIP_INK}" stroke-width="6"/><circle cx="${x - 8}" cy="-158" r="9" fill="#fff"/>`; }
  // portholes
  o += porthole(t, PORT_BIG, C.yellow, 'portBig', 3);
  o += porthole(t, PORT_SMALL, C.blue, 'portSmall', 400);
  // screen with a smiling planet
  const sx = 1640, sy = 460;
  o += `<rect x="${sx}" y="${sy}" width="380" height="250" rx="34" fill="${SHIP_INK}"/><rect x="${sx + 16}" y="${sy + 16}" width="348" height="218" rx="22" fill="#1f6fd1"/>
<circle cx="${sx + 120}" cy="${sy + 125}" r="62" fill="${C.mint}" stroke="#fff" stroke-width="5"/><circle cx="${sx + 100}" cy="${sy + 112}" r="7" fill="${SHIP_INK}"/><circle cx="${sx + 140}" cy="${sy + 112}" r="7" fill="${SHIP_INK}"/><path d="M${sx + 98} ${sy + 140}Q${sx + 120} ${sy + 160} ${sx + 142} ${sy + 140}" stroke="${SHIP_INK}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  for (let i = 0; i < 4; i++) o += `<rect x="${sx + 230 + i * 30}" y="${sy + 170 - i * 28}" width="20" height="${40 + i * 28}" rx="6" fill="#fff" opacity="${r2(0.4 + 0.6 * blink(i))}"/>`;
  // helmet hanging on its hook
  o += `<path d="M1860 140V70" stroke="${SHIP_INK}" stroke-width="10" stroke-linecap="round"/><circle cx="1860" cy="62" r="14" fill="${C.red}" stroke="${SHIP_INK}" stroke-width="5"/>`;
  o += `<g transform="translate(1860 145) scale(0.42) translate(-835 -70)" stroke="${INK}" stroke-width="7" stroke-linejoin="round" fill="#fff">${HEAD_GEAR}</g>`;
  // console with blinking buttons
  o += `<path d="M-700 1000Q960 950 2600 1000V1600H-700Z" fill="${C.red}" stroke="${SHIP_INK}" stroke-width="8"/><path d="M-700 1000Q960 950 2600 1000V1040Q960 990 -700 1040Z" fill="${C.yellow}" stroke="${SHIP_INK}" stroke-width="6"/>`;
  const btn = [C.yellow, C.blue, C.mint, '#fff', C.pink];
  for (let i = 0; i < 22; i++) {
    const x = -560 + i * 140, y = 1095 + (i % 2) * 40;
    o += `<circle cx="${x}" cy="${y}" r="22" fill="${btn[i % 5]}" stroke="${SHIP_INK}" stroke-width="5" opacity="${r2(0.55 + 0.45 * blink(i))}"/>`;
  }
  return o;
}
// floating things in zero-g (rotation is fine for these, not for the ant)
const FLOATERS = [
  { x: 520, y: 760, kind: 'star', s: 1.0, ph: 0 }, { x: 1520, y: 820, kind: 'pencil', s: 1.0, ph: 2 },
  { x: 1500, y: 140, kind: 'ball', s: 0.9, ph: 4 }, { x: 640, y: 120, kind: 'book', s: 0.9, ph: 1 },
];
function floatersSVG(t) {
  const push = t < T_ACHOO ? 0 : outCubic(prog(t, T_ACHOO, T_ACHOO + 1.4));
  return FLOATERS.map((f, i) => {
    const x = f.x + 14 * Math.sin(t * 0.7 + f.ph) + push * (120 + 60 * i);
    const y = f.y + 18 * Math.sin(t * 0.9 + f.ph * 1.3) - push * 30 * (i % 2 ? 1 : -1);
    const rot = 12 * Math.sin(t * 0.5 + f.ph) + push * 50 * (i % 2 ? 1 : -1);
    let art = '';
    if (f.kind === 'star') art = `<path d="M0 -46L13 -14 47 -13 20 8 30 42 0 22 -30 42 -20 8 -47 -13 -13 -14Z" fill="${C.yellow}"/><circle cx="-9" cy="-2" r="4" fill="${SHIP_INK}" stroke="none"/><circle cx="9" cy="-2" r="4" fill="${SHIP_INK}" stroke="none"/><path d="M-8 10Q0 17 8 10" fill="none" stroke-width="4"/>`;
    if (f.kind === 'pencil') art = `<path d="M-70 -12H40L70 0 40 12H-70Z" fill="${C.yellow}"/><path d="M40 -12L70 0 40 12Z" fill="#ffe0b0"/><path d="M-70 -12H-52V12H-70Z" fill="${C.pink}"/>`;
    if (f.kind === 'ball') art = `<circle r="34" fill="${C.blue}"/><path d="M-34 0Q0 -22 34 0M-24 -24Q0 10 24 24" fill="none" stroke="#fff" stroke-width="7"/><circle r="34" fill="none"/>`;
    if (f.kind === 'book') art = `<path d="M-50 -34H0V34H-50Z" fill="${C.mint}"/><path d="M0 -34H50V34H0Z" fill="${C.pink}"/><path d="M0 -34V34" fill="none"/>`;
    return `<g transform="translate(${r2(x)} ${r2(y)}) rotate(${r2(rot)}) scale(${f.s})" stroke="${SHIP_INK}" stroke-width="6" stroke-linejoin="round">${art}</g>`;
  }).join('');
}
// ---------- camera ----------
const WIDE = { c: [930, 470], w: 2500 };
const CLOSE = { c: [950, 398], w: 880 };
const AFTER = { c: [1000, 430], w: 1350 };
function camera(t) {
  let a = WIDE, b = WIDE, e = 0;
  if (t >= 5.3 && t < 6.3) { a = WIDE; b = CLOSE; e = inOut(prog(t, 5.3, 6.3)); }
  else if (t >= 6.3 && t < T_ACHOO) { a = b = CLOSE; }
  else if (t >= T_ACHOO) { a = CLOSE; b = AFTER; e = outCubic(prog(t, T_ACHOO, T_ACHOO + 0.6)); }
  const w = lerp(a.w, b.w, e), cx = lerp(a.c[0], b.c[0], e), cy = lerp(a.c[1], b.c[1], e), k = SW / w;
  return `translate(${SW / 2} ${SH / 2}) scale(${r2(k * 1000) / 1000}) translate(${r2(-cx)} ${r2(-cy)})`;
}

// ---------- frame ----------
function frameSVG(t) {
  const p = boyPose(t);
  const a = antState(t);
  if (a && t > 6.4 && t < T_ACHOO && ['normal', 'blink', 'half'].includes(p.eyes)) p.lookAt = [a.x, a.y];
  // nose: tickled wiggle, flaring nostrils on each breath, sniffles afterwards
  let nx = 0, ny = 0, nr = 0;
  if (t > 10.75 && t < T_ACHOO) { const w = prog(t, 10.75, 11.1); nx = Math.sin(t * 38) * 2.5 * w; ny = Math.sin(t * 27) * 1.5 * w; nr = Math.sin(t * 31) * 9 * w; }
  let flare = p.flare;
  for (const st of [14.32, 14.58]) { const u = prog(t, st, st + 0.18); if (u > 0 && u < 1) { const k = Math.sin(Math.PI * u); ny -= 4 * k; flare += 0.15 * k; } }
  p.nose = [nx, ny, nr, flare];
  // trembling hold right before the sneeze
  if (t > 12.6 && t < 13.14) { const k = prog(t, 12.6, 12.9); p.head += 1.3 * k * Math.sin(t * 70); p.lean += 0.4 * k * Math.sin(t * 53); }
  // shakes it off after the sniffles
  if (t > 14.75 && t < 15.35) { const u = prog(t, 14.75, 15.35); p.head += 6 * Math.sin(u * Math.PI * 6) * (1 - u); }
  // curls bounce from the snap
  if (t > T_ACHOO) { const s = t - T_ACHOO; p.hair = [0, -12 * Math.exp(-s * 5) * Math.cos(s * 22), 5 * Math.exp(-s * 5) * Math.sin(s * 22)]; }
  const antMarkup = a ? antSVG(a, t) : '';
  p.overUpper = holeSVG(t) + (a && a.space === 'upper' ? antMarkup : '');
  p.overHead = crumbsSVG(t) + (a && a.space === 'head' ? antMarkup : '') + sneezeSVG(t) + sniffSVG(t);
  const B = boyMatrix(t).M;
  const boy = `<g transform="matrix(${B.map((v) => r2(v * 1000) / 1000).join(' ')})">${character(p)}</g>`;
  // the ship lurches once when he sneezes (the cabin moves, he floats)
  const j = t < T_ACHOO ? 0 : Math.exp(-(t - T_ACHOO) * 7) * Math.sin((t - T_ACHOO) * 55);
  const halo = `<defs><filter id="antHalo" x="-50%" y="-50%" width="200%" height="200%"><feMorphology in="SourceAlpha" operator="dilate" radius="5" result="d"/><feFlood flood-color="#ffffff"/><feComposite in2="d" operator="in" result="w"/><feMerge><feMergeNode in="w"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>`;
  const cabin = `<g transform="translate(${r2(14 * j)} ${r2(5 * j)})">${cabinSVG(t)}${a && a.space === 'world' ? `${halo}<g filter="url(#antHalo)">${antMarkup}</g>` : ''}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${SW}" height="${SH}" viewBox="0 0 ${SW} ${SH}"><g transform="${camera(t)}">${cabin}${floatersSVG(t)}${boy}</g></svg>`;
}

module.exports = { frameSVG, DURATION, PATH, WAY };
