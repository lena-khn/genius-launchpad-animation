// Asset sheet for the apple-eating scene. Run: node eat-sheet.js
const fs = require('fs');
const { character, appleArt, appleDefs, crumb, HEAD_GEAR, INK } = require('./rig');
const { EAT } = require('./eat-poses');

const W = 2400, H = 2020;
const FONT = `font-family="Segoe UI, Arial, sans-serif"`;
const place = (x, y, w, h, vb, inner, clip = false) =>
  `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${vb}" overflow="${clip ? 'hidden' : 'visible'}">${inner}</svg>`;
const label = (x, y, t, size = 24, weight = 600, anchor = 'middle', fill = INK) =>
  `<text x="${x}" y="${y}" ${FONT} font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" fill="${fill}">${t}</text>`;
const heading = (y, t, sub) => label(70, y, t, 34, 700, 'start') + (sub ? label(70, y + 34, sub, 22, 400, 'start', '#6b5d4f') : '');
const card = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="22" fill="#fffaf0" stroke="#ead9b8" stroke-width="3"/>`;
const ink = (inner) => `<g stroke="${INK}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round" fill="#fffaf0">${appleDefs()}${inner}</g>`;

let o = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#fef3dc"/>`;
o += label(70, 80, 'Apple scene — asset sheet', 48, 800, 'start');
o += label(70, 122, 'Helmet comes off to eat. Same rig, same arm rules: the sleeve stays behind the body, only the hand and apple come in front of the face.', 24, 400, 'start', '#6b5d4f');

// Row 1: helmet off head + helmet prop + apple stages + crumbs
let y = 190;
o += heading(y, 'Props', 'Helmet off, helmet as a prop, apple in 4 stages, bitten-off pieces.');
y += 50;
o += card(70, y, 330, 360) + place(85, y + 10, 300, 310, '640 90 420 420', character(EAT.hold(0)), true) + label(235, y + 345, 'Head, helmet off');
o += card(420, y, 330, 360) + place(440, y + 20, 290, 290, '560 30 520 520', ink(`<g fill="#fff">${HEAD_GEAR}</g>`)) + label(585, y + 345, 'Helmet prop');
['Whole', '1 bite', '2 bites', '3 bites'].forEach((t, i) => {
  const x = 770 + i * 300;
  o += card(x, y, 285, 360) + place(x + 20, y + 30, 245, 260, '975 270 190 190', ink(appleArt(i))) + label(x + 142, y + 345, t);
});
o += card(1970, y, 360, 360) + place(1990, y + 30, 320, 280, '-60 -50 120 100', ink(crumb(-30, -20, 10) + crumb(20, -25, -40, 0.8) + crumb(-15, 18, 70, 0.9) + crumb(28, 20, 140, 0.7))) + label(2150, y + 345, 'Crumbs');

// Row 2: mouths
y += 420;
o += heading(y, 'Eating mouths', 'Open for the bite, lips pressed on a mouthful, two chew shapes with cheek puff, tongue lick.');
y += 50;
const mouths = [
  ['Open / bite', { ...EAT.hold(0), mouth: 'bite', brows: 'raised' }],
  ['Chomp', { ...EAT.hold(1), mouth: 'chomp', puff: 1, eyes: 'happy' }],
  ['Chew A', { ...EAT.hold(1), mouth: 'chewA', puff: 0.65, eyes: 'happy' }],
  ['Chew B', { ...EAT.hold(1), mouth: 'chewB', puff: 0.85, eyes: 'happy' }],
  ['Yum (lick)', { ...EAT.hold(1), mouth: 'yum', eyes: 'happy', brows: 'raised' }],
  ['Smile', { ...EAT.hold(1), mouth: 'smile' }],
];
mouths.forEach(([t, p], i) => {
  const x = 70 + i * 377;
  o += card(x, y, 360, 340) + place(x + 15, y + 10, 330, 290, '740 160 330 290', character(p), true) + label(x + 180, y + 325, t);
});

// Row 3: key poses
y += 400;
o += heading(y, 'Key poses', 'Admire → open → bite → pull away chewing → yum. Feet stay planted the whole scene.');
y += 50;
const poses = [
  ['1 · Admire', EAT.admire(0)], ['2 · Open wide', EAT.open(0)], ['3 · Bite', EAT.bite(0)],
  ['4 · Pull + chomp', EAT.pull(1)], ['5 · Chew', EAT.chewB(1)], ['6 · Yum', EAT.yum(1)],
];
poses.forEach(([t, p], i) => {
  const x = 70 + i * 377;
  o += card(x, y, 360, 520) + `<ellipse cx="${x + 180}" cy="${y + 455}" rx="120" ry="12" fill="#e9d6ae"/>` +
    place(x + 15, y + 15, 330, 460, '590 160 600 740', character(p)) + label(x + 180, y + 505, t);
});
o += '</svg>';
fs.writeFileSync('Apple-Scene-Assets.svg', o);
console.log('ok');
