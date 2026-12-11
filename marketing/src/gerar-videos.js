/* Gera os Reels (MP4 1080x1920, 30 fps) quadro a quadro a partir de reels.html, com a narração de audio/reels.json.
   Uso (na raiz do repositório): python3 -m http.server 8765  e, em outro terminal,  node marketing/src/gerar-videos.js [v1|v2|v3] [--sem-voz]
   Requer Playwright (npm i playwright) e ffmpeg.
   Sincronia: cada cena começa um pouco antes da frase correspondente da narração (segs = início de cada frase, em s). */
const { chromium } = require('playwright');
const path = require('path');
const { mapa, capturar, codificar, capa, limpar } = require('./video-util');
const BASE = process.env.BASE || 'http://localhost:8765/marketing/src/';
const OUT = path.join(__dirname, '..', 'videos');
const NARRACAO = require('./audio/reels.json');
const VIDEOS = [['v1', '01-quanto-vai-sobrar'], ['v2', '02-parcelas-do-cartao'], ['v3', '03-lista-pro']];
const ATRASO = 0.3;   // a voz entra 0,3 s após o início
const ANTES = 0.25;   // a cena aparece 0,25 s antes da frase
const args = process.argv.slice(2), only = args.find(a => /^v\d$/.test(a)), semVoz = args.includes('--sem-voz');

(async () => {
  const b = await chromium.launch();
  for (const [id, name] of VIDEOS) {
    if (only && only !== id) continue;
    const p = await (await b.newContext({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 })).newPage();
    await p.goto(`${BASE}reels.html?v=${id}`);
    await p.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map(i => i.decode().catch(() => {}))); });
    const cenas = await p.evaluate(id => [...document.querySelectorAll(`#${id} .cena`)].map(c => {
      const s = getComputedStyle(c); return [parseFloat(s.getPropertyValue('--ini')), parseFloat(s.getPropertyValue('--dur'))];
    }), id);
    await p.evaluate(() => document.getAnimations().forEach(a => a.pause()));
    const fimAnim = Math.max(...cenas.map(([i, d]) => i + d));
    const voz = !semVoz && NARRACAO[id];
    let duracao = fimAnim, tempo = t => t;
    if (voz) {
      if (voz.segs.length !== cenas.length) throw new Error(`${id}: ${voz.segs.length} frases para ${cenas.length} cenas`);
      const pts = [[0, 0]];
      for (let i = 1; i < cenas.length; i++) pts.push([ATRASO + voz.segs[i] - ANTES, cenas[i][0]]);
      const ultima = pts[pts.length - 1];
      duracao = Math.max(ATRASO + voz.end + 0.9, ultima[0] + (fimAnim - ultima[1]));
      pts.push([duracao, fimAnim]);
      tempo = mapa(pts);
    }
    const q = await capturar(p, duracao, (pg, t) => pg.evaluate(ms => document.getAnimations().forEach(a => { a.currentTime = ms; }), tempo(t) * 1000));
    capa(q, q.n - 1, path.join(OUT, name + '-capa.jpg'));
    codificar(q, path.join(OUT, name + '.mp4'), voz ? path.join(__dirname, 'audio', voz.audio) : null, ATRASO);
    limpar(q);
    console.log('videos/' + name + '.mp4', duracao.toFixed(1) + 's', voz ? 'com narração' : 'sem voz');
    await p.close();
  }
  await b.close();
})();
