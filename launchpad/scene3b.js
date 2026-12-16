// Scene 3 (v3) – The Crash Landing.
// 1) Space: the UFO spins and zooms past comets and planets.  2) The camera pans down into the sky.
// 3) The UFO spins down and SPLASHes into the pond.  4) He bounces out onto the sand, gets dizzy,
// then spots his UFO floating in the water.
// Separate layers (back to front): space, sky, mountains, ground, ufo, fx, boy, tree.
// Image files (mountain cutouts) are referenced relatively from assets3/, so pages load from this folder.
const fs = require('fs');
const path = require('path');
const { character, NEUTRAL, INK } = require('./rig');
const { antSide } = require('./ant');

const DURATION = 13.0;
const SW = 1920, SH = 1080;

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
function puffs(list, fill = '#fff', edge = '#000072', w = 5) {
  list = list.filter((p) => p[2] > 1.5);
  if (!list.length) return '';
  const c = (p, e) => `<circle cx="${r2(p[0])}" cy="${r2(p[1])}" r="${r2(Math.max(0, p[2] + e))}"/>`;
  return `<g fill="${edge}">${list.map((p) => c(p, w)).join('')}</g><g fill="${fill}">${list.map((p) => c(p, 0)).join('')}</g>`;
}

// =====================================================================================
// ELEMENTS
// =====================================================================================

// The UFO (redrawn as clean vector from the user's UFO pack: blue dome, red saucer, yellow lights,
// blue band, grey legs, maroon outline). Origin = centre of the blue band. dome 0..1 = dome hinged open.
const UFO_INK = '#5c0a06';
function ufoArt({ dome = 0, lights = 0 } = {}) {
  const o = [];
  // legs (back pair shorter, front pair longer)
  for (const [x, w, h] of [[-205, 125, 230], [30, 125, 230], [-440, 120, 300], [270, 120, 300]]) {
    o.push(`<rect x="${x}" y="130" width="${w}" height="${h - 130}" rx="18" fill="#c9c9cd"/><path d="M${x + 18} 150V${h - 18}" stroke="#ececef" stroke-width="22" stroke-linecap="round"/><path d="M${x + w - 22} 150V${h - 18}" stroke="#a6a3aa" stroke-width="18" stroke-linecap="round"/><rect x="${x}" y="130" width="${w}" height="${h - 130}" rx="18" fill="none"/>`);
  }
  // little yellow bumps peeking behind the upper body ends
  o.push(`<circle cx="-435" cy="-140" r="46" fill="#f9b91c"/><circle cx="435" cy="-140" r="46" fill="#f9b91c"/>`);
  // dome (glass), hinged on its left base when it opens
  const ang = -62 * outBack(dome, 1.6);
  o.push(`<g transform="rotate(${r2(ang)} -330 -195)"><path d="M-330 -195C-330 -455 -165 -615 -5 -615C165 -615 320 -455 320 -195Z" fill="#4cc9dd"/>
<path d="M-305 -200C-300 -420 -150 -585 -5 -588C-110 -560 -230 -440 -235 -230Z" fill="#a7e8f0" stroke="none"/>
<path d="M200 -540C300 -470 320 -330 312 -200L60 -200C210 -240 260 -380 200 -540Z" fill="#37a9bf" stroke="none"/>
<circle cx="-82" cy="-448" r="68" fill="#bdeef4" stroke="none"/><circle cx="-204" cy="-360" r="28" fill="#bdeef4" stroke="none"/>
<path d="M232 -398C250 -320 210 -270 100 -262C200 -300 225 -340 232 -398Z" fill="#c8eef4" stroke="none"/>
<path d="M-330 -195C-330 -455 -165 -615 -5 -615C165 -615 320 -455 320 -195Z" fill="none"/></g>`);
  // seat inside, seen when the dome is open
  if (dome > 0.05) o.push(`<path d="M-120 -195V-330Q-120 -380 -60 -380H60Q120 -380 120 -330V-195Z" fill="#fc0332"/><path d="M-150 -230H150V-195H-150Z" fill="#ffda40"/>`);
  // upper red body
  o.push(`<path d="M-330 -195H330L560 -40H-560Z" fill="#e8202a"/><path d="M-300 -175H300" stroke="#f77a7f" stroke-width="20" stroke-linecap="round"/><path d="M330 -195L560 -40H380Z" fill="#cc1820" stroke="none"/>`);
  // lights (blink in sequence when lights > 0)
  [-283, -97, 90, 277].forEach((x, i) => {
    const on = lights > 0 ? (Math.floor(lights * 6 + i) % 4 === 0 ? 1 : 0) : 1;
    o.push(`<circle cx="${x}" cy="-125" r="44" fill="${on ? '#f9b91c' : '#d38c10'}"/><path d="M${x - 26} -110A30 30 0 0 0 ${x + 26} -110" fill="none" stroke="#e09a10" stroke-width="14" stroke-linecap="round"/><circle cx="${x}" cy="-125" r="44" fill="none"/>`);
  });
  // lower red body
  o.push(`<path d="M-560 50H560L430 140Q420 150 400 150H-400Q-420 150 -430 140Z" fill="#e8202a"/><path d="M-470 80H-20" stroke="#f2444c" stroke-width="22" stroke-linecap="round"/><path d="M380 50H560L430 140Q420 150 400 150H300Z" fill="#cc1820" stroke="none"/>`);
  // blue band
  o.push(`<rect x="-630" y="-45" width="1260" height="95" rx="47" fill="#2bb3f2"/><path d="M-590 -18H280" stroke="#7fd2f8" stroke-width="16" stroke-linecap="round"/><path d="M300 -45H583Q630 -45 630 2Q630 50 583 50H300Z" fill="#3a8fc4" stroke="none"/><rect x="-630" y="-45" width="1260" height="95" rx="47" fill="none"/>`);
  return `<g stroke="${UFO_INK}" stroke-width="26" stroke-linejoin="round" stroke-linecap="round">${o.join('')}</g>`;
}

// ---------- space (styled after the reference: indigo/purple nebula, comets, striped planet, orange planet) ----------
function sparkle(x, y, s, fill, op = 1) {
  return `<path transform="translate(${r2(x)} ${r2(y)}) scale(${r2(s)})" opacity="${r2(op)}" d="M0 -20Q2 -2 20 0Q2 2 0 20Q-2 2 -20 0Q-2 -2 0 -20Z" fill="${fill}"/>`;
}
function spaceLayer(t) {
  let o = `<defs><linearGradient id="spG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a1a6e"/><stop offset="0.5" stop-color="#1b1557"/><stop offset="1" stop-color="#2d1670"/></linearGradient>
<radialGradient id="orangeGlow" cx="0.5" cy="0.5" r="0.5"><stop offset="0.6" stop-color="#ff9a3c" stop-opacity="0.45"/><stop offset="1" stop-color="#ff9a3c" stop-opacity="0"/></radialGradient></defs>`;
  o += `<rect width="${SW}" height="${SH}" fill="url(#spG)"/>`;
  // nebula clouds
  o += `<path d="M0 260Q240 160 420 250Q620 120 860 230Q1040 300 980 420Q820 520 600 450Q380 560 160 470Q0 430 0 380Z" fill="#3a2a8a" opacity="0.55"/>`;
  o += `<path d="M1920 120Q1700 60 1520 160Q1340 120 1260 230Q1300 340 1480 330Q1660 400 1820 320Q1920 290 1920 260Z" fill="#33247e" opacity="0.6"/>`;
  o += `<path d="M700 820Q900 700 1120 780Q1300 720 1460 820Q1400 940 1180 920Q960 1000 760 930Z" fill="#2c2078" opacity="0.6"/>`;
  // star field (twinkling) and sparkles
  for (let i = 0; i < 170; i++) {
    const x = rand(i) * SW, y = rand(i + 300) * SH, tw = 0.5 + 0.5 * Math.sin(t * (2 + 3 * rand(i + 50)) + i);
    o += `<circle cx="${r2(x)}" cy="${r2(y)}" r="${r2(1 + 1.8 * rand(i + 70))}" fill="#ffffff" opacity="${r2(0.35 + 0.55 * tw)}"/>`;
  }
  for (let i = 0; i < 14; i++) o += sparkle(rand(i + 900) * SW, rand(i + 950) * SH, 0.6 + 0.7 * rand(i + 990) + 0.15 * Math.sin(t * 3 + i), i % 3 ? '#c9b6ff' : '#ffffff');
  // comets: streak in from top-right towards bottom-left, cyan heads
  for (let i = 0; i < 4; i++) {
    const period = 2.4, ph = (t + i * 0.7) % period / period;
    const sx = 400 + i * 420 + 900 * (1 - ph), sy = -120 + 700 * ph + i * 60;
    const len = 380;
    o += `<defs><linearGradient id="cm${i}" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#5ff0ff"/><stop offset="1" stop-color="#5ff0ff" stop-opacity="0"/></linearGradient></defs>`;
    o += `<path d="M${r2(sx)} ${r2(sy)}L${r2(sx + len * 0.82)} ${r2(sy - len * 0.57)}" stroke="url(#cm${i})" stroke-width="7" stroke-linecap="round"/><circle cx="${r2(sx)}" cy="${r2(sy)}" r="9" fill="#bff8ff"/><circle cx="${r2(sx)}" cy="${r2(sy)}" r="16" fill="#5ff0ff" opacity="0.35"/>`;
  }
  // big striped purple planet (bottom left)
  o += `<defs><clipPath id="purp"><circle cx="160" cy="1160" r="560"/></clipPath></defs><circle cx="160" cy="1160" r="560" fill="#7a3fd0"/>
<g clip-path="url(#purp)">${[640, 720, 800, 880, 960, 1040].map((y, i) => `<path d="M-500 ${y}Q160 ${y - 120} 820 ${y + 40}" stroke="${i % 2 ? '#9b5ee8' : '#5f2cad'}" stroke-width="${i % 2 ? 34 : 22}" fill="none"/>`).join('')}
<circle cx="420" cy="760" r="420" fill="#2a1460" opacity="0.25"/></g>`;
  // orange crater planet (bottom right) with glow
  const ox = 1760, oy = 930;
  o += `<circle cx="${ox}" cy="${oy}" r="300" fill="url(#orangeGlow)"/><circle cx="${ox}" cy="${oy}" r="190" fill="#f07a22"/>
<defs><clipPath id="orng"><circle cx="${ox}" cy="${oy}" r="190"/></clipPath></defs><g clip-path="url(#orng)"><circle cx="${ox + 60}" cy="${oy - 70}" r="140" fill="#f79a3c"/>
<ellipse cx="${ox - 50}" cy="${oy - 70}" rx="46" ry="34" fill="#ffc27a"/><ellipse cx="${ox + 60}" cy="${oy + 10}" rx="58" ry="40" fill="#ffc27a"/><ellipse cx="${ox - 90}" cy="${oy + 60}" rx="34" ry="24" fill="#c4561a"/><ellipse cx="${ox + 20}" cy="${oy + 110}" rx="40" ry="26" fill="#c4561a"/></g>`;
  return o;
}

// ---------- the landing view (styled after the reference: blue sky, white clouds, grey mountains, orange sand, pond) ----------
const IMG = (name, x, y, w, flip = false) => {
  const sz = IMG_SIZE[name], h = w * sz[1] / sz[0];
  const img = `<image href="assets3/${name}.png" x="${r2(x)}" y="${r2(y - h)}" width="${r2(w)}" height="${r2(h)}" preserveAspectRatio="none"/>`;
  return flip ? `<g transform="translate(${r2(2 * x + w)} 0) scale(-1 1)">${img}</g>` : img;
};
const IMG_SIZE = {};
for (const f of fs.readdirSync(path.join(__dirname, 'assets3')).filter((f) => f.endsWith('.png'))) {
  const b = fs.readFileSync(path.join(__dirname, 'assets3', f));
  IMG_SIZE[f.replace('.png', '')] = [b.readUInt32BE(16), b.readUInt32BE(20)];   // PNG width / height
}
function cloud(x, y, s) {
  return `<g transform="translate(${r2(x)} ${r2(y)}) scale(${s})"><path d="M-170 60Q-190 0 -130 -10Q-120 -90 -40 -90Q0 -150 80 -120Q150 -110 160 -40Q220 -30 215 30Q210 60 190 60Z" fill="#ffffff"/></g>`;
}
function skyLayer(t) {
  // the sky reaches up into space with a gradient, so the camera pan reads as one continuous move
  return `<defs><linearGradient id="upG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1a6e"/><stop offset="0.55" stop-color="#3d6fcf"/><stop offset="1" stop-color="#4cbbea"/></linearGradient></defs><rect y="-760" width="${SW}" height="760" fill="url(#upG)"/><rect width="${SW}" height="${SH}" fill="#4cbbea"/>${cloud(110, 330, 1.25)}${cloud(1700, 250, 1.35)}${cloud(1090 + 8 * Math.sin(t * 0.3), 470, 0.9)}`;
}
const GROUND_Y = 700;
function mountainsLayer() {
  let o = '';
  // back row (smaller, partly hidden), then front row of grey rock
  o += IMG('mtn-bluegrey-range', -60, GROUND_Y + 10, 700);
  o += IMG('mtn-grey-cliff', 520, GROUND_Y + 15, 520);
  o += IMG('mtn-bluegrey-range', 980, GROUND_Y + 10, 640, true);
  o += IMG('mtn-tall-grey', 1430, GROUND_Y + 20, 420);
  o += IMG('mtn-grey-spire', 820, GROUND_Y + 25, 300);
  o += IMG('mtn-grey-spire', 1800, GROUND_Y + 25, 250, true);
  return o;
}
function bush(x, y, s = 1) {
  let o = '';
  for (let i = 0; i < 9; i++) { const a = (-160 + i * 17.5) * Math.PI / 180, l = 60 + 25 * rand(i + x); o += `<path d="M0 0Q${r2(Math.cos(a) * l * 0.4)} ${r2(Math.sin(a) * l * 0.6)} ${r2(Math.cos(a) * l)} ${r2(Math.sin(a) * l)}" stroke="${i % 2 ? '#7d8424' : '#9aa233'}" stroke-width="9" fill="none" stroke-linecap="round"/>`; }
  return `<g transform="translate(${r2(x)} ${r2(y)}) scale(${s})"><ellipse cx="0" cy="4" rx="70" ry="12" fill="#c06b2c" opacity="0.6"/>${o}<path d="M-50 0Q0 -60 50 0Z" fill="#8a9128"/></g>`;
}
const POND = { x: 1460, y: 860 };          // centre of the pond surface (where the UFO splashes down)
const POND_SURFACE = 830;                  // water line used for the floating UFO
function groundLayer(t) {
  let o = `<rect y="${GROUND_Y}" width="${SW}" height="${SH - GROUND_Y}" fill="#e2893a"/>`;
  o += `<path d="M0 ${GROUND_Y}H${SW}V${GROUND_Y + 16}H0Z" fill="#d97c30"/>`;
  // lighter sandy path sweeping down to the left
  o += `<path d="M380 ${SH}Q520 900 760 820Q900 790 1000 760Q760 770 600 820Q420 900 250 ${SH}Z" fill="#f0a75a"/>`;
  // speckles
  [[180, 780], [420, 760], [640, 900], [300, 990], [980, 1010], [1160, 740], [760, 1040]].forEach(([x, y], i) => { o += `<ellipse cx="${x}" cy="${y}" rx="${14 + 6 * rand(i)}" ry="6" fill="#c46a2a"/>`; });
  // pond (right side) with its clay rim
  o += `<path d="M820 ${SH}Q860 960 1010 900Q1140 850 1250 790Q1400 730 1640 728Q1800 726 1920 730V${SH}Z" fill="#b5502a"/>`;
  o += `<path d="M846 ${SH}Q884 972 1024 918Q1150 870 1262 812Q1410 752 1640 750Q1800 748 1920 752V${SH}Z" fill="#2f9fd0"/>`;
  o += `<path d="M900 ${SH}Q940 990 1060 945Q1180 900 1290 845Q1430 785 1640 782Q1800 780 1920 784" fill="none" stroke="#49b8e3" stroke-width="18" opacity="0.8"/>`;
  for (let i = 0; i < 9; i++) {
    const x = 1060 + ((rand(i) * 900 + t * 18 * (1 + rand(i + 9))) % 900), y = 820 + 220 * rand(i + 30), w = 70 + 80 * rand(i + 60);
    if (y > 760 + (1920 - x) * 0.0 && x + w < 1960) o += `<path d="M${r2(x)} ${r2(y)}q${r2(w / 2)} -12 ${r2(w)} 0" stroke="#bfeaf8" stroke-width="6" fill="none" stroke-linecap="round" opacity="0.8"/>`;
  }
  // bushes, a boulder, pebbles
  o += bush(330, GROUND_Y + 6, 0.9) + bush(1120, GROUND_Y + 8, 0.95) + bush(1780, GROUND_Y + 4, 0.85) + bush(160, 1000, 1.25);
  o += `<g transform="translate(160 ${GROUND_Y + 4})"><path d="M-80 0Q-90 -60 -30 -78Q40 -95 80 -60Q100 -30 90 0Z" fill="#b5714a" stroke="#7a4426" stroke-width="5"/><path d="M-60 -40Q0 -70 60 -48" fill="none" stroke="#d08b5f" stroke-width="10" stroke-linecap="round"/></g>`;
  [[520, 790], [1300, 718], [70, 820]].forEach(([x, y]) => { o += `<ellipse cx="${x}" cy="${y}" rx="18" ry="11" fill="#a3653a" stroke="#6e3f20" stroke-width="4"/>`; });
  return o;
}
// the tree pack (user's), used for the big foreground tree
const TREE_SVG = fs.readFileSync(path.join(__dirname, '..', 'bg-trees', 'trees.svg'), 'utf8')
  .replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '')
  .replace(/\s(inkscape|sodipodi):[\w-]+="[^"]*"/g, '').replace(/xlink:href=/g, 'href=')
  .replace(/id="clip_(\d+)"/g, 'id="treeclip_$1"').replace(/url\(#clip_(\d+)\)/g, 'url(#treeclip_$1)');
const TREES = [
  { x: 96, y: 63, w: 84, h: 176, bx: 137.5 }, { x: 197, y: 49, w: 160, h: 190, bx: 282 }, { x: 374, y: 36, w: 64, h: 203, bx: 407 },
  { x: 62, y: 277, w: 130, h: 187, bx: 137.5 }, { x: 200, y: 249, w: 149, h: 215, bx: 275 }, { x: 379, y: 256, w: 54, h: 208, bx: 407 },
];
function treeUse(i, X, Y, H) {
  const T = TREES[i], k = H / T.h, W = T.w * k, left = X - (T.bx - T.x) * k;
  return `<svg x="${r2(left)}" y="${r2(Y - H)}" width="${r2(W)}" height="${r2(H)}" viewBox="${T.x} ${T.y} ${T.w} ${T.h}" overflow="hidden"><use href="#treeArt"/></svg>`;
}
function treeLayer(t) {
  const sway = 1.2 * Math.sin(t * 0.9);
  return `<defs><g id="treeArt">${TREE_SVG}</g></defs><g transform="rotate(${r2(sway)} 230 1060)">${treeUse(4, 230, 1060, 1080)}</g>`;
}

// ---------- effects ----------
function splashArt(u, seed = 0) {
  if (u <= 0 || u >= 1) return '';
  const rise = Math.sin(Math.PI * Math.min(1, u * 1.15));
  const crown = [];
  const N = 9;
  for (let i = 0; i < N; i++) {
    const a = -165 + (150 / (N - 1)) * i, ar = a * Math.PI / 180, edge = i === 0 || i === N - 1 ? 0.55 : 1;
    const len = (170 + 120 * rand(i + seed)) * rise * edge, bx = Math.cos(ar) * 110 * (0.6 + 0.7 * u);
    for (let j = 0; j <= 5; j++) { const f = j / 5, rr = (30 - 16 * f) * (0.5 + 0.5 * rise) * edge; if (rr > 3) crown.push([bx + Math.cos(ar) * len * 0.55 * f, -len * f, rr]); }
  }
  for (let i = 0; i < 16; i++) {
    const a = (-165 + 150 * rand(i + seed + 30)) * Math.PI / 180, sp = 460 + 420 * rand(i + seed + 40), tt = u * 1.5;
    const x = Math.cos(a) * sp * tt, y = Math.sin(a) * sp * tt + 620 * tt * tt;
    if (y < 30) crown.push([x, y, (10 + 8 * rand(i + seed + 50)) * (1 - u * 0.7)]);
  }
  for (let i = 0; i < 10; i++) crown.push([(i - 4.5) * 40 * (0.8 + 0.7 * u), 4 - 8 * rand(i + seed + 70), (30 + 12 * rand(i + seed + 80)) * (1 - u * 0.6)]);
  return puffs(crown, '#ffffff', '#1f78a8', 5) + `<g fill="#bfeaf8">${crown.filter((_, i) => i % 3 === 0).map((p) => `<circle cx="${r2(p[0] + p[2] * 0.25)}" cy="${r2(p[1] + p[2] * 0.25)}" r="${r2(p[2] * 0.45)}"/>`).join('')}</g>`;
}
function rippleArt(u, rings = 3, size = 1) {
  let o = '';
  for (let i = 0; i < rings; i++) {
    const v = clamp(u * 1.3 - i * 0.18); if (v <= 0 || v >= 1) continue;
    const rx = (60 + 360 * outCubic(v)) * size;
    o += `<ellipse rx="${r2(rx)}" ry="${r2(rx * 0.2)}" fill="none" stroke="#bfeaf8" stroke-width="${r2(8 * (1 - v))}" opacity="${r2(1 - v)}"/>`;
  }
  return o;
}
function dizzyStars(t, rx = 190, ry = 50) {
  let o = '';
  for (let i = 0; i < 3; i++) {
    const a = t * 5 + i * (2 * Math.PI / 3), front = Math.sin(a) > 0;
    o += `<g transform="translate(${r2(Math.cos(a) * rx)} ${r2(Math.sin(a) * ry)}) scale(${front ? 2 : 1.5})" opacity="${front ? 1 : 0.75}"><path d="M0 -22L6 -7 22 -6 10 4 14 20 0 11 -14 20 -10 4 -22 -6 -6 -7Z" fill="#ffda40" stroke="#000072" stroke-width="4" stroke-linejoin="round"/></g>`;
  }
  return o;
}

// =====================================================================================
// TIMING
// =====================================================================================
const T_PAN0 = 3.2, T_PAN1 = 4.1, T_SPLASH = 6.0;
// camera pan from space down into the sky: landing world sits one screen below at first
const panY = (t) => SH * inOut(prog(t, T_PAN0, T_PAN1));   // 0 -> 1080

// UFO: spins and moves in space, keeps spinning while falling, then floats in the pond
function ufoState(t) {
  const spin = (a) => ({ sx: Math.cos(a), shade: Math.cos(a) < 0 });   // spinning about its own vertical axis
  if (t < T_PAN0) {
    const u = t / T_PAN0;
    const x = lerp(-250, 1100, u) , y = 300 + 120 * Math.sin(u * Math.PI) + 140 * u;
    return { x, y, k: 0.24, rot: -18 + 30 * Math.sin(t * 2.2), spinA: t * 7, lights: t, dome: 0, smoke: 0 };
  }
  if (t < T_SPLASH) {
    // falls from where it was in space down through the pan, then curves into the pond, spinning faster
    const u = prog(t, T_PAN0, T_SPLASH);
    const sx = 1100, sy = 300 + 140;
    const ex = POND.x, ey = POND_SURFACE - 20;
    const x = lerp(sx, ex, inOut(u)) + 60 * Math.sin(u * Math.PI * 2);
    const y = lerp(sy, ey, inQuad(u));
    return { x, y, k: lerp(0.24, 0.27, u), rot: 40 * Math.sin(t * 3.4) * (1 - 0.4 * u), spinA: t * (7 + 6 * u), lights: t, dome: 0, smoke: 1 };
  }
  const s = t - T_SPLASH;
  const sink = 26 * Math.exp(-s * 3.2) * Math.cos(s * 6);
  const bob = 3 * Math.sin(t * 2.4);
  return { x: POND.x, y: POND_SURFACE - 20 + sink + bob, k: 0.27, rot: 12 + 8 * Math.exp(-s * 2.5) * Math.sin(s * 7) + 3 * Math.sin(t * 1.7),
    spinA: 0, lights: t > T_SPLASH + 1.5 ? t : 0, dome: prog(t, T_SPLASH + 0.02, T_SPLASH + 0.22), smoke: 0 };
}
function ufoLayer(t) {
  const s = ufoState(t);
  let o = '';
  // smoke spiral while it falls
  if (t > T_PAN0 && t < T_SPLASH + 1.0) {
    const list = [];
    for (let i = 0; i < 48; i++) {
      const born = T_PAN0 + i * 0.06; if (born > Math.min(t, T_SPLASH)) break;
      const age = t - born, life = 1.0; if (age > life) continue;
      const st = ufoState(born), a = born * 9;
      list.push([st.x + Math.cos(a) * 60 - 20 * age, st.y - 40 + Math.sin(a) * 30 - 60 * age, (16 + 10 * rand(i)) * (0.6 + age) * (1 - Math.pow(age / life, 2))]);
    }
    o += puffs(list, '#ffffff', '#9aa6c8', 4);
  }
  // spin: squash horizontally with the cosine of the spin angle (the saucer turns round and round)
  const c = Math.cos(s.spinA), sxk = s.spinA ? 0.55 + 0.45 * Math.abs(c) : 1;
  // spin lines around it while spinning (like the reference's swoosh marks)
  let marks = '';
  if (s.spinA) for (let i = 0; i < 3; i++) {
    const a = s.spinA * 0.7 + i * 2.1;
    marks += `<path d="M${r2(Math.cos(a) * 760)} ${r2(Math.sin(a) * 420)}A760 420 0 0 1 ${r2(Math.cos(a + 0.5) * 760)} ${r2(Math.sin(a + 0.5) * 420)}" fill="none" stroke="#ffb84a" stroke-width="30" stroke-linecap="round"/>`;
  }
  const ufo = `<g transform="translate(${r2(s.x)} ${r2(s.y)}) rotate(${r2(s.rot)}) scale(${r2(s.k * sxk)} ${r2(s.k)})">${marks}${ufoArt({ dome: s.dome, lights: s.lights })}</g>`;
  if (t < T_SPLASH) return o + ufo;
  return o + `<defs><clipPath id="aboveWater"><rect x="0" y="-400" width="${SW}" height="${POND_SURFACE + 18 + 400}"/></clipPath></defs><g clip-path="url(#aboveWater)">${ufo}</g>`
    + `<ellipse cx="${POND.x}" cy="${POND_SURFACE + 18}" rx="${r2(170 + 4 * Math.sin(t * 3))}" ry="16" fill="none" stroke="#bfeaf8" stroke-width="6"/>`;
}
function fxLayer(t) {
  let o = '';
  const at = [POND.x, POND_SURFACE + 18];
  const su = prog(t, T_SPLASH, T_SPLASH + 1.1);
  if (t >= T_SPLASH) o += `<g transform="translate(${at[0]} ${at[1]})">${rippleArt(prog(t, T_SPLASH, T_SPLASH + 3.2), 4, 0.9)}</g>`;
  if (su > 0 && su < 1) o += `<g transform="translate(${at[0]} ${at[1]}) scale(1.1)">${splashArt(su, 3)}</g>`;
  if (t > T_SPLASH + 1) o += `<g transform="translate(${at[0]} ${at[1] + 2})">${rippleArt(((t - T_SPLASH - 1) % 2.4) / 2.4, 2, 0.5)}</g>`;
  // bounce puffs
  CONTACTS.forEach((c, n) => {
    const d = t - c; if (d < 0 || d > 0.6) return;
    const p = HOPS[n][3], list = [];
    for (let i = 0; i < 6; i++) { const side = i % 2 ? 1 : -1; list.push([p[0] + side * (30 + 80 * outCubic(d / 0.6) * (0.6 + 0.4 * rand(i + n))), p[1] - 10 - 20 * d, (16 + 6 * rand(i)) * (1 - d / 0.6) * (n ? 0.7 : 1)]); }
    o += puffs(list, '#f6c27f', '#b5602a', 4);
  });
  return o;
}

// ---------- the boy: shot out of his seat, three bounces on the sand ----------
const BOY = { pivot: [880, 470], feetY: 870 };
const LAND = [820, 925];
const SEAT = [POND.x - 30, POND_SURFACE - 120];
const HOPS = [
  [T_SPLASH + 0.08, 7.1, SEAT, [1060, 905], 560, 0.14, 0.62],
  [7.1, 7.65, [1060, 905], [920, 915], 210, 0.62, 0.64],
  [7.65, 8.0, [920, 915], LAND, 70, 0.64, 0.64],
];
const CONTACTS = [7.1, 7.65, 8.0];
const REST = { shoulder: 98, bend: 53, hand: 'open' };
const HOLD = { shoulder: 45, bend: -95, hand: 'apple2' };
const P = (x) => ({ ...NEUTRAL, helmet: true, back: HOLD, front: REST, ...x });
function boyState(t) {
  if (t < HOPS[0][0]) return null;
  let x = LAND[0], y = LAND[1], k = 0.64, rot = 0, air = false;
  for (const [t0, t1, A, B, apex, k0, k1] of HOPS) {
    if (t >= t0 && t < t1) {
      const u = (t - t0) / (t1 - t0);
      x = lerp(A[0], B[0], u); y = lerp(A[1], B[1], u) - apex * 4 * u * (1 - u); k = lerp(k0, k1, u); air = true;
      rot = t0 === HOPS[0][0] ? -30 * Math.sin(Math.PI * u) - 48 * u * (1 - u) : -10 * Math.sin(Math.PI * u);
    }
  }
  let squash = 1;
  for (const c of CONTACTS) { const d = t - c; if (d >= 0 && d < 0.32) squash = Math.min(squash, 1 - 0.28 * Math.exp(-d * 9) * Math.cos(d * 22) * (c === CONTACTS[0] ? 1 : 0.7)); }
  let pose;
  if (air) pose = P({ front: { shoulder: 150, bend: 10, hand: 'open', handTwist: -10 }, back: { shoulder: -70, bend: 25, hand: 'apple2' }, eyes: 'squeeze', brows: 'raised', mouth: 'aah', mouthSize: 0.8 });
  else if (t < 8.25) pose = P({ eyes: 'squeeze', mouth: 'chomp', brows: 'worried' });
  else if (t < 9.8) pose = P({ eyes: 'dizzy', mouth: 'chewA', brows: 'worried', head: 5 * Math.sin(t * 6), lean: 2 * Math.sin(t * 6 + 1) });
  else if (t < 10.3) { const u = prog(t, 9.8, 10.3); pose = P({ eyes: 'squeeze', mouth: 'chomp', head: 7 * Math.sin(u * Math.PI * 4) * (1 - u) }); }
  else if (t < 10.9) pose = P({ eyes: 'normal', look: [-7, 2], mouth: 'chewA', brows: 'worried', head: 3 });
  else { const u = outBack(prog(t, 10.9, 11.15), 2);
    pose = P({ eyes: 'wide', look: [8, -1], brows: 'raised', mouth: 'gasp', head: lerp(0, -4, u), lean: lerp(0, 4, u), front: { shoulder: lerp(98, 118, u), bend: lerp(53, 10, u), hand: 'open', handTwist: -10 } }); }
  if ((t >= 10.3 && t < 10.4) || (t >= 12.2 && t < 12.3)) if (pose.eyes === 'normal' || pose.eyes === 'wide') pose.eyes = 'blink';
  pose.squash = squash;
  return { x, y, k, rot, pose, air };
}
function boyLayer(t) {
  const b = boyState(t); if (!b) return '';
  const antG = `<g transform="translate(852 58) scale(1.15)">${antSide({ t, flail: b.air ? 0.6 : 0, antenna: t > 10.9 ? 1 : 0.4, breathe: 1 })}</g>`;
  const dizzy = t > 8.2 && t < 9.9 ? `<g transform="translate(850 70)" opacity="${r2(prog(t, 8.2, 8.4) * (1 - prog(t, 9.7, 9.9)))}">${dizzyStars(t)}</g>` : '';
  b.pose.overHead = antG + dizzy;
  const dy = (BOY.feetY - BOY.pivot[1]) * b.k;
  const shadow = b.air ? '' : `<ellipse cx="${r2(b.x)}" cy="${r2(b.y + 6)}" rx="${r2(150 * b.k / 0.64)}" ry="18" fill="#b5602a" opacity="0.45"/>`;
  return shadow + `<g transform="translate(${r2(b.x)} ${r2(b.y - dy)}) rotate(${r2(b.rot)}) scale(${r2(b.k)}) translate(${-BOY.pivot[0]} ${-BOY.pivot[1]})">${character(b.pose)}</g>`;
}

// =====================================================================================
const LAYERS = ['space', 'sky', 'mountains', 'ground', 'ufo', 'fx', 'boy', 'tree'];
const LANDING = new Set(['sky', 'mountains', 'ground', 'fx', 'boy', 'tree']);
function layerSVG(name, t) {
  switch (name) {
    case 'space': return spaceLayer(t);
    case 'sky': return skyLayer(t);
    case 'mountains': return mountainsLayer(t);
    case 'ground': return groundLayer(t);
    case 'ufo': return ufoLayer(t);
    case 'fx': return fxLayer(t);
    case 'boy': return boyLayer(t);
    case 'tree': return treeLayer(t);
  }
  return '';
}
// the pan: space slides up and out, the landing world slides up into place
function placed(name, t) {
  const p = panY(t);
  if (name === 'space') return p >= SH ? '' : `<g transform="translate(0 ${r2(-p)})">${layerSVG(name, t)}</g>`;
  if (LANDING.has(name)) return p <= 0 ? '' : `<g transform="translate(0 ${r2(SH - p)})">${layerSVG(name, t)}</g>`;
  return layerSVG(name, t);   // the UFO is filmed in screen space and stays in view through the pan
}
function frameSVG(t, only = null) {
  const names = only ? [only] : LAYERS;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${SW}" height="${SH}" viewBox="0 0 ${SW} ${SH}">${names.map((n) => `<g id="layer-${n}">${placed(n, t)}</g>`).join('')}</svg>`;
}

module.exports = { frameSVG, layerSVG, LAYERS, DURATION, ufoArt, splashArt, rippleArt, dizzyStars, puffs, cloud, bush, spaceLayer, skyLayer, mountainsLayer, groundLayer, treeLayer };
