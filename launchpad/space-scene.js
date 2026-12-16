// Scene: munching an apple while zooming through space -> the ant -> "a... a... a... ACHOO!"
// frameSVG(t) returns one 1920x1080 frame. Character work happens in rig space; a camera maps it to screen.
const { character, resolveArm, arm, crumb, NEUTRAL, ORANGE, INK } = require('./rig');
const { EAT } = require('./eat-poses');
const { ant } = require('./ant');

const DURATION = 15.6;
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
const P = (base, extra = {}) => ({ ...NEUTRAL, ...base, ...extra });
const FLING = { shoulder: 150, bend: 10, hand: 'open', handTwist: -10 };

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
  [10.40, P(HOLDOUT, { brows: 'raised', mouth: 'gasp' }), inOut],
  [11.00, P(HOLDOUT, { eyes: 'squeeze', brows: 'raised', mouth: 'aah', mouthSize: 0.35, head: -5, lean: -1 }), inOut], // a...
  [11.35, P(HOLDOUT, { eyes: 'squeeze', brows: 'raised', mouth: 'aah', mouthSize: 0.2, head: -2 }), inOut],
  [11.60, P(HOLDOUT, { eyes: 'squeeze', brows: 'raised', mouth: 'aah', mouthSize: 0.65, head: -9, lean: -2 }), inOut], // a...
  [11.95, P(HOLDOUT, { eyes: 'squeeze', brows: 'raised', mouth: 'aah', mouthSize: 0.45, head: -5, lean: -1 }), inOut],
  [12.50, P(HOLDOUT, { eyes: 'squeeze', brows: 'raised', mouth: 'aah', mouthSize: 1, head: -14, lean: -4, squash: 1.02 }), inOut], // a...
  [12.85, P(HOLDOUT, { eyes: 'squeeze', brows: 'raised', mouth: 'aah', mouthSize: 1, head: -15, lean: -4.5, squash: 1.025 }), inOut],
  [12.97, P(HOLDOUT, { eyes: 'squeeze', brows: 'raised', mouth: 'sneeze', head: 15, lean: 5, squash: 0.97, front: FLING }), outCubic], // ACHOO
  [13.40, P(HOLDOUT, { eyes: 'squeeze', brows: 'raised', mouth: 'sneeze', head: 11, lean: 3, front: FLING }), inOut],
  [14.00, P(HOLDOUT, { eyes: 'normal', brows: 'raised', mouth: 'gasp', head: 0, lean: 0, front: REST }), inOut],
  [14.70, P(HOLDOUT, { eyes: 'happy', brows: 'raised', mouth: 'cheer', head: -3 }), (x) => outBack(x, 1.5)],
  [DURATION, P(HOLDOUT, { eyes: 'happy', brows: 'raised', mouth: 'cheer', head: -3 }), inOut],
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
    head: L('head'), lean: L('lean'), squash: L('squash'), puff: L('puff'), mouthSize: L('mouthSize'),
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
  if (['normal'].includes(p.eyes) && [[0.35], [5.6], [7.9], [14.2]].some(([bt]) => t >= bt && t < bt + 0.1)) p.eyes = 'blink';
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
  [955.4, 456],                                                         // over the collar: from here on it is on the face (head space)
  [945.5, 410], [939, 379.5], [933, 352],                               // one straight climb up the cheek to the nose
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

const T_HOLE = 5.95, T_PEEK = 6.05, T_MARCH = 6.6, T_NOSE = 10.6, T_ACHOO = 12.97;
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
  const dt = t - T_ACHOO;          // blown off: flies straight out, keeps its heading (no spin)
  if (dt > 1.2) return null;
  return { x: end.x + 1700 * dt, y: end.y - 380 * dt + 150 * dt * dt, h: end.h, k: 1 + 0.4 * dt, phase: t * 30, stride: 0, flail: 1, antenna: 1, space: 'head' };
}
const antSVG = (a, t) => `<g transform="translate(${r2(a.x)} ${r2(a.y)}) rotate(${r2(a.h)}) scale(${r2(a.k)})">${ant({ phase: a.phase, stride: a.stride, antenna: a.antenna, flail: a.flail || 0, t })}</g>`;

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
function sneezeSVG(t) {
  const dt = t - T_ACHOO; if (dt < 0 || dt > 0.9) return '';
  let puffs = [], lines = '';
  for (let i = 0; i < 12; i++) {
    const a = -35 + 70 * rand(i), sp = 500 + 500 * rand(i + 3), life = 0.6 + 0.3 * rand(i + 5);
    const u = dt / life; if (u >= 1) continue;
    const d = 30 + sp * outCubic(Math.min(1, dt * 1.6)) * 0.6;
    const rr = (18 + 20 * rand(i + 8)) * (0.6 + u) * (1 - Math.pow(u, 3));
    if (rr > 3) puffs.push([955 + Math.cos(a * Math.PI / 180) * d, 372 + Math.sin(a * Math.PI / 180) * d, rr]);
  }
  for (let i = 0; i < 6; i++) {
    const a = (-40 + i * 16) * Math.PI / 180, u = prog(dt, 0, 0.35), v = prog(dt, 0.15, 0.55);
    const r0 = 70 + 220 * v, r1 = 70 + 260 * u;
    if (r1 > r0) lines += `<path d="M${r2(950 + Math.cos(a) * r0)} ${r2(370 + Math.sin(a) * r0)}L${r2(950 + Math.cos(a) * r1)} ${r2(370 + Math.sin(a) * r1)}"/>`;
  }
  const c = (p, e) => `<circle cx="${r2(p[0])}" cy="${r2(p[1])}" r="${r2(p[2] + e)}"/>`;
  return `<g fill="none" stroke="#ffffff" stroke-width="7" stroke-linecap="round" opacity="0.9">${lines}</g><g fill="#99dcfe" stroke="none">${puffs.map((p) => c(p, 5)).join('')}</g><g fill="#ffffff" stroke="none">${puffs.map((p) => c(p, 0)).join('')}</g>`;
}

const recoil = (t) => t < T_ACHOO ? 0 : outCubic(prog(t, T_ACHOO, T_ACHOO + 0.35)) * (1 - inOut(prog(t, T_ACHOO + 0.5, T_ACHOO + 2.4)));
// distance travelled (in seconds of full speed); the sneeze briefly slows the zoom
function travel(t) {
  if (t <= T_ACHOO) return t;
  let d = T_ACHOO; const n = 120, h = (t - T_ACHOO) / n;
  for (let i = 0; i < n; i++) d += h * (1 - 0.7 * recoil(T_ACHOO + (i + 0.5) * h));
  return d;
}

// ---------- space background (screen space, zooming to the right = everything streams left) ----------
const SPACE = '#17154a';
function sparkle(x, y, s, fill) {
  return `<path transform="translate(${r2(x)} ${r2(y)}) scale(${r2(s)})" d="M-2 -21Q0 -27 2 -21C5 -7 6 -5 20 -2Q26 0 20 2C6 5 5 7 2 21Q0 27 -2 21C-5 7 -6 5 -20 2Q-26 0 -20 -2C-6 -5 -5 -7 -2 -21" fill="${fill}"/>`;
}
function spaceSVG(t) {
  const speed = 1; t = travel(t);
  let o = `<rect width="${SW}" height="${SH}" fill="${SPACE}"/>`;
  const wrap = (x, w) => ((x % w) + w) % w;
  // far dots
  for (let i = 0; i < 140; i++) {
    const x = wrap(rand(i) * 2200 - t * 90 * speed, 2200) - 140, y = rand(i + 500) * SH;
    o += `<circle cx="${r2(x)}" cy="${r2(y)}" r="${r2(1.2 + 1.8 * rand(i + 900))}" fill="#ffffff" opacity="${r2(0.35 + 0.5 * rand(i + 77))}"/>`;
  }
  // planets
  const px = wrap(1700 - t * 70 * speed, 2700) - 300;
  o += `<g transform="translate(${r2(px)} 230)"><circle r="95" fill="#ffda40" stroke="${NAVY}" stroke-width="7"/><path d="M-60 -40Q-20 -55 10 -30" fill="none" stroke="#f4b400" stroke-width="10" stroke-linecap="round"/>
<path d="M-160 22Q0 -40 160 -22" fill="none" stroke="${NAVY}" stroke-width="22" stroke-linecap="round"/><path d="M-160 22Q0 -40 160 -22" fill="none" stroke="${ORANGE}" stroke-width="10" stroke-linecap="round"/>
<path d="M-94 18A95 95 0 0 0 94 -8" fill="#ffda40" stroke="${NAVY}" stroke-width="7"/></g>`;
  const mx = wrap(400 - t * 160 * speed, 2500) - 200;
  o += `<g transform="translate(${r2(mx)} 900)"><circle r="48" fill="#b2b2d4" stroke="${NAVY}" stroke-width="6"/><circle cx="-14" cy="-10" r="10" fill="#9898c2"/><circle cx="16" cy="12" r="7" fill="#9898c2"/></g>`;
  // mid sparkles
  for (let i = 0; i < 26; i++) {
    const x = wrap(rand(i + 40) * 2300 - t * 300 * speed, 2300) - 190, y = rand(i + 140) * SH;
    o += sparkle(x, y, 0.45 + 0.5 * rand(i + 240) + 0.08 * Math.sin(t * 4 + i), i % 3 ? '#ffda40' : '#ffffff');
  }
  // speed streaks
  for (let i = 0; i < 18; i++) {
    const len = 120 + 220 * rand(i + 600);
    const x = wrap(rand(i + 300) * 2600 - t * 1500 * speed, 2600) - 300, y = rand(i + 700) * SH;
    o += `<path d="M${r2(x)} ${r2(y)}H${r2(x + len)}" stroke="#ffffff" stroke-width="${r2(3 + 3 * rand(i + 800))}" stroke-linecap="round" opacity="0.55"/>`;
  }
  return o;
}

// ---------- camera ----------
const WIDE = { c: [890, 470], w: 2500 };
const CLOSE = { c: [950, 398], w: 880 };
const AFTER = { c: [930, 460], w: 1350 };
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
  // eyes follow the ant once he notices it
  if (a && t > 6.4 && t < T_ACHOO && ['normal', 'blink'].includes(p.eyes)) p.lookAt = [a.x, a.y];
  // nose wiggle while being tickled
  if (t > 10.55 && t < T_ACHOO) { const w = prog(t, 10.55, 11.0); p.nose = [Math.sin(t * 38) * 2.5 * w, Math.sin(t * 27) * 1.5 * w, Math.sin(t * 31) * 9 * w]; }
  const antMarkup = a ? antSVG(a, t) : '';
  p.overUpper = holeSVG(t) + (a && a.space === 'upper' ? antMarkup : '');
  p.overHead = crumbsSVG(t) + (a && a.space === 'head' ? antMarkup : '') + sneezeSVG(t);
  // floating: gentle bob and forward tilt; the sneeze shoves him backwards
  const rec = recoil(t);
  const calm = t > T_MARCH - 0.3 && t < T_ACHOO ? 0.35 : 1;  // float more gently while the ant walks
  const bob = 12 * calm * Math.sin(t * 2 * Math.PI / 2.2);
  const tilt = 5 + 1.5 * calm * Math.sin(t * 2 * Math.PI / 3.1 + 1) - 12 * rec;
  const boy = `<g transform="translate(${r2(-230 * rec)} ${r2(bob)}) rotate(${r2(tilt)} 880 520)">${character(p)}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${SW}" height="${SH}" viewBox="0 0 ${SW} ${SH}">${spaceSVG(t)}<g transform="${camera(t)}">${boy}</g></svg>`;
}

module.exports = { frameSVG, DURATION, PATH, WAY };
