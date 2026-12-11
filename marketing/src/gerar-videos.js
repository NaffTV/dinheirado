/* Gera os Reels (MP4 1080x1920, 30 fps) quadro a quadro a partir de reels.html.
   Uso (na raiz do repositório): python3 -m http.server 8765  e, em outro terminal,  node marketing/src/gerar-videos.js
   Requer Playwright (npm i playwright) e ffmpeg. */
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path');
const BASE = process.env.BASE || 'http://localhost:8765/marketing/src/';
const OUT = path.join(__dirname, '..', 'videos');
const FPS = 30;
const VIDEOS = [['v1', 15, '01-quanto-vai-sobrar'], ['v2', 15, '02-parcelas-do-cartao'], ['v3', 12, '03-lista-pro']];
const only = process.argv[2];

(async () => {
  const b = await chromium.launch();
  for (const [id, secs, name] of VIDEOS) {
    if (only && only !== id) continue;
    const p = await (await b.newContext({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 })).newPage();
    await p.goto(`${BASE}reels.html?v=${id}`);
    await p.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map(i => i.decode().catch(() => {}))); });
    await p.evaluate(() => document.getAnimations().forEach(a => a.pause()));
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'reel-'));
    const n = secs * FPS;
    for (let f = 0; f < n; f++) {
      await p.evaluate(t => document.getAnimations().forEach(a => { a.currentTime = t; }), f * 1000 / FPS);
      await p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
      await p.screenshot({ path: path.join(dir, String(f).padStart(4, '0') + '.jpg'), type: 'jpeg', quality: 92 });
    }
    // capa (frame final) para usar como thumbnail
    fs.copyFileSync(path.join(dir, String(n - 1).padStart(4, '0') + '.jpg'), path.join(OUT, name + '-capa.jpg'));
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(dir, '%04d.jpg'),
      '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=stereo', '-shortest',
      '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-pix_fmt', 'yuv420p', '-r', String(FPS),
      '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', path.join(OUT, name + '.mp4')]);
    fs.rmSync(dir, { recursive: true, force: true });
    console.log('videos/' + name + '.mp4');
    await p.close();
  }
  await b.close();
})();
