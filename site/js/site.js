/* Dinheirado — site: origem da visita, preços e lista de espera */
(() => {
  'use strict';
  const C = window.DINHEIRADO_CONFIG || {}, $ = s => document.querySelector(s);

  /* Origem da visita (utm_* ou site de onde veio) — guardada durante a sessão para medir qual post/vídeo converte */
  const qs = new URLSearchParams(location.search);
  let origem = ['utm_source', 'utm_medium', 'utm_campaign'].map(k => qs.get(k)).filter(Boolean).join('/');
  if (!origem && document.referrer) { try { const h = new URL(document.referrer).hostname; if (h !== location.hostname) origem = h; } catch { /* ignora */ } }
  try { if (origem) sessionStorage.setItem('dh:origem', origem.slice(0, 80)); else origem = sessionStorage.getItem('dh:origem') || 'direto'; } catch { origem ||= 'direto'; }

  /* Preços configuráveis */
  const P = C.price || {};
  for (const [id, k] of [['precoMes', 'monthly'], ['precoAno', 'yearly'], ['precoFundador', 'founder']]) { const el = $('#' + id); if (el && P[k]) el.textContent = P[k]; }

  /* Lista de espera */
  const form = $('#lista'); if (!form) return;
  const W = C.waitlist || {};
  const gform = url => {
    try {
      const u = new URL(url);
      if (u.hostname !== 'docs.google.com' || !/^\/forms\/d\/e\/[\w-]+\/viewform$/.test(u.pathname)) return null;
      const map = {};
      for (const [k, v] of u.searchParams) if (/^entry\.\d+$/.test(k)) map[v.trim().toLowerCase()] = k;
      return map.email ? { action: u.origin + u.pathname.replace(/viewform$/, 'formResponse'), map } : null;
    } catch { return null; }
  };
  const G = W.googleFormPrefill ? gform(W.googleFormPrefill) : null;
  const endpoint = /^https:\/\//.test(W.endpoint || '') ? W.endpoint : '';
  const ready = !!(G || endpoint);
  const btn = $('#enviar'), msg = $('#msg');
  if (!ready) { $('#fechada').hidden = false; btn.disabled = true; if (/^(localhost|127\.)/.test(location.hostname)) console.warn('Lista de espera não configurada: edite site/js/config.js'); }

  const showOk = email => {
    form.hidden = true; const ok = $('#ok'); ok.hidden = false; $('#okEmail').textContent = email;
    const url = (C.siteUrl || location.origin + location.pathname.replace(/[^/]*$/, '')) + '?utm_source=indicacao';
    $('#compartilhar').href = 'https://wa.me/?text=' + encodeURIComponent('Conheci o Dinheirado, um app grátis que mostra quanto vai sobrar no mês que vem, com as parcelas de cada cartão: ' + url);
    ok.focus();
  };
  try { const saved = localStorage.getItem('dh:lista'); if (saved) showOk(saved); } catch { /* ignora */ }

  const fail = t => { msg.textContent = t; msg.className = 'msg erro'; };
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (!ready || btn.disabled) return;
    const fd = new FormData(form);
    const data = {
      nome: String(fd.get('nome') || '').trim().slice(0, 60),
      email: String(fd.get('email') || '').trim().toLowerCase().slice(0, 120),
      whatsapp: String(fd.get('whatsapp') || '').replace(/[^\d+]/g, '').slice(0, 16),
      preco: String(fd.get('preco') || ''),
      recurso: String(fd.get('recurso') || ''),
      origem,
    };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email)) { $('#email').focus(); return fail('Digite um e-mail válido, como nome@gmail.com.'); }
    if (data.whatsapp && data.whatsapp.replace(/\D/g, '').length < 10) { $('#whatsapp').focus(); return fail('WhatsApp incompleto: use DDD e número, ou deixe em branco.'); }
    if (!$('#aceite').checked) return fail('Marque a caixa de consentimento para entrar na lista.');
    if (fd.get('site')) return showOk(data.email); // armadilha para robôs
    btn.disabled = true; btn.textContent = 'Enviando…'; msg.textContent = ''; msg.className = 'msg';
    try {
      if (endpoint) {
        const r = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) });
        if (!r.ok) throw new Error('HTTP ' + r.status);
      } else {
        const body = new URLSearchParams();
        for (const [k, v] of Object.entries(data)) if (G.map[k] && v) body.append(G.map[k], v);
        await fetch(G.action, { method: 'POST', mode: 'no-cors', body }); // o Google não devolve CORS: um erro de rede é a única falha detectável
      }
      try { localStorage.setItem('dh:lista', data.email); } catch { /* ignora */ }
      showOk(data.email);
    } catch (err) {
      console.error(err);
      fail('Não foi possível enviar. Verifique sua internet e tente de novo.');
    } finally { btn.disabled = false; btn.textContent = 'Entrar na lista'; }
  });
})();

/* Cupom do mês: imprime quando aparece na tela */
(() => {
  const c = document.getElementById('cupom'); if (!c || !('IntersectionObserver' in window)) return;
  if (c.getBoundingClientRect().top < innerHeight * .85) return; // já visível: imprime agora
  c.classList.add('espera');
  const io = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) { c.classList.remove('espera'); io.disconnect(); } }, { threshold: .2 });
  io.observe(c);
})();
