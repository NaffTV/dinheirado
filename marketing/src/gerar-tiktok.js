/* Gera a série "A Bia e o Dinheirado" para TikTok (MP4 1080x1920, 30 fps) a partir de tiktok.html e da narração em audio/epN.(mp3|json).
   Uso (na raiz do repositório): python3 -m http.server 8765  e, em outro terminal,  node marketing/src/gerar-tiktok.js [1|2|3]
   Sem o MP3 do episódio (audio: null no JSON), o vídeo sai só com legendas, no tempo estimado do roteiro. */
const { chromium } = require('playwright');
const path = require('path');
const { capturar, codificar, capa, limpar, FPS } = require('./video-util');
const BASE = process.env.BASE || 'http://localhost:8765/marketing/src/';
const OUT = path.join(__dirname, '..', 'tiktok');
const NOMES = { 1: '01-dia-12-e-37-reais', 2: '02-as-parcelas-invisiveis', 3: '03-tres-meses-depois' };
const only = process.argv[2];

(async () => {
  require('fs').mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch();
  for (const ep of Object.keys(NOMES)) {
    if (only && only !== ep) continue;
    const p = await (await b.newContext({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 })).newPage();
    const erros = []; p.on('pageerror', e => erros.push(e.message)); p.on('console', m => m.type() === 'error' && erros.push(m.text()));
    await p.goto(`${BASE}tiktok.html?ep=${ep}`);
    await p.waitForFunction(() => window.PRONTO || window.ERRO);
    await p.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map(i => i.decode().catch(() => {}))); });
    const { DURACAO, CAPA, AUDIO, ERRO } = await p.evaluate(() => ({ DURACAO, CAPA, AUDIO, ERRO: window.ERRO }));
    if (ERRO || erros.length) throw new Error(ERRO || erros.join('\n'));
    const q = await capturar(p, DURACAO, (pg, t) => pg.evaluate(t => render(t), t));
    capa(q, Math.min(q.n - 1, Math.round(CAPA * FPS)), path.join(OUT, NOMES[ep] + '-capa.jpg'));
    codificar(q, path.join(OUT, NOMES[ep] + '.mp4'), AUDIO ? path.join(__dirname, 'audio', AUDIO) : null, 0.25);
    limpar(q);
    console.log('tiktok/' + NOMES[ep] + '.mp4', DURACAO.toFixed(1) + 's', AUDIO ? 'com narração' : 'só legendas');
    await p.close();
  }
  await b.close();
})();
