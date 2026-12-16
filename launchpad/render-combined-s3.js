// Renders Scene 3 (v3) with all layers in one pass -> Scene3-Crash-Landing-v3.mp4
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const puppeteer = require('puppeteer-core');
const S3 = require('./scene3b');
(async () => {
  const dir = path.join(__dirname, 'frames-s3v3-all');
  fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir);
  const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--disable-gpu'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080 });
  const STAGE = path.join(__dirname, 'stage.html');
  fs.writeFileSync(STAGE, '<html><body style="margin:0;overflow:hidden"><div id="s"></div></body></html>');
  await page.goto('file:///' + STAGE.replace(/\\/g, '/'));
  const n = Math.round(S3.DURATION * 30);
  for (let i = 0; i < n; i++) {
    await page.evaluate((s) => { document.getElementById('s').innerHTML = s; }, S3.frameSVG(i / 30));
    if (i === 0) await page.evaluate(() => new Promise((r) => setTimeout(r, 400)));
    await page.screenshot({ path: path.join(dir, `f${String(i).padStart(5, '0')}.png`), clip: { x: 0, y: 0, width: 1920, height: 1080 } });
  }
  await browser.close();
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-framerate', '30', '-i', path.join(dir, 'f%05d.png'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '16', '-preset', 'slow', '-movflags', '+faststart', path.join(__dirname, 'Scene3-Crash-Landing-v3.mp4')]);
  console.log('done', n);
})();
