/* Gera os vídeos com roteiro sincronizado à narração (MP4 1080x1920, 30 fps): a série "A Bia e o Dinheirado" (tiktok.html)
   e o vídeo explicativo (explica.html). As narrações e os tempos das palavras ficam em audio/.
   Uso (na raiz do repositório): python3 -m http.server 8765  e, em outro terminal,  node marketing/src/gerar-tiktok.js [1|2|3|explica]
   Sem o MP3 do episódio (audio: null no JSON), o vídeo sai só com legendas, no tempo estimado do roteiro. */
const { chromium } = require('playwright');
const path = require('path');
const { capturar, codificar, capa, limpar, FPS } = require('./video-util');
const BASE = process.env.BASE || 'http://localhost:8765/marketing/src/';
const VIDEOS = {
  1: ['tiktok.html?ep=1', 'tiktok/01-dia-12-e-37-reais'],
  2: ['tiktok.html?ep=2', 'tiktok/02-as-parcelas-invisiveis'],
  3: ['tiktok.html?ep=3', 'tiktok/03-tres-meses-depois'],
  4: ['tiktok.html?ep=4', 'tiktok/04-demitida'],
  explica: ['explica.html', 'videos/04-como-funciona']
};
const only = process.argv[2];

(async () => {
  const b = await chromium.launch();
  for (const [ep, [pagina, nome]] of Object.entries(VIDEOS)) {
    if (only && only !== ep) continue;
    const p = await (await b.newContext({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 })).newPage();
    const erros = []; p.on('pageerror', e => erros.push(e.message)); p.on('console', m => m.type() === 'error' && erros.push(m.text()));
    await p.goto(BASE + pagina);
    await p.waitForFunction(() => window.PRONTO || window.ERRO);
    await p.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map(i => i.decode().catch(() => {}))); });
    const { DURACAO, CAPA, AUDIO, ERRO } = await p.evaluate(() => ({ DURACAO, CAPA, AUDIO, ERRO: window.ERRO }));
    if (ERRO || erros.length) throw new Error(ERRO || erros.join('\n'));
    const q = await capturar(p, DURACAO, (pg, t) => pg.evaluate(t => render(t), t));
    capa(q, Math.min(q.n - 1, Math.round(CAPA * FPS)), path.join(__dirname, '..', nome + '-capa.jpg'));
    codificar(q, path.join(__dirname, '..', nome + '.mp4'), AUDIO ? path.join(__dirname, 'audio', AUDIO) : null, 0.25);
    limpar(q);
    console.log(nome + '.mp4', DURACAO.toFixed(1) + 's', AUDIO ? 'com narração' : 'só legendas');
    await p.close();
  }
  await b.close();
})();
