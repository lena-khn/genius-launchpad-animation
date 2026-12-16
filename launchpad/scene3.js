// Scene 3 – The Crash Landing.
// The ship spins down, SPLASHes into the swamp, the astronaut bounces out onto a grassy island,
// gets dizzy, then spots his ship floating on the other side of the water.
// Built as separate layers (back to front): sky, trees, water, ship, splash, island, boy, front.
const { character, NEUTRAL, INK } = require('./rig');
const { antSide } = require('./ant');

const DURATION = 9.5;
const SW = 1920, SH = 1080;
const NAVY = '#000072';
const COL = {
  sky: '#c9f3e6', sun: '#fff1a8', cloud: '#ffffff', far: '#8fd3bf', farDark: '#6cc2a8',
  trunk: '#7d6a52', leaf: '#3fa37f', leafLight: '#5cc391', moss: '#a5e0b8',
  water: '#3fae9a', waterDark: '#2f8f80', waterLight: '#9fe8d6', pad: '#5cc66d', padDark: '#3f9c50', flower: '#ff9ec2',
  grass: '#84dc5a', grassDark: '#3f9a3a', dirt: '#b07a45', dirtDark: '#87572c', reed: '#3c9b4f', cattail: '#8a5a2b',
  white: '#ffffff', red: '#fc0332', yellow: '#ffda40', blue: '#01a7fd', sky2: '#99dcfe', lilac: '#e6e3ff', orange: '#ff8a16',
};

// ---------- easing ----------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const prog = (t, a, b) => clamp((t - a) / (b - a));
const inOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const outCubic = (x) => 1 - Math.pow(1 - x, 3);
const inQuad = (x) => x * x;
const outBack = (x, s = 1.70158) => 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2);
const r2 = (n) => Math.round(n * 100) / 100;
const rand = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// =====================================================================================
// ELEMENTS (each one is a standalone drawing, centred on its own origin)
// =====================================================================================

// The spaceship, outside: round pod matching the inside (big oval window + side portholes).
// canopy 0..1 = the big window lid swinging open; flame 0..1; origin = centre of the pod.
function shipArt({ canopy = 0, flame = 0, t = 0 } = {}) {
  const o = [];
  // nozzle flame (behind)
  if (flame > 0.01) {
    const f = flame * (1 + 0.15 * Math.sin(t * 47) + 0.08 * Math.sin(t * 83));
    o.push(`<g transform="translate(0 150) scale(${r2(0.8 + 0.2 * flame)} ${r2(f)})"><path d="M-30 0Q-40 60 0 110Q40 60 30 0Z" fill="${COL.red}" stroke="${NAVY}" stroke-width="6"/><path d="M-18 0Q-22 45 0 78Q22 45 18 0Z" fill="${COL.yellow}"/><path d="M-8 0Q-9 25 0 44Q9 25 8 0Z" fill="#fff"/></g>`);
  }
  // little fins / legs
  o.push(`<path d="M-120 70Q-175 120 -160 175Q-125 150 -95 112Z" fill="${COL.red}"/><path d="M120 70Q175 120 160 175Q125 150 95 112Z" fill="${COL.red}"/><path d="M-16 118Q0 190 16 118Z" fill="${COL.red}"/>`);
  o.push(`<path d="M-36 112H36L28 150H-28Z" fill="${NAVY}"/>`);
  // red dome cap + antenna
  o.push(`<path d="M0 -150V-205" fill="none" stroke-width="8"/><circle cx="0" cy="-212" r="14" fill="${COL.yellow}"/>`);
  o.push(`<path d="M-105 -92A105 72 0 0 1 105 -92Z" fill="${COL.red}" transform="translate(0 -18)"/>`);
  // body
  o.push(`<ellipse cx="0" cy="0" rx="175" ry="132" fill="${COL.white}"/>`);
  o.push(`<path d="M-158 58Q0 112 158 58Q152 90 120 108Q0 140 -120 108Q-152 90 -158 58Z" fill="${COL.lilac}" stroke="none"/>`);
  o.push(`<path d="M-173 18Q0 70 173 18L170 44Q0 98 -170 44Z" fill="${COL.yellow}"/>`);
  for (let i = 0; i < 7; i++) o.push(`<circle cx="${-120 + i * 40}" cy="${r2(38 + 26 * Math.sin((i / 6) * Math.PI))}" r="5" fill="${COL.orange}" stroke="none"/>`);
  // side portholes
  for (const x of [-128, 132]) o.push(`<circle cx="${x}" cy="-28" r="27" fill="${COL.yellow}"/><circle cx="${x}" cy="-28" r="17" fill="${COL.blue}"/><path d="M${x - 9} -34A11 11 0 0 1 ${x + 2} -42" fill="none" stroke="#fff" stroke-width="4"/>`);
  // big oval window: interior + seat show when the canopy opens
  const wx = 0, wy = -30, wrx = 92, wry = 62;
  o.push(`<ellipse cx="${wx}" cy="${wy}" rx="${wrx + 12}" ry="${wry + 12}" fill="${COL.yellow}"/>`);
  o.push(`<ellipse cx="${wx}" cy="${wy}" rx="${wrx}" ry="${wry}" fill="#1b2a5a"/>`);
  if (canopy > 0.02) o.push(`<g><path d="M-34 30V-28Q-34 -52 0 -52Q34 -52 34 -28V30Z" fill="${COL.red}"/><path d="M-46 22H46V40H-46Z" fill="${COL.yellow}"/></g>`);
  // the glass lid, hinged on its top edge (it swings up and over)
  const k = Math.cos(canopy * Math.PI * 0.85);          // 1 closed -> about -0.9 fully open
  o.push(`<g transform="translate(${wx} ${wy - wry}) scale(1 ${r2(k)}) translate(${-wx} ${-(wy - wry)})"><ellipse cx="${wx}" cy="${wy}" rx="${wrx}" ry="${wry}" fill="${COL.blue}" opacity="${r2(canopy > 0.5 ? 0.9 : 1)}"/><ellipse cx="${wx}" cy="${wy}" rx="${wrx - 16}" ry="${wry - 14}" fill="${COL.sky2}" stroke="none"/><path d="M${wx - 60} ${wy - 6}A62 44 0 0 1 ${wx - 8} ${wy - 44}" fill="none" stroke="#fff" stroke-width="9"/></g>`);
  return `<g stroke="${NAVY}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round">${o.join('')}</g>`;
}

// Puffy smoke (outline pass + fill pass so puffs merge into one cloud)
function puffs(list, fill = '#fff', edge = NAVY, w = 5) {
  if (!list.length) return '';
  const c = (p, e) => `<circle cx="${r2(p[0])}" cy="${r2(p[1])}" r="${r2(Math.max(0, p[2] + e))}"/>`;
  return `<g fill="${edge}">${list.map((p) => c(p, w)).join('')}</g><g fill="${fill}">${list.map((p) => c(p, 0)).join('')}</g>`;
}

// Swamp tree (cypress with hanging moss). origin = base of trunk.
function tree(h = 1, flip = 1) {
  return `<g transform="scale(${flip * h} ${h})" stroke="${NAVY}" stroke-width="6" stroke-linejoin="round">
<path d="M-30 0Q-20 -120 -16 -260H16Q20 -120 30 0Q60 8 70 18H-70Q-60 8 -30 0Z" fill="${COL.trunk}"/>
<path d="M-150 -230Q-170 -300 -110 -320Q-110 -390 -30 -390Q20 -450 90 -400Q170 -400 160 -320Q210 -290 170 -230Q120 -200 60 -225Q0 -195 -60 -225Q-120 -200 -150 -230Z" fill="${COL.leaf}"/>
<path d="M-90 -300Q-60 -340 -20 -330M40 -350Q90 -370 120 -330" fill="none" stroke="${COL.leafLight}" stroke-width="10"/>
<g fill="none" stroke="${COL.moss}" stroke-width="7"><path d="M-120 -225Q-126 -180 -116 -140"/><path d="M-60 -220Q-66 -160 -56 -110"/><path d="M70 -222Q64 -175 74 -130"/><path d="M140 -228Q136 -195 146 -165"/></g></g>`;
}
function lilyPad(s = 1, flower = false) {
  return `<g transform="scale(${s} ${s * 0.45})" stroke="${NAVY}" stroke-width="5"><path d="M0 0L40 -8A42 42 0 1 1 30 -30Z" fill="${COL.pad}"/><path d="M-20 5Q0 20 20 4" fill="none" stroke="${COL.padDark}" stroke-width="5"/>${flower ? `<g transform="translate(-8 -30) scale(1 2.2)"><path d="M0 0Q-14 -16 0 -26Q14 -16 0 0ZM0 0Q-20 -6 -22 -18Q-8 -16 0 0ZM0 0Q20 -6 22 -18Q8 -16 0 0Z" fill="${COL.flower}" stroke-width="3"/><circle r="4" cy="-6" fill="${COL.yellow}" stroke="none"/></g>` : ''}</g>`;
}
function reeds(n = 5, seed = 0, h = 1) {
  let o = '';
  for (let i = 0; i < n; i++) {
    const x = (i - n / 2) * 16 + 6 * rand(i + seed), ht = (120 + 80 * rand(i + seed + 9)) * h, bend = 16 * (rand(i + seed + 3) - 0.5);
    o += `<path d="M${r2(x)} 0Q${r2(x + bend)} ${r2(-ht * 0.6)} ${r2(x + bend * 1.6)} ${r2(-ht)}" fill="none" stroke="${COL.reed}" stroke-width="7" stroke-linecap="round"/>`;
    if (rand(i + seed + 5) > 0.45) o += `<rect x="${r2(x + bend * 1.6 - 8)}" y="${r2(-ht - 4)}" width="16" height="44" rx="8" fill="${COL.cattail}" stroke="${NAVY}" stroke-width="4" transform="rotate(${r2(bend * 0.6)} ${r2(x + bend * 1.6)} ${r2(-ht + 18)})"/>`;
  }
  return o;
}
// The little grassy island (foreground left). origin = its top-middle; top surface is y=0 for x in -260..260.
const ISLAND_TOP = 790, ISLAND_X = 470;
function islandArt() {
  return `<g stroke="${NAVY}" stroke-width="7" stroke-linejoin="round">
<path d="M-400 110Q-410 70 -360 50Q-330 0 -260 -8Q-180 -16 -100 -6Q0 4 100 -4Q190 -14 270 -8Q340 0 370 48Q420 70 405 112Q0 160 -400 110Z" fill="${COL.dirt}"/>
<path d="M-392 92Q0 138 396 96" fill="none" stroke="${COL.dirtDark}" stroke-width="6"/>
<g fill="${COL.dirtDark}" stroke="none"><ellipse cx="-220" cy="70" rx="14" ry="8"/><ellipse cx="60" cy="88" rx="18" ry="9"/><ellipse cx="260" cy="66" rx="12" ry="7"/></g>
<path d="M-365 48Q-330 -8 -260 -12Q-180 -20 -100 -10Q0 0 100 -8Q190 -18 270 -12Q336 -4 366 44Q330 36 300 50Q250 30 200 48Q140 30 90 46Q30 30 -30 46Q-90 30 -150 46Q-210 30 -260 48Q-320 34 -365 48Z" fill="${COL.grass}"/>
<g fill="none" stroke="${COL.grassDark}" stroke-width="5"><path d="M-220 -12l-6 -22M-212 -12l4 -24M-40 -4l-4 -22M-32 -4l6 -20M180 -14l-5 -22M190 -14l5 -22M300 -6l-3 -18"/></g>
<g stroke-width="3"><g transform="translate(-140 -12)"><path d="M0 0V-30" fill="none" stroke="${COL.grassDark}" stroke-width="4"/><circle cy="-34" r="10" fill="#fff"/><circle cy="-34" r="4.5" fill="${COL.yellow}" stroke="none"/></g>
<g transform="translate(230 -14)"><path d="M0 0V-26" fill="none" stroke="${COL.grassDark}" stroke-width="4"/><circle cy="-30" r="9" fill="${COL.yellow}"/></g>
<g transform="translate(110 -8)"><path d="M0 0V-20" fill="none" stroke="${COL.grassDark}" stroke-width="4"/><circle cy="-24" r="8" fill="${COL.flower}"/></g></g>
<g transform="translate(-320 30)">${reeds(5, 7, 0.9)}</g></g>`;
}
// Splash crown + droplets. u = 0..1 through the splash. origin = point of impact on the water.
function splashArt(u, seed = 0) {
  if (u <= 0 || u >= 1) return '';
  const rise = Math.sin(Math.PI * Math.min(1, u * 1.15));
  let crown = [];
  // the crown is a ring of round water blobs thrown up and out, stacked into columns
  const N = 9;
  for (let i = 0; i < N; i++) {
    const a = -165 + (150 / (N - 1)) * i, ar = a * Math.PI / 180, edge = i === 0 || i === N - 1 ? 0.55 : 1;
    const len = (150 + 110 * rand(i + seed)) * rise * edge;
    const bx = Math.cos(ar) * 95 * (0.6 + 0.7 * u);
    const steps = 5;
    for (let j = 0; j <= steps; j++) {
      const f = j / steps, x = bx + Math.cos(ar) * len * 0.55 * f, y = -len * f;
      const rr = (26 - 14 * f) * (0.5 + 0.5 * rise) * edge;
      if (rr > 3) crown.push([x, y, rr]);
    }
  }
  // drops flying out (round, fall under gravity)
  for (let i = 0; i < 16; i++) {
    const a = (-165 + 150 * rand(i + seed + 30)) * Math.PI / 180, sp = 420 + 420 * rand(i + seed + 40), tt = u * 1.5;
    const x = Math.cos(a) * sp * tt, y = Math.sin(a) * sp * tt + 600 * tt * tt, rr = (9 + 8 * rand(i + seed + 50)) * (1 - u * 0.7);
    if (y < 30) crown.push([x, y, rr]);
  }
  // foam ring at the base
  for (let i = 0; i < 10; i++) crown.push([(i - 4.5) * 34 * (0.8 + 0.7 * u), 4 - 8 * rand(i + seed + 70), (26 + 10 * rand(i + seed + 80)) * (1 - u * 0.6)]);
  return puffs(crown, '#ffffff', '#2a8d7f', 5) + `<g fill="${COL.waterLight}" stroke="none">${crown.filter((_, i) => i % 3 === 0).map((p) => `<circle cx="${r2(p[0] + p[2] * 0.25)}" cy="${r2(p[1] + p[2] * 0.25)}" r="${r2(p[2] * 0.45)}"/>`).join('')}</g>`;
}
// expanding ripple rings on the water. origin = centre; perspective-squashed ellipses.
function rippleArt(u, rings = 3, size = 1) {
  let o = '';
  for (let i = 0; i < rings; i++) {
    const v = clamp(u * 1.3 - i * 0.18); if (v <= 0 || v >= 1) continue;
    const rx = (60 + 420 * outCubic(v)) * size;
    o += `<ellipse rx="${r2(rx)}" ry="${r2(rx * 0.16)}" fill="none" stroke="${COL.waterLight}" stroke-width="${r2(8 * (1 - v))}" opacity="${r2(1 - v)}"/>`;
  }
  return o;
}
function dizzyStars(t, rx = 190, ry = 50) {
  let o = '';
  for (let i = 0; i < 3; i++) {
    const a = t * 5 + i * (2 * Math.PI / 3), x = Math.cos(a) * rx, y = Math.sin(a) * ry, front = Math.sin(a) > 0;
    o += `<g transform="translate(${r2(x)} ${r2(y)}) scale(${r2(front ? 2 : 1.5)})" opacity="${front ? 1 : 0.75}"><path d="M0 -22L6 -7 22 -6 10 4 14 20 0 11 -14 20 -10 4 -22 -6 -6 -7Z" fill="${COL.yellow}" stroke="${NAVY}" stroke-width="4" stroke-linejoin="round"/></g>`;
  }
  return o;
}

// =====================================================================================
// ANIMATION
// =====================================================================================
const T_SPLASH = 3.0;
const SHIP_FLOAT = [1660, 715];
const WATER_LINE_AT_SHIP = 742;
// ship: spins down along a curve, 3 1/2 turns, smoke spiral; then bobs, tilted, on the far water
function shipState(t) {
  if (t < T_SPLASH) {
    const u = inQuad(prog(t, 0, T_SPLASH)) * 0.55 + 0.45 * prog(t, 0, T_SPLASH);
    const P0 = [-260, -180], P1 = [600, -140], P2 = [1500, 160], P3 = [SHIP_FLOAT[0], SHIP_FLOAT[1] + 10];
    const v = 1 - u;
    const x = v * v * v * P0[0] + 3 * v * v * u * P1[0] + 3 * v * u * u * P2[0] + u * u * u * P3[0];
    const y = v * v * v * P0[1] + 3 * v * v * u * P1[1] + 3 * v * u * u * P2[1] + u * u * u * P3[1];
    return { x, y, rot: 1260 * inOut(prog(t, 0.1, T_SPLASH)) - 20, k: lerp(0.55, 0.34, u), flame: 0.6 + 0.4 * Math.sin(t * 9), canopy: 0, sink: 0 };
  }
  const s = t - T_SPLASH;
  const sink = 30 * Math.exp(-s * 3.2) * Math.cos(s * 6);               // plunges, pops back up, settles
  const bob = 3 * Math.sin(t * 2.4);
  const tilt = 14 + 10 * Math.exp(-s * 2.5) * Math.sin(s * 7) + 3 * Math.sin(t * 1.7);
  const canopy = outBack(prog(t, T_SPLASH + 0.02, T_SPLASH + 0.18), 2.2);
  return { x: SHIP_FLOAT[0], y: SHIP_FLOAT[1] + sink + bob, rot: tilt, k: 0.34, flame: Math.max(0, 1 - s * 8), canopy, sink };
}
function shipLayer(t) {
  const s = shipState(t);
  let o = '';
  // smoke spiral trailing the spinning ship
  if (t < T_SPLASH + 1.2) {
    const list = [];
    for (let i = 0; i < 40; i++) {
      const born = i * 0.075; if (born > Math.min(t, T_SPLASH)) break;
      const age = t - born, life = 1.1; if (age > life) continue;
      const st = shipState(born), a = (st.rot + 180) * Math.PI / 180;
      const px = st.x + Math.sin(a) * -150 * st.k, py = st.y + Math.cos(a) * 150 * st.k;
      const rr = (16 + 10 * rand(i)) * (0.6 + age) * (1 - Math.pow(age / life, 2)) * st.k * 1.4;
      if (rr > 3) list.push([px - 30 * age, py - 20 * age, rr]);
    }
    o += puffs(list, '#ffffff', '#8b93b8', 4);
  }
  // waterline: the hull below the water is hidden behind a water patch drawn over it
  const ship = `<g transform="translate(${r2(s.x)} ${r2(s.y)}) rotate(${r2(s.rot)}) scale(${r2(s.k)})">${shipArt({ canopy: s.canopy, flame: s.flame, t })}</g>`;
  if (t < T_SPLASH) return o + ship;
  const wl = WATER_LINE_AT_SHIP;   // water surface line at the ship (hull rides high: only the bottom dips in)
  return o + `<defs><clipPath id="aboveWater"><rect x="0" y="-400" width="${SW}" height="${wl + 400}"/></clipPath></defs><g clip-path="url(#aboveWater)">${ship}</g>`
    + `<ellipse cx="${SHIP_FLOAT[0] + 4}" cy="${wl}" rx="${r2(64 + 3 * Math.sin(t * 3))}" ry="7" fill="none" stroke="#ffffff" stroke-width="4" opacity="0.85"/>`;
}

// ---------- boy: bounced out of his seat, three bounces on the island ----------
const BOY = { pivot: [880, 470], feetY: 870 };
const HATCH = [SHIP_FLOAT[0] - 4, SHIP_FLOAT[1] - 16];
// path legs: [t0, t1, from, to, apexHeight, k0, k1]
const HOPS = [
  [T_SPLASH + 0.08, 4.1, HATCH, [680, ISLAND_TOP], 560, 0.12, 0.6],
  [4.1, 4.65, [680, ISLAND_TOP], [560, ISLAND_TOP], 200, 0.6, 0.62],
  [4.65, 5.0, [560, ISLAND_TOP], [ISLAND_X, ISLAND_TOP], 70, 0.62, 0.62],
];
const CONTACTS = [4.1, 4.65, 5.0];
const REST = { shoulder: 98, bend: 53, hand: 'open' };
const HOLD = { shoulder: 45, bend: -95, hand: 'apple2' };
const P = (x) => ({ ...NEUTRAL, helmet: true, back: HOLD, front: REST, ...x });
function boyState(t) {
  if (t < HOPS[0][0]) return null;
  let x = ISLAND_X, y = ISLAND_TOP, k = 0.62, rot = 0, air = false;
  for (const [t0, t1, A, B, apex, k0, k1] of HOPS) {
    if (t >= t0 && t < t1) {
      const u = (t - t0) / (t1 - t0);
      x = lerp(A[0], B[0], u); y = lerp(A[1], B[1], u) - apex * 4 * u * (1 - u); k = lerp(k0, k1, u); air = true;
      rot = (t0 === HOPS[0][0] ? -30 * Math.sin(Math.PI * u) - 12 * u * (1 - u) * 4 : -10 * Math.sin(Math.PI * u));
    }
  }
  // squash on each contact (about the feet), then spring back
  let squash = 1;
  for (const c of CONTACTS) { const d = t - c; if (d >= 0 && d < 0.32) squash = Math.min(squash, 1 - 0.28 * Math.exp(-d * 9) * Math.cos(d * 22) * (c === CONTACTS[0] ? 1 : 0.7)); }
  let pose;
  if (air) pose = P({ front: { shoulder: 150, bend: 10, hand: 'open', handTwist: -10 }, back: { shoulder: -70, bend: 25, hand: 'apple2' },
    eyes: 'squeeze', brows: 'raised', mouth: 'aah', mouthSize: 0.8 });
  else if (t < 5.25) pose = P({ eyes: 'squeeze', mouth: 'chomp', brows: 'worried' });
  else if (t < 6.8) pose = P({ eyes: 'dizzy', mouth: 'chewA', brows: 'worried', head: 5 * Math.sin(t * 6), lean: 2 * Math.sin(t * 6 + 1) });
  else if (t < 7.3) { const u = prog(t, 6.8, 7.3); pose = P({ eyes: 'squeeze', mouth: 'chomp', head: 7 * Math.sin(u * Math.PI * 4) * (1 - u) }); }   // shakes it off
  else if (t < 7.9) pose = P({ eyes: 'normal', look: [-7, 2], mouth: 'chewA', brows: 'worried', head: 3 });                                        // looks around…
  else { const u = outBack(prog(t, 7.9, 8.15), 2);                                                                                                  // …spots the ship!
    pose = P({ eyes: 'wide', look: [8, -1], brows: 'raised', mouth: 'gasp', head: lerp(0, -4, u), lean: lerp(0, 4, u),
      front: { shoulder: lerp(98, 118, u), bend: lerp(53, 10, u), hand: 'open', handTwist: -10 } }); }
  if (t >= 7.3 && t < 7.4 || t >= 8.9 && t < 9.0) if (pose.eyes === 'normal' || pose.eyes === 'wide') pose.eyes = 'blink';
  pose.squash = squash;
  pose.helmet = true;
  return { x, y, k, rot, pose, air };
}
const ANT_ON_HELMET = [852, 58];
function boyLayer(t) {
  const b = boyState(t); if (!b) return '';
  // the ant rides on top of the helmet (side view, upright on the helmet); holds on tight while flying
  const antG = `<g transform="translate(${ANT_ON_HELMET[0]} ${ANT_ON_HELMET[1]}) scale(1.15)">${antSide({ t, flail: b.air ? 0.6 : 0, antenna: t > 7.9 ? 1 : 0.4, breathe: 1, phase: 0, stride: 0 })}</g>`;
  const dizzy = t > 5.2 && t < 6.9 ? `<g transform="translate(850 70)" opacity="${r2(prog(t, 5.2, 5.4) * (1 - prog(t, 6.7, 6.9)))}">${dizzyStars(t)}</g>` : '';
  b.pose.overHead = antG + dizzy;
  // place: feet of the rig (y=870) land on (x, y); pivot for tumbling = body centre
  const dy = (BOY.feetY - BOY.pivot[1]) * b.k;
  return `<g transform="translate(${r2(b.x)} ${r2(b.y - dy)}) rotate(${r2(b.rot)}) scale(${r2(b.k)}) translate(${-BOY.pivot[0]} ${-BOY.pivot[1]})">${character(b.pose)}</g>`;
}
// dust/grass puffs and little rings where he bounces
function bounceFx(t) {
  let o = '';
  CONTACTS.forEach((c, n) => {
    const d = t - c; if (d < 0 || d > 0.6) return;
    const at = HOPS[n][3], list = [];
    for (let i = 0; i < 6; i++) { const side = i % 2 ? 1 : -1; list.push([at[0] + side * (30 + 70 * outCubic(d / 0.6) * (0.6 + 0.4 * rand(i + n))), at[1] - 10 - 20 * d, (14 + 6 * rand(i)) * (1 - d / 0.6) * (n ? 0.7 : 1)]); }
    o += puffs(list.filter((p) => p[2] > 2), '#ffffff', NAVY, 4);
  });
  return o;
}

// ---------- background layers (styled after the reference: bright blue sky, flat tree row, turquoise water) ----------
const fs = require('fs');
const path = require('path');
const TREE_SVG = fs.readFileSync(path.join(__dirname, '..', 'bg-trees', 'trees.svg'), 'utf8')
  .replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '')
  .replace(/\s(inkscape|sodipodi):[\w-]+="[^"]*"/g, '').replace(/xlink:href=/g, 'href=')
  .replace(/id="clip_(\d+)"/g, 'id="treeclip_$1"').replace(/url\(#clip_(\d+)\)/g, 'url(#treeclip_$1)');
// the six trees from the user's tree pack (crop boxes in the pack's own units, base = bottom centre)
const TREES = [
  { x: 96, y: 63, w: 84, h: 176, bx: 137.5 },   // light green oval
  { x: 197, y: 49, w: 160, h: 190, bx: 282 },   // cloud tree
  { x: 374, y: 36, w: 64, h: 203, bx: 407 },    // pine
  { x: 62, y: 277, w: 130, h: 187, bx: 137.5 }, // dark round
  { x: 200, y: 249, w: 149, h: 215, bx: 275 },  // big light tree
  { x: 379, y: 256, w: 54, h: 208, bx: 407 },   // tall cypress
];
const treeDefs = `<defs><g id="treeArt">${TREE_SVG}</g></defs>`;
function treeUse(i, X, Y, H, flip = 1) {
  const T = TREES[i], k = H / T.h, W = T.w * k, left = X - (T.bx - T.x) * k;
  const inner = `<svg x="${r2(left)}" y="${r2(Y - H)}" width="${r2(W)}" height="${r2(H)}" viewBox="${T.x} ${T.y} ${T.w} ${T.h}" overflow="hidden"><use href="#treeArt"/></svg>`;
  return flip < 0 ? `<g transform="translate(${r2(2 * X)} 0) scale(-1 1)">${inner}</g>` : inner;
}
const BANK_Y = 742;             // far bank: where the tree row stands
const WATER_Y = 770;            // far edge of the water
function cloud(x, y, s) {
  return `<g transform="translate(${r2(x)} ${r2(y)}) scale(${s})"><path d="M-95 30Q-100 0 -70 -4Q-62 -40 -25 -38Q-5 -70 35 -60Q62 -55 70 -25Q100 -25 100 6Q100 30 95 30Z" fill="#fff"/><path d="M-95 30H95" stroke="#d3ecfb" stroke-width="7" stroke-linecap="round"/></g>`;
}
function skyLayer(t) {
  let o = `<defs><linearGradient id="skyG" x1="0" y1="0" x2="1" y2="0.35"><stop offset="0" stop-color="#4fd0f7"/><stop offset="0.45" stop-color="#1fb1f3"/><stop offset="1" stop-color="#0a97ec"/></linearGradient>
<radialGradient id="glow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ffffff" stop-opacity="0.55"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient></defs>`;
  o += `<rect width="${SW}" height="${SH}" fill="url(#skyG)"/>`;
  // soft sun glare + lens flare shapes (top left), as in the reference
  o += `<circle cx="60" cy="220" r="380" fill="url(#glow)"/><path d="M80 218l44 22-8 48-50 8-24-44z" fill="#ffffff" opacity="0.35"/><ellipse cx="192" cy="370" rx="26" ry="62" fill="#ffffff" opacity="0.28"/>`;
  o += cloud(1410 - 10 * Math.sin(t * 0.3), 230, 1.0);
  // pale hills behind the trees
  o += `<path d="M0 640Q160 590 340 625Q520 575 720 620Q900 585 1080 615Q1260 570 1460 612Q1660 580 1920 610V760H0Z" fill="#a9e6c9"/>`;
  o += `<path d="M0 680Q220 650 460 672Q700 640 960 668Q1220 642 1480 666Q1720 646 1920 662V760H0Z" fill="#8edbb6"/>`;
  // dense row of trees along the far bank (two rows; back row smaller)
  o += treeDefs;
  const row = (n, y, hMin, hMax, seed) => {
    let r = '';
    for (let i = 0; i < n; i++) {
      const x = -40 + (i + 0.5) * (2000 / n) + 30 * (rand(i + seed) - 0.5);
      const kind = [1, 4, 0, 3, 5, 1, 4, 2, 0, 1, 3, 4][(i + seed) % 12];
      r += treeUse(kind, x, y + 6 * rand(i + seed + 3), hMin + (hMax - hMin) * rand(i + seed + 7), rand(i + seed + 11) > 0.5 ? 1 : -1);
    }
    return r;
  };
  o += row(16, BANK_Y - 18, 120, 170, 5);
  o += row(13, BANK_Y + 4, 170, 250, 21);
  // cattails and flowers along the bank
  for (let i = 0; i < 14; i++) o += `<g transform="translate(${r2(40 + i * 140 + 40 * rand(i + 50))} ${BANK_Y + 22}) scale(0.55)">${reeds(4, i * 3, 0.9)}</g>`;
  [[520, '#ff6fa8'], [960, '#8e5ce6'], [1290, '#ff6fa8'], [1610, '#ffd23f']].forEach(([x, c]) => {
    o += `<g transform="translate(${x} ${BANK_Y + 10})"><path d="M0 0V-26" stroke="#3c9b4f" stroke-width="4"/><g transform="translate(0 -30)"><circle r="5" cx="-6" fill="${c}"/><circle r="5" cx="6" fill="${c}"/><circle r="5" cy="-6" fill="${c}"/><circle r="5" cy="6" fill="${c}"/><circle r="4" fill="#ffd23f"/></g></g>`;
  });
  // far grassy bank
  o += `<path d="M0 ${BANK_Y}Q480 ${BANK_Y - 8} 960 ${BANK_Y - 2}Q1440 ${BANK_Y + 4} 1920 ${BANK_Y - 6}V${WATER_Y + 4}H0Z" fill="#5ccc5f"/><path d="M0 ${WATER_Y}H1920" stroke="#3ba849" stroke-width="5"/>`;
  return o;
}
function fish(color, s = 1) {
  return `<g transform="scale(${s})"><path d="M-38 0Q-10 -22 24 -6L44 -20 40 0 44 20 24 6Q-10 22 -38 0Z" fill="${color}"/><circle cx="-24" cy="-3" r="3.5" fill="#1a2240"/></g>`;
}
function flowerPad(c, s = 1) {
  return `<g transform="scale(${s})"><path d="M0 0L52 -6A54 22 0 1 1 44 -14Z" fill="#6cd36a" stroke="#43a84a" stroke-width="4"/><path d="M-26 4Q0 12 26 2" fill="none" stroke="#43a84a" stroke-width="4"/>${c ? `<g transform="translate(-6 -10)"><path d="M0 0Q-14 -10 -10 -26Q-2 -16 0 -10Q2 -16 10 -26Q14 -10 0 0Z" fill="${c}"/><path d="M-4 -12Q0 -30 4 -12Z" fill="${c}"/></g>` : ''}</g>`;
}
function waterLayer(t) {
  let o = `<defs><linearGradient id="waterG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4fd0bd"/><stop offset="1" stop-color="#2cb1a3"/></linearGradient></defs>`;
  o += `<rect y="${WATER_Y}" width="${SW}" height="${SH - WATER_Y}" fill="url(#waterG)"/>`;
  o += `<rect y="${WATER_Y}" width="${SW}" height="70" fill="#ffffff" opacity="0.08"/>`;
  // white highlight dashes drifting slowly
  for (let i = 0; i < 16; i++) {
    const y = WATER_Y + 40 + (i % 8) * 36 + 10 * rand(i), x = ((rand(i + 20) * 2300 + t * (14 + 14 * rand(i + 40))) % 2300) - 200, w = 70 + 110 * rand(i + 60);
    o += `<path d="M${r2(x)} ${r2(y)}h${r2(w)}" stroke="#ffffff" stroke-width="6" stroke-linecap="round" opacity="0.75"/>`;
  }
  // fish swimming under the surface
  [[t * 60, 975, '#c98a52', 1, 0], [1800 - t * 45, 940, '#3b8fe8', -0.85, 3]].forEach(([x, y, c, s, ph]) => {
    const xx = ((x % 2200) + 2200) % 2200 - 140;
    o += `<g transform="translate(${r2(xx)} ${r2(y + 4 * Math.sin(t * 2 + ph))}) scale(${s < 0 ? -1 : 1} 1)" opacity="0.85">${fish(c, Math.abs(s))}</g>`;
  });
  // lily pads with little flowers
  [[490, 985, '#ffd23f', 1.1], [975, 975, '#8e5ce6', 1], [1380, 990, '#ff9a3c', 0.95], [1560, 915, '#ff6fa8', 1.05], [1820, 980, null, 1.1], [1180, 860, null, 0.7]].forEach(([x, y, c, s], i) => {
    o += `<g transform="translate(${r2(x + 5 * Math.sin(t * 0.7 + i))} ${r2(y + 2 * Math.sin(t + i))})">${flowerPad(c, s)}</g>`;
  });
  return o;
}
function fxLayer(t) {
  let o = '';
  const at = [SHIP_FLOAT[0], WATER_LINE_AT_SHIP];
  const su = prog(t, T_SPLASH, T_SPLASH + 1.1);
  if (t >= T_SPLASH) o += `<g transform="translate(${at[0]} ${at[1]})">${rippleArt(prog(t, T_SPLASH, T_SPLASH + 3.2), 4, 0.6)}</g>`;
  if (su > 0 && su < 1) o += `<g transform="translate(${at[0]} ${at[1]}) scale(0.75)">${splashArt(su, 3)}</g>`;
  if (t > T_SPLASH + 1) o += `<g transform="translate(${at[0]} ${at[1] + 2})">${rippleArt(((t - T_SPLASH - 1) % 2.4) / 2.4, 2, 0.25)}</g>`;
  return o;
}
// the grassy bank he lands on (foreground left), styled like the reference
const BANK_TOP = 800;
function islandLayer() {
  return `<path d="M-20 ${BANK_TOP - 18}Q300 ${BANK_TOP - 26} 560 ${BANK_TOP - 12}Q700 ${BANK_TOP - 6} 745 ${BANK_TOP + 8}Q770 ${BANK_TOP + 30} 720 ${BANK_TOP + 36}H-20Z" fill="#5fd25d"/>
<path d="M-20 ${BANK_TOP - 18}Q300 ${BANK_TOP - 26} 560 ${BANK_TOP - 12}Q700 ${BANK_TOP - 6} 745 ${BANK_TOP + 8}" fill="none" stroke="#86e874" stroke-width="8" stroke-linecap="round"/>
<path d="M-20 ${BANK_TOP + 36}H720Q760 ${BANK_TOP + 40} 772 ${BANK_TOP + 66}Q782 ${BANK_TOP + 84} 790 ${BANK_TOP + 92}H-20Z" fill="#c4834a"/>
<path d="M-20 ${BANK_TOP + 76}H700Q760 ${BANK_TOP + 76} 784 ${BANK_TOP + 92}H-20Z" fill="#a3653a"/>
<path d="M0 ${BANK_TOP + 92}H1920" stroke="#ffffff" stroke-width="5" opacity="0.85"/>
<g fill="none" stroke="#2f9a3c" stroke-width="5" stroke-linecap="round"><path d="M190 ${BANK_TOP + 20}l8 -26 8 22 8 -24 8 26"/><path d="M420 ${BANK_TOP + 22}l8 -24 8 20 8 -22 8 24"/></g>
<g transform="translate(390 ${BANK_TOP - 6})"><path d="M0 0V-22" stroke="#2f9a3c" stroke-width="4"/><g transform="translate(0 -26)"><circle r="6" cx="-7" fill="#ff6f8f"/><circle r="6" cx="7" fill="#ff6f8f"/><circle r="6" cy="-7" fill="#ff6f8f"/><circle r="6" cy="7" fill="#ff6f8f"/><circle r="5" fill="#ffd23f"/></g></g>`;
}
function frontLayer() { return ''; }

// =====================================================================================
const LAYERS = ['sky', 'water', 'ship', 'fx', 'island', 'boy'];
function layerSVG(name, t) {
  switch (name) {
    case 'sky': return skyLayer(t);
    case 'water': return waterLayer(t);
    case 'ship': return shipLayer(t);
    case 'fx': return fxLayer(t) + bounceFx(t);
    case 'island': return islandLayer();
    case 'boy': return boyLayer(t);
    case 'front': return frontLayer(t);
  }
  return '';
}
function frameSVG(t, only = null) {
  const names = only ? [only] : LAYERS;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${SW}" height="${SH}" viewBox="0 0 ${SW} ${SH}">${names.map((n) => `<g id="layer-${n}">${layerSVG(n, t)}</g>`).join('')}</svg>`;
}

module.exports = { frameSVG, layerSVG, LAYERS, DURATION, shipArt, reeds, splashArt, rippleArt, dizzyStars, puffs, flowerPad, fish, cloud, treeUse, treeDefs, TREES };
