// Rendert index.html (three.js) frameweise mit Playwright und kodiert per ffmpeg zu MP4.
// Aufruf: node render.js [ausgabe.mp4] [fps] [frames-dir] [breite] [höhe]  |  Test: node render.js --test <dir> t1 t2 ...
const { chromium } = require('playwright');
const { spawnSync, spawn } = require('child_process');
const path = require('path'), fs = require('fs');
(async () => {
  const args = process.argv.slice(2);
  const srv = spawn('python3', ['-m', 'http.server', '8765', '--bind', '127.0.0.1'], { cwd: __dirname, stdio: 'ignore' });
  await new Promise(r => setTimeout(r, 800));
  const test = args[0] === '--test';
  const [w, h] = test ? [1280, 720] : [+(args[3] || 1280), +(args[4] || 720)];
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  page.on('console', m => console.log('[page]', m.text())); page.on('pageerror', e => console.log('[err]', e.message));
  await page.goto(`http://127.0.0.1:8765/index.html?static&w=${w}&h=${h}`);
  await page.waitForFunction(() => window.READY, null, { timeout: 30000 });
  const grab = async (t, file) => { await page.evaluate(t => window.renderFrame(t), t); await (await page.$('#c')).screenshot({ path: file }); };
  try {
    if (test) { for (const t of args.slice(2)) await grab(parseFloat(t), path.join(args[1], `t_${t}.png`)); }
    else {
      const out = path.resolve(args[0] || 'liegestuetz-3d.mp4'), fps = +(args[1] || 30);
      const dir = args[2] || fs.mkdtempSync(path.join(require('os').tmpdir(), 'frames-'));
      const n = Math.round(await page.evaluate(() => window.DURATION) * fps);
      for (let i = 0; i < n; i++) await grab(i / fps, path.join(dir, `f_${String(i).padStart(4, '0')}.png`));
      const r = spawnSync('ffmpeg', ['-y', '-framerate', String(fps), '-i', path.join(dir, 'f_%04d.png'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '17', '-movflags', '+faststart', out], { stdio: 'inherit' });
      process.exitCode = r.status;
    }
  } finally { await browser.close(); srv.kill(); }
})();
