// Timing board: key frames of the whole opening with timecodes and beat notes.
const fs = require('fs'), path = require('path');
const puppeteer = require('puppeteer-core');
const { frameSVG } = require('./scene');
const BEATS = [
  [0.3, 'Wide shot', 'Boy idle with apple, rocket on the pad. Blink at 0.7s.'],
  [1.6, 'Rumble', 'Rocket shakes, puffs at the base. Boy flinches then snaps to surprise.'],
  [2.35, 'Wind-up', 'Rocket squashes down, flame ignites. Boy holds, eyes on rocket.'],
  [2.75, 'Lift-off', 'Smoke rolls out both ways. Boy swings to watch it go.'],
  [3.25, 'Climb', 'Rocket stretches with speed and tilts into its logo angle.'],
  [3.75, 'Circle pops', 'Yellow circle springs open behind the rocket.'],
  [4.1, 'Lock in', 'Rocket overshoots and settles; white gap fades in, sparkles twinkle.'],
  [4.8, 'Title', '“The Genius Launchpad” wipes in left to right.'],
  [5.6, 'Tagline', '“Where learning takes off” rises in.'],
  [5.82, 'Crouch', 'Boy dips down to get ready to hop.'],
  [6.05, 'Cheer', 'Hop with apple up, joyful face.'],
  [7.5, 'Hold', 'Final frame: flame flickers, sparkles twinkle, boy breathes.'],
];
(async () => {
  const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080 });
  const imgs = [];
  for (const [t] of BEATS) {
    await page.setContent(`<body style="margin:0">${frameSVG(t)}</body>`);
    imgs.push((await page.screenshot({ type: 'jpeg', quality: 85, clip: { x: 0, y: 0, width: 1920, height: 1080 } })).toString('base64'));
  }
  const cols = 4, tw = 560, th = 315, pad = 30, cap = 92, W = cols * tw + (cols + 1) * pad, rows = Math.ceil(BEATS.length / cols);
  const H = 150 + rows * (th + cap + pad);
  let html = `<body style="margin:0;background:#fef3dc;font-family:Segoe UI,Arial,sans-serif;color:#281d35;width:${W}px">
<div style="padding:34px ${pad}px 0"><div style="font-size:40px;font-weight:800">The Genius Launchpad — opening · timing board</div>
<div style="font-size:21px;color:#6b5d4f;margin-top:6px">8.0 s · 1920×1080 · 30 fps. Frame times shown under each key.</div></div>
<div style="display:grid;grid-template-columns:repeat(${cols},${tw}px);gap:${pad}px;padding:${pad}px">`;
  BEATS.forEach(([t, title, note], i) => {
    html += `<div><img src="data:image/jpeg;base64,${imgs[i]}" style="width:${tw}px;height:${th}px;border-radius:14px;border:3px solid #ead9b8;display:block"/>
<div style="font-size:22px;font-weight:700;margin-top:8px">${i + 1}. ${title} <span style="font-weight:500;color:#b5651d">${t.toFixed(2)}s · f${Math.round(t * 30)}</span></div>
<div style="font-size:18px;color:#5a4e44;margin-top:2px">${note}</div></div>`;
  });
  html += `</div></body>`;
  await page.setViewport({ width: W, height: H });
  await page.setContent(html);
  await page.screenshot({ path: 'Opening-Timing-Board.png', fullPage: true });
  await browser.close();
  console.log('board written');
})();
