// Rendert die Canvas-Animation frameweise (Playwright) und kodiert sie mit ffmpeg zu MP4.
// Aufruf: node render.js [ausgabe.mp4] [fps] [frames-verzeichnis]  |  Testframes: node render.js --test <dir> t1 t2 ...
const { chromium } = require('playwright');
const { spawnSync } = require('child_process');
const path = require('path'), fs = require('fs');
(async () => {
  const args = process.argv.slice(2);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 1 });
  await page.goto('file://' + path.join(__dirname, 'index.html') + '?static');
  const grab = async (t, file) => {
    await page.evaluate(t => window.renderFrame(t), t);
    await (await page.$('#c')).screenshot({ path: file });
  };
  if (args[0] === '--test') {
    const dir = args[1];
    for (const t of args.slice(2)) await grab(parseFloat(t), path.join(dir, `t_${t}.png`));
    await browser.close(); return;
  }
  const out = path.resolve(args[0] || 'liegestuetz.mp4'), fps = +(args[1] || 30);
  const dir = args[2] || fs.mkdtempSync(path.join(require('os').tmpdir(), 'frames-'));
  const dur = await page.evaluate(() => window.DURATION), n = Math.round(dur * fps);
  for (let i = 0; i < n; i++) await grab(i / fps, path.join(dir, `f_${String(i).padStart(4, '0')}.png`));
  await browser.close();
  const r = spawnSync('ffmpeg', ['-y', '-framerate', String(fps), '-i', path.join(dir, 'f_%04d.png'),
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-movflags', '+faststart', out], { stdio: 'inherit' });
  process.exit(r.status);
})();
