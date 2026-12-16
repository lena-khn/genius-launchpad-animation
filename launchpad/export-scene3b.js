// Exports Scene 3 as separate pieces:
//   Scene3-Assets/   one SVG + transparent PNG per element, and an asset sheet
//   Scene3-Layers/   one transparent video per layer (ProRes 4444 .mov, opens in After Effects / Premiere)
//   Scene3-Crash-Landing.mp4   all layers together
// node export-scene3.js [assets|layers|all]
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const puppeteer = require('puppeteer-core');
const S3 = require('./scene3b');
const { character, NEUTRAL } = require('./rig');
const { antSide } = require('./ant');

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const FPS = 30;
const mode = process.argv[2] || 'all';
const OUT_ASSETS = path.join(__dirname, 'Scene3-v3-Assets');
const OUT_LAYERS = path.join(__dirname, 'Scene3-v3-Layers');

const svgDoc = (w, h, vb, inner) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${vb}">${inner}</svg>`;
const P = (x) => ({ ...NEUTRAL, helmet: true, back: { shoulder: 45, bend: -95, hand: 'apple2' }, front: { shoulder: 98, bend: 53, hand: 'open' }, ...x });
const ANT = `<g transform="translate(852 58) scale(1.15)">${antSide({ breathe: 0 })}</g>`;
const boy = (pose) => character({ ...P(pose), overHead: ANT });

// element name -> [width, height, viewBox, svg inner]
const ELEMENTS = {
  'ufo': [900, 700, '-700 -680 1400 1120', S3.ufoArt({ dome: 0 })],
  'ufo-dome-open': [900, 700, '-700 -760 1400 1200', S3.ufoArt({ dome: 1 })],
  'cloud': [500, 300, '-230 -160 460 230', S3.cloud(0, 0, 1)],
  'dry-bush': [400, 250, '-100 -100 200 120', S3.bush(0, 0, 1)],
  'splash': [1000, 800, '-330 -360 660 400', S3.splashArt(0.35, 3)],
  'ripples': [1200, 300, '-480 -100 960 200', S3.rippleArt(0.55, 4, 1)],
  'dizzy-stars': [700, 300, '-240 -90 480 180', S3.dizzyStars(0.2)],
  'ant-side': [400, 300, '-60 -80 120 90', antSide({ breathe: 0 })],
  'astronaut-flying': [700, 1000, '560 -20 640 920', boy({ front: { shoulder: 150, bend: 10, hand: 'open', handTwist: -10 }, back: { shoulder: -70, bend: 25, hand: 'apple2' }, eyes: 'squeeze', brows: 'raised', mouth: 'aah', mouthSize: 0.8 })],
  'astronaut-dizzy': [700, 1000, '560 -20 640 920', boy({ eyes: 'dizzy', mouth: 'chewA', brows: 'worried' })],
  'astronaut-surprised': [700, 1000, '560 -20 640 920', boy({ eyes: 'wide', look: [8, -1], brows: 'raised', mouth: 'gasp', front: { shoulder: 118, bend: 10, hand: 'open', handTwist: -10 } })],
};
const BACKGROUNDS = {
  'background-space': S3.layerSVG('space', 0),
  'background-sky-clouds': S3.layerSVG('sky', 0),
  'background-mountains': S3.layerSVG('mountains', 0),
  'background-ground-pond': S3.layerSVG('ground', 0),
  'foreground-tree': S3.layerSVG('tree', 0),
};

async function shoot(page, svg, w, h, file) {
  await page.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
  await page.evaluate((s) => { document.getElementById('s').innerHTML = s; }, svg);
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  await page.screenshot({ path: file, omitBackground: true, clip: { x: 0, y: 0, width: w, height: h } });
}

(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--disable-gpu', '--hide-scrollbars'] });
  const page = await browser.newPage();
  const STAGE = path.join(__dirname, 'stage.html');
  fs.writeFileSync(STAGE, '<html><body style="margin:0;overflow:hidden;background:transparent"><div id="s"></div></body></html>');
  const goStage = async () => { await page.goto('file:///' + STAGE.replace(/\\/g, '/')); };
  await goStage();
  const settle = async () => { await page.evaluate(() => Promise.all([...document.images, ...document.querySelectorAll('image')].map((i) => i.decode ? i.decode().catch(() => {}) : null))); };

  if (mode === 'assets' || mode === 'all') {
    fs.rmSync(OUT_ASSETS, { recursive: true, force: true });
    fs.mkdirSync(OUT_ASSETS);
    for (const [name, [w, h, vb, inner]] of Object.entries(ELEMENTS)) {
      const doc = svgDoc(w, h, vb, inner);
      fs.writeFileSync(path.join(OUT_ASSETS, name + '.svg'), doc);
      await shoot(page, doc, w, h, path.join(OUT_ASSETS, name + '.png'));
    }
    for (const [name, inner] of Object.entries(BACKGROUNDS)) {
      const doc = svgDoc(1920, 1080, '0 0 1920 1080', inner);
      fs.writeFileSync(path.join(OUT_ASSETS, name + '.svg'), doc);
      await shoot(page, doc, 1920, 1080, path.join(OUT_ASSETS, name + '.png'));
    }
    // asset sheet
    const names = Object.keys(ELEMENTS);
    const cell = 380, cols = 5, rows = Math.ceil(names.length / cols), W = cols * cell + 60, H = 150 + rows * (cell + 40) + 40;
    let sheet = `<rect width="${W}" height="${H}" fill="#fef3dc"/><text x="30" y="70" font-family="Segoe UI, Arial" font-size="44" font-weight="800" fill="#281d35">Scene 3 – The Crash Landing (space → landing) · elements</text>
<text x="30" y="110" font-family="Segoe UI, Arial" font-size="22" fill="#6b5d4f">Every element is a separate SVG + transparent PNG in Scene3-v3-Assets. Mountains and tree come from your packs. Backgrounds are full 1920×1080 layers.</text>`;
    names.forEach((n, i) => {
      const [w, h, vb, inner] = ELEMENTS[n];
      const x = 30 + (i % cols) * cell, y = 140 + Math.floor(i / cols) * (cell + 40);
      sheet += `<rect x="${x}" y="${y}" width="${cell - 20}" height="${cell - 20}" rx="20" fill="#fffaf0" stroke="#ead9b8" stroke-width="3"/>`;
      sheet += `<svg x="${x + 15}" y="${y + 15}" width="${cell - 50}" height="${cell - 50}" viewBox="${vb}">${inner}</svg>`;
      sheet += `<text x="${x + (cell - 20) / 2}" y="${y + cell + 14}" text-anchor="middle" font-family="Segoe UI, Arial" font-size="22" font-weight="600" fill="#281d35">${n}</text>`;
    });
    await shoot(page, svgDoc(W, H, `0 0 ${W} ${H}`, `<rect width="${W}" height="${H}" fill="#fef3dc"/>` + sheet), W, H, path.join(__dirname, 'Scene3-v3-Asset-Sheet.png'));
    for (const f of fs.readdirSync(path.join(__dirname, 'assets3'))) fs.copyFileSync(path.join(__dirname, 'assets3', f), path.join(OUT_ASSETS, f));
    console.log('assets done');
  }

  if (mode === 'layers' || mode === 'all') {
    fs.mkdirSync(OUT_LAYERS, { recursive: true });
    const n = Math.round(S3.DURATION * FPS);
    await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
    for (const layer of S3.LAYERS) {
      const dir = path.join(__dirname, 'frames-s3v3-' + layer);
      fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir);
      for (let i = 0; i < n; i++) {
        await page.evaluate((s) => { document.getElementById('s').innerHTML = s; }, S3.frameSVG(i / FPS, layer));
        if (i === 0) await page.evaluate(() => new Promise((r) => setTimeout(r, 300)));
        await page.screenshot({ path: path.join(dir, `f${String(i).padStart(5, '0')}.png`), omitBackground: true, clip: { x: 0, y: 0, width: 1920, height: 1080 } });
      }
      const out = path.join(OUT_LAYERS, `${S3.LAYERS.indexOf(layer) + 1}-${layer}.mov`);
      execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-framerate', String(FPS), '-i', path.join(dir, 'f%05d.png'),
        '-c:v', 'prores_ks', '-profile:v', '4444', '-pix_fmt', 'yuva444p10le', '-vendor', 'apl0', out]);
      console.log('layer', layer, 'done');
    }
    // combined: stack the layer frames in order (identical to rendering the whole frame)
    const inputs = [], chain = [];
    S3.LAYERS.forEach((l, i) => { inputs.push('-framerate', String(FPS), '-i', path.join(__dirname, 'frames-s3v3-' + l, 'f%05d.png')); });
    let last = '[0]';
    for (let i = 1; i < S3.LAYERS.length; i++) { chain.push(`${last}[${i}]overlay=format=auto[o${i}]`); last = `[o${i}]`; }
    execFileSync('ffmpeg', ['-loglevel', 'error', '-y', ...inputs, '-filter_complex', chain.join(';'), '-map', last,
      '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '16', '-preset', 'slow', '-movflags', '+faststart', path.join(__dirname, 'Scene3-Crash-Landing-v3.mp4')]);
    console.log('combined done');
  }
  await browser.close();
})();
