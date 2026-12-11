/* Motor dos vídeos com roteiro sincronizado à narração (tiktok.html, explica.html).
   Cada cena (beat) começa na frase indicada em `at`; cada elemento animado entra na palavra de `data-at` (+ `data-d` s).
   Tudo é posicionado por render(t), quadro a quadro: o resultado não depende do relógio do navegador.
   JSON da narração: { audio, end, words: [[texto, início, fim], ...] } (tempos em s, como o ElevenLabs devolve). */
function iniciarMotor({ roteiro, json, off = 0.25, tail = 2.2, aoTrocarCena = () => {}, aoQuadro = () => {} }) {
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9$]/g, '');
  const clamp = x => Math.max(0, Math.min(1, x));
  const outCubic = x => 1 - Math.pow(1 - x, 3), outBack = x => 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2);
  const brl = n => Math.round(n).toLocaleString('pt-BR');
  let W, beats = [], els = [], chunks = [], ultimoChunk = -1, ultimoBeat = -1;

  function acha(frase, de) {
    const alvo = frase.split(/\s+/).map(norm);
    for (let i = de; i < W.length; i++) if (alvo.every((a, k) => W[i + k] && norm(W[i + k][0]) === a)) return i;
    throw new Error(`"${frase}" não encontrado na narração (${json})`);
  }

  function montar(tm) {
    W = tm.words;
    const box = document.getElementById('cenas');
    let cursor = 0;
    roteiro.beats.forEach((b, i) => {
      const iw = acha(b.at, cursor); cursor = iw;
      const el = document.createElement('section');
      el.className = 'beat ' + b.bg + (b.classe ? ' ' + b.classe : ''); el.innerHTML = b.html; box.appendChild(el);
      const ini = i === 0 ? -1 : W[iw][1] - 0.15;
      beats.push({ ...b, el, ini });
      el.querySelectorAll('.in,.pop,.esq,.carimbo,.cresce,[data-n]').forEach(x => {
        let t = x.dataset.at ? W[acha(x.dataset.at, iw)][1] - 0.05 : (i === 0 ? -1 : ini + 0.05);
        t += parseFloat(x.dataset.d || 0);
        x.dataset.a = ''; els.push({ x, t, back: x.matches('.pop,.carimbo'), n: x.dataset.n && +x.dataset.n });
      });
    });
    // legendas: blocos curtos, quebrando na pontuação e nas pausas
    let cur = [];
    W.forEach((w, i) => {
      cur.push(i);
      const txt = cur.map(k => W[k][0]).join(' '), prox = W[i + 1];
      if (!prox || /[.?!…:]$/.test(w[0]) || cur.length >= 5 || txt.length > 22 || (/,$/.test(w[0]) && cur.length >= 3) || prox[1] - w[2] > 0.5) { chunks.push(cur); cur = []; }
    });
    window.DURACAO = off + tm.end + tail;
    const [palavra, extra, depois] = roteiro.capa;
    window.CAPA = off + W[acha(palavra, depois ? acha(depois, 0) : 0)][2] + extra;
    window.AUDIO = tm.audio;
  }

  function render(t) {
    const tw = t - off;
    let bi = 0; beats.forEach((b, i) => { if (tw >= b.ini) bi = i; });
    beats.forEach((b, i) => {
      const vis = i === bi || (i === bi - 1 && tw < beats[bi].ini + 0.25);
      b.el.style.display = vis ? 'flex' : 'none';
      b.el.style.opacity = i === bi && bi > 0 ? clamp((tw - b.ini) / 0.25) : 1;
      b.el.style.zIndex = i === bi ? 2 : 1;
    });
    if (bi !== ultimoBeat) { ultimoBeat = bi; document.getElementById('tela').dataset.tema = beats[bi].bg; aoTrocarCena(beats[bi]); }
    for (const e of els) {
      const raw = clamp((tw - e.t) / (e.back ? 0.5 : 0.45));
      e.x.style.setProperty('--p', e.back ? outBack(raw) : outCubic(raw));
      if (e.x.classList.contains('risca')) e.x.style.setProperty('--q', outCubic(clamp((tw - e.t - 0.4) / 0.3)));
      if (e.n) e.x.textContent = (e.x.dataset.pre || '') + brl(e.n * outCubic(clamp((tw - e.t) / 0.9)));
    }
    aoQuadro(t, tw, W.find(w => tw >= w[1] && tw <= w[2]), beats[bi], beats[bi - 1]);
    let ci = -1; chunks.forEach((c, i) => { if (tw >= W[c[0]][1] - 0.08) ci = i; });
    if (ci >= 0 && tw > W[chunks[ci].at(-1)][2] + 0.9) ci = -1;
    const leg = document.getElementById('leg');
    if (ci !== ultimoChunk) { ultimoChunk = ci; leg.innerHTML = ci < 0 ? '' : chunks[ci].map(k => `<span>${W[k][0].replace(/\.\.\.$/, '…')}</span>`).join(' '); }
    if (ci >= 0) [...leg.children].forEach((s, j) => { const k = chunks[ci][j]; s.className = tw < W[k][1] - 0.02 ? 'futuro' : (tw <= W[k][2] + 0.05 ? 'agora' : ''); });
  }

  window.render = render;
  fetch(json).then(r => r.json()).then(tm => { montar(tm); render(0); window.PRONTO = true; })
    .catch(e => { document.body.textContent = e.message; window.ERRO = e.message; });
}
