// Render frames with the installed Chrome, then encode with FFmpeg.
// node render.js <out.mp4> [start=0] [end=DURATION] [fps=30]
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const puppeteer = require('puppeteer-core');
const { frameSVG, DURATION } = require(process.env.SCENE || './scene');

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const [out = 'out.mp4', s = '0', e = String(DURATION), f = '30'] = process.argv.slice(2);
const start = +s, end = +e, fps = +f;
const dir = path.join(__dirname, process.env.FRAMES || 'frames');

(async () => {
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir);
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--disable-gpu', '--hide-scrollbars'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
  await page.setContent('<html><body style="margin:0;overflow:hidden;background:#fef3dc"><div id="s"></div></body></html>');
  const n = Math.round((end - start) * fps);
  for (let i = 0; i < n; i++) {
    const t = start + i / fps;
    await page.evaluate((svg) => { document.getElementById('s').innerHTML = svg; }, frameSVG(t));
    await page.screenshot({ path: path.join(dir, `f${String(i).padStart(5, '0')}.png`), clip: { x: 0, y: 0, width: 1920, height: 1080 } });
    if (i % 30 === 0) process.stdout.write(`${i}/${n} `);
  }
  await browser.close();
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-framerate', String(fps), '-i', path.join(dir, 'f%05d.png'),
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '16', '-preset', 'slow', '-movflags', '+faststart', out]);
  console.log('\nwrote', out, n, 'frames');
})();
