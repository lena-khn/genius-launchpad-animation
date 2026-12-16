// Builds the astronaut character sheet (SVG). Run: node sheet.js
const fs = require('fs');
const { character, POSES, arm, hand, INK } = require('./rig');

const W = 2400, H = 1720;
const BG = '#fef3dc';
const FONT = `font-family="Segoe UI, Arial, sans-serif"`;

// place a piece of rig-space art (viewBox in original coords) into a box on the sheet
const place = (x, y, w, h, vb, inner, clip = false) =>
  `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${vb}" overflow="${clip ? 'hidden' : 'visible'}">${inner}</svg>`;
const label = (x, y, t, size = 26, weight = 600, anchor = 'middle', fill = INK) =>
  `<text x="${x}" y="${y}" ${FONT} font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" fill="${fill}">${t}</text>`;
const heading = (y, t, sub) => label(70, y, t, 34, 700, 'start') + (sub ? label(70, y + 34, sub, 22, 400, 'start', '#6b5d4f') : '');
const card = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="22" fill="#fffaf0" stroke="#ead9b8" stroke-width="3"/>`;
const ground = (cx, y, w) => `<ellipse cx="${cx}" cy="${y}" rx="${w}" ry="12" fill="#e9d6ae"/>`;

let out = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="${BG}"/>`;
out += label(70, 80, 'The Genius Launchpad — Astronaut boy · model sheet', 48, 800, 'start');
out += label(70, 122, 'Rebuilt from Astronaut-Apple.svg. Arms bend as one continuous sleeve (no elbow seams); legs keep the original drawing.', 24, 400, 'start', '#6b5d4f');

// ---- Row 1: poses for the opening animation ----
const poses = [
  ['idle', '1 · Idle (original)'],
  ['startled', '2 · Startled by rumble'],
  ['crouch', '3 · Anticipation'],
  ['lookUp', '4 · Follows the rocket'],
  ['cheer', '5 · Cheer'],
];
out += heading(190, 'Key poses for the opening', 'One silhouette per beat; feet stay planted except the cheer hop.');
const pw = 440, ph = 560, py = 250;
poses.forEach(([k, t], i) => {
  const x = 70 + i * (pw + 18);
  out += card(x, py, pw, ph);
  out += ground(x + pw / 2, py + ph - 58, 150);
  // rig viewBox: figure spans ~ x 600-1170, y 0-880
  out += place(x + 20, py + 18, pw - 40, ph - 80, '560 -60 640 940', character(POSES[k]));
  out += label(x + pw / 2, py + ph - 18, t, 24);
});

// ---- Row 2: expressions (head crops) ----
const exprs = [
  ['Neutral', {}],
  ['Blink', { eyes: 'blink' }],
  ['Surprise', { eyes: 'wide', brows: 'raised', mouth: 'gasp' }],
  ['Looking up', { eyes: 'normal', look: [4, -7], brows: 'raised' }],
  ['Smile (closed)', { mouth: 'smile' }],
  ['Joy', { eyes: 'happy', brows: 'raised', mouth: 'cheer' }],
];
const ey = 900;
out += heading(ey - 20, 'Expressions', 'Eyes, brows and mouth swap independently. No extra highlights or gradients.');
const ew = 362, eh = 330;
exprs.forEach(([t, e], i) => {
  const x = 70 + i * (ew + 10);
  out += card(x, ey + 40, ew, eh);
  out += place(x + 12, ey + 52, ew - 24, eh - 64, '585 40 500 420', character(e), true);
  out += label(x + ew / 2, ey + eh + 22, t, 24);
});

// ---- Row 3: elbow bend test + hands ----
const by = 1320;
out += heading(by, 'Elbow bend test', 'Same arm from straight to fully bent: the sleeve stays one piece.');
const bends = [0, 40, 80, 120, 150];
bends.forEach((b, i) => {
  const x = 70 + i * 250;
  out += card(x, by + 50, 236, 300);
  const a = arm('front', { shoulder: 80, bend: b, hand: 'open' });
  out += place(x + 10, by + 60, 216, 250, '640 470 300 300',
    `<g stroke="${INK}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round" fill="#fffaf0"><circle cx="812" cy="508" r="9" fill="${INK}" stroke="none"/>${a.svg}</g>`);
  out += label(x + 118, by + 336, `${b}°`, 24);
});

const hx = 1370;
out += label(hx, by, 'Hands', 34, 700, 'start');
out += label(hx, by + 34, 'Swappable at the wrist; the cuff always covers the join.', 22, 400, 'start', '#6b5d4f');
[['open', 'Open', 180], ['apple', 'Apple grip', -90], ['fist', 'Fist', 0]].forEach(([n, t, ang], i) => {
  const x = hx + i * 330;
  out += card(x, by + 50, 310, 300);
  out += place(x + 20, by + 60, 270, 250, '-150 -150 300 300',
    `<g stroke="${INK}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round" fill="#fffaf0">${hand(n, n === 'apple' ? [-30, 70] : [-60, 0], ang)}</g>`);
  out += label(x + 155, by + 336, t, 24);
});

out += `</svg>`;
fs.writeFileSync('Astronaut-Character-Sheet.svg', out);
console.log('written');
