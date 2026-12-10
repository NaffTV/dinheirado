/* Dinheirado — organização financeira pessoal
   Dados 100% locais (localStorage). Valores armazenados em centavos (inteiros). */
'use strict';

/* ===================== Utilitários ===================== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const col = c => /^#[0-9a-f]{3,8}$/i.test(c || '') ? c : '#94a3b8';
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
const pad = n => String(n).padStart(2, '0');
const byId = (arr, id) => arr.find(x => x.id === id);

const BRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const money = (c, force) => (S.settings.hide && !force) ? 'R$ ••••' : BRL.format((c || 0) / 100);
const signed = (c, t) => (t === '+' ? '+ ' : t === '-' ? '− ' : '') + money(Math.abs(c));
function parseMoney(str) {
  str = String(str ?? '').trim().replace(/[R$\s]/g, '');
  if (!str) return 0;
  if (str.includes(',')) str = str.replace(/\./g, '').replace(',', '.');
  else if (/^\-?\d{1,3}(\.\d{3})+$/.test(str)) str = str.replace(/\./g, '');
  const n = Number(str);
  return Number.isFinite(n) ? Math.round(n * 100) : NaN;
}
const toInput = c => (c / 100).toFixed(2).replace('.', ',');

/* Datas: ISO 'AAAA-MM-DD', meses 'AAAA-MM' */
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => iso(new Date());
const mkey = s => String(s).slice(0, 7);
const thisMonth = () => mkey(today());
function addM(key, n) {
  let [y, m] = key.split('-').map(Number);
  m += n; y += Math.floor((m - 1) / 12); m = ((m - 1) % 12 + 12) % 12 + 1;
  return `${y}-${pad(m)}`;
}
function monthDiff(a, b) { const [ya, ma] = a.split('-').map(Number), [yb, mb] = b.split('-').map(Number); return (yb - ya) * 12 + (mb - ma); }
const daysIn = key => { const [y, m] = key.split('-').map(Number); return new Date(y, m, 0).getDate(); };
const dateIn = (key, day) => `${key}-${pad(clamp(day | 0, 1, daysIn(key)))}`;
function addDays(s, n) { const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return iso(d); }
const MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const mlabel = k => { const [y, m] = k.split('-').map(Number); return `${MONTHS[m - 1]} ${y}`; };
const mshort = k => { const [y, m] = k.split('-').map(Number); return `${MONTHS[m - 1].slice(0, 3)}/${String(y).slice(2)}`; };
const fdate = s => s ? `${s.slice(8, 10)}/${s.slice(5, 7)}` : '';
const fdateFull = s => s ? `${s.slice(8, 10)}/${s.slice(5, 7)}/${s.slice(0, 4)}` : '';
const WEEK = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const dayLabel = s => { const t = today(); if (s === t) return 'Hoje'; if (s === addDays(t, -1)) return 'Ontem'; if (s === addDays(t, 1)) return 'Amanhã'; return `${WEEK[new Date(s + 'T12:00:00').getDay()]}, ${fdateFull(s)}`; };

const txDue = t => t.payDate || t.date;
const hhmm = d => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
function normPhone(s) {
  const raw = String(s || '').trim(), d = raw.replace(/\D/g, '');
  if (!d) return '';
  if (raw.startsWith('+')) return /^\d{8,15}$/.test(d) ? d : '';
  if (d.length === 10 || d.length === 11) return '55' + d;
  if ((d.length === 12 || d.length === 13) && d.startsWith('55')) return d;
  return '';
}
const fmtPhone = p => { const m = /^55(\d{2})(\d{4,5})(\d{4})$/.exec(p || ''); return m ? `+55 (${m[1]}) ${m[2]}-${m[3]}` : p ? '+' + p : ''; };
const waLink = (phone, msg) => `https://wa.me/${phone || ''}?text=${encodeURIComponent(msg)}`;
const notifOK = () => 'Notification' in window && Notification.permission === 'granted';

/* ===================== Ícones ===================== */
const I = {
  home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1"/><circle cx="3.5" cy="12" r="1"/><circle cx="3.5" cy="18" r="1"/>',
  card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  piggy: '<path d="M19 9c1 .5 2 1.5 2 3h-2c-.4 1.6-1.4 2.8-3 3.5V19h-3v-2h-3v2H7v-3.2A6 6 0 0 1 9 5h5c2 0 3.5 1 5 4z"/><circle cx="15" cy="10" r=".6"/>',
  wallet: '<path d="M20 7H5a2 2 0 0 1 0-4h13v4"/><path d="M3 5v14a2 2 0 0 0 2 2h15V7"/><circle cx="16" cy="14" r="1"/>',
  pie: '<path d="M21 12A9 9 0 1 1 12 3v9z"/><path d="M15 3.5A9 9 0 0 1 20.5 9H15z"/>',
  chart: '<path d="M3 3v18h18"/><path d="M7 15v3M12 10v8M17 6v12"/>',
  repeat: '<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 1v3M12 20v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M1 12h3M20 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
  eye: '<path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff: '<path d="M17.9 17.9A10 10 0 0 1 12 19c-7 0-11-7-11-7a18 18 0 0 1 5.1-5.9M9.9 5.2A9 9 0 0 1 12 5c7 0 11 7 11 7a18 18 0 0 1-2.2 3.2M1 1l22 22"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/>',
  left: '<path d="M15 18l-6-6 6-6"/>', right: '<path d="M9 18l6-6-6-6"/>',
  more: '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>',
  x: '<path d="M18 6L6 18M6 6l12 12"/>',
  bag: '<path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18M16 10a4 4 0 0 1-8 0"/>',
  up: '<path d="M12 19V5M5 12l7-7 7 7"/>', down: '<path d="M12 5v14M19 12l-7 7-7-7"/>',
  swap: '<path d="M7 16V4L3 8M17 8v12l4-4"/>',
  cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
  wa: '<path d="M3 21l1.7-5A8.5 8.5 0 1 1 8 19.4z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1.2-1.3-1.8-.9-.8.8c-1-.4-2.1-1.5-2.5-2.5l.8-.8-.9-1.8z"/>',
};
const icon = (n, s = 20) => `<svg class="i" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n] || ''}</svg>`;

/* ===================== Estado / persistência ===================== */
const KEY = 'dinheirado:v1';
const DEFAULT_CATS = [
  ['alimentacao', 'Alimentação', '🍽️', '#f97316', 'expense'], ['mercado', 'Mercado', '🛒', '#eab308', 'expense'],
  ['moradia', 'Moradia', '🏠', '#8b5cf6', 'expense'], ['transporte', 'Transporte', '🚗', '#3b82f6', 'expense'],
  ['saude', 'Saúde', '💊', '#ef4444', 'expense'], ['educacao', 'Educação', '📚', '#06b6d4', 'expense'],
  ['lazer', 'Lazer', '🎉', '#ec4899', 'expense'], ['compras', 'Compras', '🛍️', '#a855f7', 'expense'],
  ['assinaturas', 'Assinaturas', '📺', '#6366f1', 'expense'], ['contas', 'Contas e serviços', '💡', '#14b8a6', 'expense'],
  ['pets', 'Pets', '🐾', '#84cc16', 'expense'], ['impostos', 'Impostos e taxas', '🧾', '#64748b', 'expense'],
  ['dividas', 'Dívidas e financiamentos', '🏦', '#f43f5e', 'expense'], ['informal_out', 'Empréstimos e informais', '🤝', '#d946ef', 'expense'], ['outros', 'Outros', '📦', '#94a3b8', 'expense'],
  ['salario', 'Salário', '💼', '#22c55e', 'income'], ['freela', 'Freelance / extras', '🧑‍💻', '#10b981', 'income'],
  ['rendimentos', 'Rendimentos', '📈', '#0ea5e9', 'income'], ['outras_receitas', 'Outras receitas', '💰', '#84cc16', 'income'], ['informal_in', 'Recebimentos informais', '🤝', '#d946ef', 'income'],
];
const PALETTE = ['#2ee59d', '#22c55e', '#14b8a6', '#06b6d4', '#3b82f6', '#6366f1', '#8b5cf6', '#a855f7', '#ec4899', '#f43f5e', '#ef4444', '#f97316', '#eab308', '#84cc16', '#64748b', '#0f172a'];
const ACC_TYPES = { corrente: 'Conta corrente', carteira: 'Carteira / dinheiro', poupanca: 'Poupança', investimento: 'Investimentos', outro: 'Outro' };
const SAVING_TYPES = ['poupanca', 'investimento'];

function blank() {
  return {
    v: 1, settings: { theme: matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark', hide: false, name: '', pin: null, phone: '', remindDays: 3, notify: false, lastNotified: '' },
    accounts: [], cards: [], categories: DEFAULT_CATS.map(([id, name, icon, color, kind]) => ({ id, name, icon, color, kind })),
    tx: [], purchases: [], recurring: [], pots: [], wishes: [], budgets: {}, informal: [], log: [],
  };
}
function normalize(d) {
  if (!d || typeof d !== 'object' || Array.isArray(d)) throw new Error('Formato inválido');
  const b = blank();
  for (const k of ['accounts', 'cards', 'categories', 'tx', 'purchases', 'recurring', 'pots', 'wishes', 'informal', 'log']) {
    if (d[k] === undefined) d[k] = b[k];
    if (!Array.isArray(d[k])) throw new Error(`Campo inválido: ${k}`);
    d[k] = d[k].filter(x => x && typeof x === 'object' && typeof x.id === 'string');
  }
  const int = v => Number.isFinite(+v) ? Math.round(+v) : 0;
  d.tx.forEach(t => { t.amount = Math.abs(int(t.amount)); t.date = /^\d{4}-\d{2}-\d{2}$/.test(t.date) ? t.date : today(); });
  d.purchases.forEach(p => { p.total = int(p.total); p.n = clamp(int(p.n) || 1, 1, 72); p.date = /^\d{4}-\d{2}-\d{2}$/.test(p.date) ? p.date : today(); if (!/^\d{4}-\d{2}$/.test(p.firstKey)) p.firstKey = mkey(p.date); });
  d.recurring.forEach(r => { r.amount = Math.abs(int(r.amount)); r.day = clamp(int(r.day) || 1, 1, 31); if (!/^\d{4}-\d{2}$/.test(r.start)) r.start = thisMonth(); if (r.end && !/^\d{4}-\d{2}$/.test(r.end)) r.end = null; if (!/^\d{4}-\d{2}$/.test(r.since)) r.since = r.start; if (!Array.isArray(r.skip)) r.skip = []; });
  d.cards.forEach(c => { c.limit = int(c.limit); c.closeDay = clamp(int(c.closeDay) || 1, 1, 31); c.dueDay = clamp(int(c.dueDay) || 10, 1, 31); });
  d.accounts.forEach(a => { a.initial = int(a.initial); if (!ACC_TYPES[a.type]) a.type = 'corrente'; });
  d.pots.forEach(p => { p.goal = int(p.goal); p.initial = int(p.initial); });
  d.wishes.forEach(w => { w.price = Math.abs(int(w.price)); w.n = clamp(int(w.n) || 1, 1, 72); });
  d.tx.forEach(t => { if (t.payDate && !/^\d{4}-\d{2}-\d{2}$/.test(t.payDate)) delete t.payDate; });
  d.informal.forEach(i => {
    i.amount = Math.abs(int(i.amount)); i.kind = i.kind === 'pagar' ? 'pagar' : 'receber';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(i.date)) i.date = today();
    if (i.dueDate && !/^\d{4}-\d{2}-\d{2}$/.test(i.dueDate)) i.dueDate = '';
    i.payments = (Array.isArray(i.payments) ? i.payments : []).filter(x => x && typeof x.id === 'string').map(x => ({ ...x, amount: Math.abs(int(x.amount)) }));
  });
  d.log = d.log.slice(0, 1500);
  if (!d.budgets || typeof d.budgets !== 'object' || Array.isArray(d.budgets)) d.budgets = {};
  if (!d.categories.length) d.categories = b.categories;
  d.settings = { ...b.settings, ...(d.settings && typeof d.settings === 'object' ? d.settings : {}) };
  d.settings.remindDays = clamp(int(d.settings.remindDays), 0, 30);
  d.settings.phone = d.settings.phone ? normPhone('+' + String(d.settings.phone).replace(/\D/g, '')) : '';
  for (const c of DEFAULT_CATS) if (c[0].startsWith('informal') && !d.categories.some(x => x.id === c[0])) d.categories.push({ id: c[0], name: c[1], icon: c[2], color: c[3], kind: c[4] });
  d.v = 1;
  return d;
}
function load() {
  try { const raw = localStorage.getItem(KEY); if (raw) return normalize(JSON.parse(raw)); }
  catch (e) { console.error('Falha ao carregar dados', e); }
  return blank();
}
let S = load();
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); }
  catch (e) { toast('Não foi possível salvar: armazenamento cheio ou bloqueado.', 'err'); }
}

const ui = { route: 'inicio', arg: null, month: thisMonth(), planMonth: addM(thisMonth(), 1), planTab: 'proximo', cardKey: {}, f: { q: '', type: '', src: '', cat: '' }, lastRoute: null, histTab: 'pagas', topPeriod: 'mes' };

/* ===================== Lookups ===================== */
const NOCAT = { name: 'Sem categoria', icon: '•', color: '#94a3b8' };
const cat = id => byId(S.categories, id) || NOCAT;
const acc = id => byId(S.accounts, id);
const card = id => byId(S.cards, id);
const pot = id => byId(S.pots, id);
const catOpts = kind => S.categories.filter(c => c.kind === kind).map(c => ({ v: c.id, l: `${c.icon} ${c.name}` }));
const accOpts = () => S.accounts.map(a => ({ v: a.id, l: a.name }));
const cardOpts = () => S.cards.map(c => ({ v: c.id, l: c.name }));

/* ===================== Motor financeiro ===================== */
function accBalance(a) {
  let b = a.initial || 0;
  for (const t of S.tx) {
    if (!t.paid) continue;
    if (t.accountId === a.id) b += (t.type === 'income' || t.type === 'withdraw') ? t.amount : -t.amount;
    if (t.type === 'transfer' && t.toAccountId === a.id) b += t.amount;
  }
  return b;
}
const availableBalance = () => S.accounts.filter(a => !SAVING_TYPES.includes(a.type)).reduce((s, a) => s + accBalance(a), 0);
const savingAccBalance = () => S.accounts.filter(a => SAVING_TYPES.includes(a.type)).reduce((s, a) => s + accBalance(a), 0);
function potBalance(p) {
  let b = p.initial || 0;
  for (const t of S.tx) if (t.potId === p.id && t.paid) b += t.type === 'save' ? t.amount : t.type === 'withdraw' ? -t.amount : 0;
  return b;
}
const potsTotal = () => S.pots.reduce((s, p) => s + potBalance(p), 0);
const savedTotal = () => potsTotal() + savingAccBalance();

/* Cartão de crédito — faturas identificadas pelo mês de vencimento */
function invoiceKeyFor(c, date) {
  const k = mkey(date);
  const close = +date.slice(8, 10) >= Math.min(c.closeDay, daysIn(k)) ? addM(k, 1) : k;
  return c.dueDay > c.closeDay ? close : addM(close, 1);
}
function invoiceDates(c, key) {
  const closeKey = c.dueDay > c.closeDay ? key : addM(key, -1);
  return { close: dateIn(closeKey, c.closeDay), due: dateIn(key, c.dueDay) };
}
const currentInvoiceKey = c => invoiceKeyFor(c, today());
function instAmount(p, i) { const n = Math.max(1, p.n | 0), base = Math.trunc(p.total / n); return base + (i === 0 ? p.total - base * n : 0); }
const recActive = (r, m) => m >= r.start && (!r.end || m <= r.end) && !(r.skip || []).includes(m);
const recIndex = (r, m) => r.end ? { i: monthDiff(r.start, m) + 1, n: monthDiff(r.start, r.end) + 1 } : { i: null, n: null };

function invoiceItems(c, key) {
  const items = [];
  const due = invoiceDates(c, key).due;
  for (const p of S.purchases) {
    if (p.cardId !== c.id) continue;
    const d = monthDiff(p.firstKey, key);
    if (d >= 0 && d < p.n) items.push({ kind: 'p', id: p.id, date: p.date, desc: p.desc, category: p.category, amount: instAmount(p, d), i: d + 1, n: p.n, settled: due < (p.created || p.date) });
  }
  for (const r of S.recurring) {
    if (r.cardId !== c.id) continue;
    for (const back of [0, 1, 2]) {
      const m = addM(key, -back);
      if (!recActive(r, m)) continue;
      const dt = dateIn(m, r.day);
      if (invoiceKeyFor(c, dt) !== key) continue;
      const { i, n } = recIndex(r, m);
      items.push({ kind: 'r', id: r.id, date: dt, desc: r.desc, category: r.category, amount: r.amount, i, n, settled: due < (r.created || dt) });
    }
  }
  return items.sort((a, b) => a.date.localeCompare(b.date));
}
const paymentsOf = (c, key) => S.tx.filter(t => t.type === 'invoice' && t.cardId === c.id && t.invoiceKey === key && t.paid);
const STATUS = { aberta: ['Aberta', 'info'], fechada: ['Fechada', 'warn'], paga: ['Paga', 'pos'], vencida: ['Vencida', 'neg'], vazia: ['Sem lançamentos', ''] };
function invoice(c, key) {
  const items = invoiceItems(c, key);
  const total = items.reduce((s, x) => s + x.amount, 0);
  const settled = items.reduce((s, x) => s + (x.settled ? x.amount : 0), 0);
  const paid = paymentsOf(c, key).reduce((s, t) => s + t.amount, 0) + settled;
  const { close, due } = invoiceDates(c, key);
  const remaining = Math.max(0, total - paid);
  const t = today();
  const status = total <= 0 && paid <= 0 ? 'vazia' : remaining <= 0 ? 'paga' : t < close ? 'aberta' : t <= due ? 'fechada' : 'vencida';
  return { key, items, total, paid, remaining, close, due, status };
}
/* Próxima fatura a pagar (fechada não paga, senão a aberta) */
function dueInvoice(c) {
  const k = currentInvoiceKey(c);
  for (let b = 3; b >= 1; b--) { const iv = invoice(c, addM(k, -b)); if (iv.remaining > 0) return iv; }
  return invoice(c, k);
}
/* Limite utilizado: parcelas futuras comprometem limite; assinaturas só após cobradas */
function cardUsed(c) {
  let u = 0; const t = today(), cm = thisMonth();
  for (const p of S.purchases) {
    if (p.cardId !== c.id) continue;
    for (let i = 0; i < p.n; i++) { const k = addM(p.firstKey, i); if (invoiceDates(c, k).due >= (p.created || p.date)) u += instAmount(p, i); }
  }
  for (const r of S.recurring) {
    if (r.cardId !== c.id) continue;
    for (let m = r.start, guard = 0; m <= cm && (!r.end || m <= r.end) && guard < 1200; m = addM(m, 1), guard++) {
      if ((r.skip || []).includes(m)) continue;
      const dt = dateIn(m, r.day);
      if (dt <= t && invoiceDates(c, invoiceKeyFor(c, dt)).due >= (r.created || dt)) u += r.amount;
    }
  }
  for (const x of S.tx) if (x.type === 'invoice' && x.cardId === c.id && x.paid) u -= x.amount;
  return Math.max(0, u);
}

/* Recorrentes em conta (fixas, parcelamentos de boleto/financiamento, receitas fixas) */
function occurrences(m) {
  return S.recurring.filter(r => !r.cardId && recActive(r, m)).map(r => {
    const tx = S.tx.find(x => x.recurringId === r.id && x.occ === m);
    const { i, n } = recIndex(r, m);
    return { r, m, date: dateIn(m, r.day), done: !!tx || m < r.since, tx, i, n };
  });
}

function monthData(m) {
  let inc = 0, incPend = 0, exp = 0, expPend = 0, cardExp = 0;
  for (const t of S.tx) {
    if (mkey(t.date) !== m) continue;
    if (t.type === 'income') t.paid ? inc += t.amount : incPend += t.amount;
    else if (t.type === 'expense') t.paid ? exp += t.amount : expPend += t.amount;
  }
  for (const o of occurrences(m)) if (!o.done) o.r.type === 'income' ? incPend += o.r.amount : expPend += o.r.amount;
  for (const c of S.cards) cardExp += invoice(c, m).total;
  return { inc, incPend, exp, expPend, cardExp, totalInc: inc + incPend, totalExp: exp + expPend + cardExp };
}
function spendByCat(m) {
  const map = {}; const add = (k, v) => { map[k] = (map[k] || 0) + v; };
  for (const t of S.tx) if (t.type === 'expense' && mkey(t.date) === m) add(t.category, t.amount);
  for (const o of occurrences(m)) if (!o.done && o.r.type === 'expense') add(o.r.category, o.r.amount);
  for (const c of S.cards) for (const it of invoiceItems(c, m)) add(it.category, it.amount);
  return map;
}
/* Projeção de saldo disponível mês a mês */
function projection(months = 12) {
  const cm = thisMonth(); let bal = availableBalance(); const out = [];
  let odIn = 0, odOut = 0;
  for (const t of S.tx) if (!t.paid && mkey(txDue(t)) < cm) { if (t.type === 'income') odIn += t.amount; else if (t.type === 'expense') odOut += t.amount; }
  for (let k = 1; k <= 12; k++) {
    const m = addM(cm, -k);
    for (const o of occurrences(m)) if (!o.done) o.r.type === 'income' ? odIn += o.r.amount : odOut += o.r.amount;
    for (const c of S.cards) odOut += invoice(c, m).remaining;
  }
  for (let k = 0; k < months; k++) {
    const m = addM(cm, k); let inn = k ? 0 : odIn, outt = k ? 0 : odOut, inv = 0;
    for (const t of S.tx) if (!t.paid && mkey(txDue(t)) === m) { if (t.type === 'income') inn += t.amount; else if (t.type === 'expense') outt += t.amount; }
    for (const o of occurrences(m)) if (!o.done) o.r.type === 'income' ? inn += o.r.amount : outt += o.r.amount;
    for (const c of S.cards) inv += invoice(c, m).remaining;
    for (const i of S.informal) { const left = infLeft(i); if (left <= 0 || !i.dueDate) continue; const k2 = mkey(i.dueDate); if (k2 === m || (k === 0 && k2 < cm)) { if (i.kind === 'pagar') outt += left; else inn += left; } }
    bal += inn - outt - inv;
    out.push({ m, inn, out: outt, inv, bal });
  }
  return out;
}
const infPaid = i => (i.payments || []).reduce((s, x) => s + x.amount, 0);
const infLeft = i => Math.max(0, i.amount - infPaid(i));
function upcoming(days = 30) {
  const lim = addDays(today(), days), list = [], cm = thisMonth();
  for (const x of S.tx) if (!x.paid && txDue(x) <= lim && (x.type === 'income' || x.type === 'expense')) list.push({ date: txDue(x), desc: x.desc, amount: x.amount, type: x.type, act: `data-action="payTx" data-id="${x.id}"` });
  for (let k = -3; k <= 2; k++) {
    const m = addM(cm, k);
    for (const o of occurrences(m)) if (!o.done && o.date <= lim) list.push({ date: o.date, desc: o.r.desc + (o.n ? ` (${o.i}/${o.n})` : ''), amount: o.r.amount, type: o.r.type, act: `data-action="payOcc" data-id="${o.r.id}" data-m="${m}"` });
    for (const c of S.cards) { const iv = invoice(c, m); if (iv.remaining > 0 && iv.due <= lim) list.push({ date: iv.due, desc: `Fatura ${c.name}`, amount: iv.remaining, type: 'invoice', act: `data-action="payInvoice" data-id="${c.id}" data-m="${m}"` }); }
  }
  for (const i of S.informal) { const left = infLeft(i); if (left > 0 && i.dueDate && i.dueDate <= lim) list.push({ date: i.dueDate, desc: `${i.kind === 'pagar' ? 'Pagar' : 'Receber de'} ${i.person}: ${i.desc}`, amount: left, type: i.kind === 'pagar' ? 'expense' : 'income', act: `data-action="payInformal" data-id="${i.id}"` }); }
  return list.sort((a, b) => a.date.localeCompare(b.date));
}
const dueSoon = () => upcoming(S.settings.remindDays).filter(u => u.type !== 'income');
function topExpenses(period, base = ui.month) {
  const from = period === 'ano' ? `${base.slice(0, 4)}-01` : period === '3m' ? addM(base, -2) : base;
  const inR = d => { const k = mkey(d); return k >= from && k <= base; };
  const out = [];
  for (const t of S.tx) if (t.type === 'expense' && inR(t.date)) out.push({ desc: t.desc, amount: t.amount, date: t.date, category: t.category, where: acc(t.accountId)?.name || '', act: `data-action="editTx" data-id="${t.id}"` });
  for (const p of S.purchases) if (p.total > 0 && inR(p.date)) out.push({ desc: p.desc + (p.n > 1 ? ` (${p.n}x)` : ''), amount: p.total, date: p.date, category: p.category, where: '💳 ' + (card(p.cardId)?.name || ''), act: `data-action="editPurchase" data-id="${p.id}"` });
  return out.sort((a, b) => b.amount - a.amount);
}
function paidItems(m, rec) {
  const out = [];
  for (const t of S.tx) {
    if (!t.paid || t.payId) continue;
    const pd = txDue(t); if (mkey(pd) !== m) continue;
    if (rec ? t.type !== 'income' : !['expense', 'invoice'].includes(t.type)) continue;
    const c = t.type === 'invoice' ? { icon: '💳', color: card(t.cardId)?.color || '#64748b' } : cat(t.category);
    out.push({ desc: t.desc, amount: t.amount, pd, ic: esc(c.icon), color: c.color, sub: `${t.type === 'invoice' ? 'fatura' : 'lançado em'} ${t.type === 'invoice' ? mshort(t.invoiceKey || mkey(t.date)) : fdateFull(t.date)} · ${rec ? 'recebido' : 'pago'} em <b>${fdateFull(pd)}</b> · ${esc(acc(t.accountId)?.name || '')}`, act: `data-action="editTx" data-id="${t.id}"`, undo: `data-action="unpayTx" data-id="${t.id}"` });
  }
  for (const i of S.informal) if ((i.kind === 'receber') === rec) for (const x of i.payments || []) if (mkey(x.date) === m)
    out.push({ desc: `${rec ? 'Recebido de' : 'Pago a'} ${i.person}: ${i.desc}`, amount: x.amount, pd: x.date, ic: '🤝', color: '#d946ef', sub: `informal · ${rec ? 'recebido' : 'pago'} em <b>${fdateFull(x.date)}</b>${x.accountId ? ' · ' + esc(acc(x.accountId)?.name || '') : ''}`, act: 'data-action="nav" data-to="informais"', undo: `data-action="unpayInf" data-id="${i.id}" data-pid="${x.id}"` });
  return out.sort((a, b) => b.pd.localeCompare(a.pd));
}
function logAct(kind, text, amount) {
  S.log.unshift({ id: uid(), at: new Date().toISOString(), kind, text: String(text).slice(0, 160), amount: Number.isFinite(amount) && amount ? amount : null });
  if (S.log.length > 1500) S.log.length = 1500;
}

/* ===================== Componentes ===================== */
const kpi = (lbl, val, sub = '', cls = '') => `<div class="card kpi ${cls}"><div class="lbl">${lbl}</div><div class="val">${val}</div>${sub ? `<div class="sub">${sub}</div>` : ''}</div>`;
const progress = (pct, color, extra = '') => `<div class="bar ${extra}"><i style="width:${clamp(pct || 0, 0, 100).toFixed(1)}%;${color ? `--c:${col(color)}` : ''}"></i></div>`;
const monthNav = (key, act = 'month') => `<div class="mnav"><button class="icon-btn" data-action="${act}" data-d="-1" aria-label="Mês anterior">${icon('left', 18)}</button><strong>${mlabel(key)}</strong><button class="icon-btn" data-action="${act}" data-d="1" aria-label="Próximo mês">${icon('right', 18)}</button></div>`;
const empty = (em, title, text, btn = '') => `<div class="empty"><div class="em">${em}</div><strong>${title}</strong><p>${text}</p>${btn}</div>`;
const secHead = (t, right = '') => `<div class="sec-head"><h2>${t}</h2>${right}</div>`;
const pill = (txt, tone = '') => `<span class="pill ${tone}">${txt}</span>`;
const row = ({ ic, color, title, sub, amt, tone = '', act = '', extra = '' }) =>
  `<div class="row" ${act}${act ? ' role="button" tabindex="0"' : ''}><div class="ic" style="--c:${col(color)}">${ic}</div><div class="grow"><div class="t">${title}</div><div class="s">${sub}</div></div>${extra}<div class="amt ${tone}">${amt}</div></div>`;

function donut(items) {
  const total = items.reduce((s, x) => s + x.value, 0);
  if (total <= 0) return `<div class="empty sm">Sem gastos no período.</div>`;
  const r = 70, C = 2 * Math.PI * r; let off = 0;
  const segs = items.map(x => {
    const len = x.value / total * C;
    const s = `<circle r="${r}" cx="90" cy="90" fill="none" stroke="${col(x.color)}" stroke-width="24" stroke-dasharray="${Math.max(0.01, len - (items.length > 1 ? 1.5 : 0)).toFixed(2)} ${C.toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}"><title>${esc(x.label)}: ${money(x.value)}</title></circle>`;
    off += len; return s;
  }).join('');
  const legend = items.map(x => `<div><i style="--c:${col(x.color)}"></i><span>${esc(x.label)}</span><b>${money(x.value)}</b><span class="muted">${(x.value / total * 100).toFixed(0)}%</span></div>`).join('');
  return `<div class="donut-wrap"><svg viewBox="0 0 180 180" class="donut" role="img" aria-label="Distribuição por categoria"><g transform="rotate(-90 90 90)">${segs}</g><text x="90" y="85" text-anchor="middle" class="dl">Total</text><text x="90" y="106" text-anchor="middle" class="dv">${money(total)}</text></svg><div class="legend">${legend}</div></div>`;
}
/* Barras agrupadas. rows: [{label, values:[...]}], keys: [{name,color}] ; color 'sign' = verde/vermelho conforme sinal */
function bars(rows, keys) {
  const W = 640, H = 230, pt = 14, pb = 26, pl = 6;
  const max = Math.max(1, ...rows.flatMap(r => r.values.map(v => Math.abs(v))));
  const hasNeg = rows.some(r => r.values.some(v => v < 0));
  const plotH = H - pt - pb;
  const zero = hasNeg ? pt + plotH / 2 : pt + plotH;
  const scale = (hasNeg ? plotH / 2 : plotH) / max;
  const gw = (W - pl * 2) / rows.length, bw = Math.min(28, (gw - 14) / keys.length);
  let svg = `<line x1="0" x2="${W}" y1="${zero}" y2="${zero}" stroke="var(--line)"/>`;
  rows.forEach((r, i) => {
    const x0 = pl + i * gw + (gw - bw * keys.length) / 2;
    r.values.forEach((v, j) => {
      const h = Math.max(v ? 2 : 0, Math.abs(v) * scale), y = v >= 0 ? zero - h : zero;
      const fill = keys[j].color === 'sign' ? (v >= 0 ? 'var(--pos)' : 'var(--neg)') : keys[j].color;
      svg += `<rect x="${(x0 + j * bw + 1).toFixed(1)}" y="${y.toFixed(1)}" width="${(bw - 2).toFixed(1)}" height="${h.toFixed(1)}" rx="4" style="fill:${fill}"><title>${esc(r.label)} — ${esc(keys[j].name)}: ${money(v)}</title></rect>`;
    });
    svg += `<text x="${(pl + i * gw + gw / 2).toFixed(1)}" y="${H - 8}" text-anchor="middle">${esc(r.label)}</text>`;
  });
  const legend = keys.length > 1 ? `<div class="keys">${keys.map(k => `<span><i style="--c:${k.color}"></i>${esc(k.name)}</span>`).join('')}</div>` : '';
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Gráfico de barras">${svg}</svg>${legend}`;
}

/* ===================== Modal / formulários ===================== */
function openModal(html, { wide } = {}) {
  const root = $('#modal-root');
  root.innerHTML = `<div class="modal-back"><div class="modal${wide ? ' wide' : ''}" role="dialog" aria-modal="true">${html}</div></div>`;
  const back = root.firstElementChild;
  back.addEventListener('mousedown', e => { if (e.target === back) closeModal(); });
  document.body.classList.add('noscroll');
  if (!matchMedia('(pointer:coarse)').matches) setTimeout(() => { const f = $('input:not([type=radio]):not([type=checkbox]),select,textarea', back); f && f.focus(); }, 60);
  return back.firstElementChild;
}
function closeModal() {
  const back = $('#modal-root .modal-back');
  document.body.classList.remove('noscroll');
  if (!back) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { back.remove(); return; }
  back.classList.add('closing');
  setTimeout(() => back.remove(), 210);
}

function fieldHTML(f) {
  if (f.type === 'html') return f.html;
  const id = 'f_' + f.name, v = f.value ?? '';
  const sif = f.showIf ? ` data-show-if="${esc(f.showIf)}"` : '';
  const req = f.required ? ' required' : '';
  let input;
  switch (f.type) {
    case 'select': input = `<select id="${id}" name="${f.name}">${f.options.map(o => `<option value="${esc(o.v)}"${String(o.v) === String(v) ? ' selected' : ''}>${esc(o.l)}</option>`).join('')}</select>`; break;
    case 'textarea': input = `<textarea id="${id}" name="${f.name}" rows="2" maxlength="500">${esc(v)}</textarea>`; break;
    case 'checkbox': return `<label class="check"${sif}><input type="checkbox" name="${f.name}"${v ? ' checked' : ''}><span>${esc(f.label)}</span></label>`;
    case 'money': input = `<div class="money-in"><span>R$</span><input id="${id}" name="${f.name}" inputmode="decimal" autocomplete="off" placeholder="0,00" value="${v === '' ? '' : toInput(v)}"${req}></div>`; break;
    case 'seg': input = `<div class="seg" role="radiogroup">${f.options.map(o => `<label><input type="radio" name="${f.name}" value="${esc(o.v)}"${String(o.v) === String(v) ? ' checked' : ''}><span>${esc(o.l)}</span></label>`).join('')}</div>`; break;
    case 'color': input = `<div class="swatches">${PALETTE.map(c => `<label><input type="radio" name="${f.name}" value="${c}"${c === v ? ' checked' : ''} aria-label="${c}"><span style="--c:${c}"></span></label>`).join('')}</div>`; break;
    default: input = `<input id="${id}" name="${f.name}" type="${f.type || 'text'}" value="${esc(v)}"${req}${f.min != null ? ` min="${f.min}"` : ''}${f.max != null ? ` max="${f.max}"` : ''}${(!f.type || f.type === 'text') ? ` maxlength="${f.maxlength || 80}"` : ''}${f.placeholder ? ` placeholder="${esc(f.placeholder)}"` : ''}${f.type === 'number' ? ' inputmode="numeric"' : ''} autocomplete="off">`;
  }
  return `<div class="field${f.half ? ' half' : ''}"${sif}><label for="${id}">${esc(f.label)}</label>${input}${f.hint ? `<small>${esc(f.hint)}</small>` : ''}</div>`;
}
function applyShowIf(form) {
  const fd = new FormData(form);
  for (const el of $$('[data-show-if]', form)) {
    const ok = el.dataset.showIf.split('||').some(group => group.split('&').every(cond => {
      const m = cond.match(/^(\w+)(!?=)(.*)$/); if (!m) return true;
      const val = fd.get(m[1]) ?? '', opts = m[3].split('|');
      return m[2] === '=' ? opts.includes(val) : !opts.includes(val);
    }));
    el.hidden = !ok;
  }
}
const isVisible = (form, name) => { const el = form.elements[name]; const node = el && (el.length && !el.tagName ? el[0] : el); return !!node && !node.closest('[hidden]'); };
function collect(form, fields) {
  const fd = new FormData(form), o = {};
  for (const f of fields) {
    if (!f.name || f.type === 'html') continue;
    if (f.type === 'checkbox') o[f.name] = fd.has(f.name);
    else if (f.type === 'money') o[f.name] = parseMoney(fd.get(f.name));
    else if (f.type === 'number') o[f.name] = fd.get(f.name) === '' ? NaN : Number(fd.get(f.name));
    else o[f.name] = String(fd.get(f.name) ?? '').trim();
  }
  return o;
}
function openForm({ title, fields, submit = 'Salvar', cancel = 'Cancelar', onSubmit, onDelete, deleteLabel = 'Excluir', intro = '', onInput, extraBtns = '', wide, log }) {
  const m = openModal(`<form class="form" novalidate><div class="mhead"><h2>${esc(title)}</h2><button type="button" class="icon-btn" data-action="closeModal" aria-label="Fechar">${icon('x', 18)}</button></div>${intro}${fields.map(fieldHTML).join('')}<div class="err" hidden></div><div class="mfoot">${onDelete ? `<button type="button" class="btn ghost danger" data-del>${icon('trash', 16)} ${esc(deleteLabel)}</button>` : ''}${extraBtns}<span class="grow"></span><button type="button" class="btn ghost" data-action="closeModal">${esc(cancel)}</button><button class="btn primary" type="submit">${esc(submit)}</button></div></form>`, { wide });
  const form = $('form', m), err = $('.err', form);
  const fail = msg => { err.textContent = msg; err.hidden = false; err.classList.remove('shake'); void err.offsetWidth; err.classList.add('shake'); return false; };
  const sync = () => { applyShowIf(form); onInput && onInput(collect(form, fields), form); };
  const label = v => v.desc || v.name || v.person || '';
  const amountOf = v => [v.amount, v.total, v.price].find(x => Number.isFinite(x) && x > 0);
  form.addEventListener('input', sync); form.addEventListener('change', sync); sync();
  form.addEventListener('submit', e => {
    e.preventDefault(); err.hidden = true;
    const v = collect(form, fields);
    for (const f of fields) {
      if (!f.name || !isVisible(form, f.name)) continue;
      const x = v[f.name];
      if (f.type === 'money' && Number.isNaN(x)) return fail(`Valor inválido em “${f.label}”. Use o formato 1.234,56`);
      if (f.required && (x === '' || (f.type === 'money' && !(x > 0)))) return fail(`Preencha “${f.label}”.`);
      if (f.type === 'number' && (Number.isNaN(x) || (f.min != null && x < f.min) || (f.max != null && x > f.max))) return fail(`“${f.label}” deve estar entre ${f.min} e ${f.max}.`);
    }
    const r = onSubmit(v, form);
    if (typeof r === 'string') return fail(r);
    const L = log ? log(v) : ['form', title + (label(v) ? ` — ${label(v)}` : ''), amountOf(v)];
    if (L) logAct(...L);
    save(); closeModal(); render();
    toast(typeof r === 'object' && r?.msg ? r.msg : 'Salvo ✓');
  });
  if (onDelete) $('[data-del]', m).addEventListener('click', () => confirmBox('Excluir definitivamente? Esta ação não pode ser desfeita.', () => {
    const v = collect(form, fields), r = onDelete();
    if (typeof r === 'string') return toast(r, 'err');
    logAct('del', `Excluído: ${title.replace(/^Editar /, '')}${label(v) ? ` — ${label(v)}` : ''}`, amountOf(v));
    save(); render(); toast('Excluído');
  }));
  return form;
}
function confirmBox(msg, onYes, yes = 'Excluir', danger = true) {
  const m = openModal(`<div class="mhead"><h2>Confirmar</h2></div><p>${esc(msg)}</p><div class="mfoot"><span class="grow"></span><button class="btn ghost" data-action="closeModal">Cancelar</button><button class="btn ${danger ? 'danger' : 'primary'}" data-yes>${esc(yes)}</button></div>`);
  $('[data-yes]', m).addEventListener('click', () => { closeModal(); onYes(); });
}
function toast(msg, kind = '') {
  const el = document.createElement('div'); el.className = 'toast ' + kind; el.textContent = msg;
  $('#toast-root').appendChild(el);
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 260); }, kind === 'err' ? 4200 : 2400);
}
function needAccount() {
  confirmBox('Você ainda não tem nenhuma conta. Crie uma conta (ex.: conta corrente ou carteira) para registrar movimentações.', () => accountForm(), 'Criar conta', false);
}

/* ===================== Formulários de domínio ===================== */
function txForm(t, type = 'expense', preset = {}) {
  if (t && ['invoice', 'save', 'withdraw'].includes(t.type)) return moveEditForm(t);
  if (!S.accounts.length) return needAccount();
  const isNew = !t, scheduling = isNew && preset.paid === false;
  t = t || { type, date: today(), payDate: today(), paid: true, accountId: S.accounts[0].id, ...preset };
  const linked = t.recurringId && byId(S.recurring, t.recurringId);
  const io = t.type === 'income' || t.type === 'expense';
  openForm({
    title: scheduling ? 'Agendar conta a pagar' : isNew ? 'Novo lançamento' : 'Editar lançamento',
    fields: [
      { name: 'type', type: 'seg', label: 'Tipo', value: t.type, options: [{ v: 'expense', l: 'Despesa' }, { v: 'income', l: 'Receita' }, { v: 'transfer', l: 'Transferência' }] },
      { name: 'desc', label: 'Descrição', value: t.desc || '', required: true, placeholder: 'Ex.: Mercado, salário, aluguel…' },
      { name: 'amount', type: 'money', label: 'Valor', value: t.amount ?? '', required: true, half: true },
      { name: 'accountId', type: 'select', label: 'Conta', options: accOpts(), value: t.accountId, half: true },
      { name: 'date', type: 'date', label: 'Data da compra / lançamento', value: t.date, required: true, half: true },
      { name: 'payDate', type: 'date', label: 'Data de pagamento / vencimento', value: t.payDate || t.date, half: true, showIf: 'type=expense|income' },
      { name: 'toAccountId', type: 'select', label: 'Para a conta', options: accOpts(), value: t.toAccountId || S.accounts[1]?.id || '', half: true, showIf: 'type=transfer' },
      { name: 'catE', type: 'select', label: 'Categoria', options: catOpts('expense'), value: t.category, showIf: 'type=expense' },
      { name: 'catI', type: 'select', label: 'Categoria', options: catOpts('income'), value: t.category, showIf: 'type=income' },
      { name: 'paid', type: 'checkbox', label: 'Já foi pago / recebido (desmarque para agendar)', value: t.paid },
      ...(isNew ? [
        { name: 'repeat', type: 'select', label: 'Repetição', value: 'none', half: true, showIf: 'type=expense|income', options: [{ v: 'none', l: 'Não repete' }, { v: 'fixed', l: 'Fixa todo mês' }, { v: 'inst', l: 'Parcelada (boleto/carnê/financiamento)' }] },
        { name: 'count', type: 'number', label: 'Nº de parcelas', value: 2, min: 2, max: 420, half: true, showIf: 'repeat=inst&type=expense|income' },
      ] : []),
      { name: 'notes', type: 'textarea', label: 'Observações (opcional)', value: t.notes || '' },
    ],
    intro: (linked ? `<div class="preview">Lançamento gerado pela recorrência <b>${esc(linked.desc)}</b> (${mshort(t.occ)}).</div>` : '') + (scheduling ? '<div class="preview">A conta fica <b>pendente</b> até você confirmar o pagamento, e aparece nos vencimentos e nos lembretes.</div>' : ''),
    extraBtns: !isNew && io ? (t.paid ? `<button type="button" class="btn ghost" data-action="unpayTx" data-id="${t.id}">↩ Desfazer pagamento</button>` : `<button type="button" class="btn ghost" data-action="payTx" data-id="${t.id}">✓ Confirmar pagamento</button>`) : '',
    onSubmit(v) {
      if (v.type === 'transfer' && v.accountId === v.toAccountId) return 'Escolha contas diferentes para a transferência.';
      const payDate = v.type === 'transfer' ? v.date : (v.payDate || v.date);
      const base = { type: v.type, desc: v.desc, amount: v.amount, date: v.date, payDate, accountId: v.accountId, paid: v.paid, notes: v.notes };
      if (v.type === 'transfer') base.toAccountId = v.toAccountId; else base.category = v.type === 'expense' ? v.catE : v.catI;
      if (!isNew) { delete t.toAccountId; delete t.category; Object.assign(t, base); return; }
      if (v.type !== 'transfer' && v.repeat !== 'none') {
        const n = v.repeat === 'inst' ? clamp(v.count | 0, 2, 420) : 0, start = mkey(v.date);
        const r = { id: uid(), type: v.type, desc: v.desc, amount: v.amount, category: base.category, accountId: v.accountId, cardId: null, day: +payDate.slice(8), start, end: n ? addM(start, n - 1) : null, since: start, created: today(), skip: [] };
        S.recurring.push(r);
        if (v.paid) S.tx.push({ ...base, id: uid(), date: dateIn(start, r.day), recurringId: r.id, occ: start });
        return { msg: n ? `Parcelamento em ${n}x criado ✓` : 'Lançamento fixo criado ✓' };
      }
      S.tx.push({ ...base, id: uid() });
      if (!v.paid) return { msg: 'Conta agendada ⏰' };
    },
    onDelete: isNew ? null : () => { S.tx = S.tx.filter(x => x !== t); },
  });
}
function confirmPayForm(t) {
  const inc = t.type === 'income';
  openForm({
    title: inc ? 'Confirmar recebimento' : 'Confirmar pagamento',
    intro: `<div class="preview"><b>${esc(t.desc)}</b> · ${money(t.amount, 1)}<br>Lançado em ${fdateFull(t.date)} · vencimento ${fdateFull(txDue(t))}</div>`,
    fields: [
      { name: 'payDate', type: 'date', label: inc ? 'Data do recebimento' : 'Data do pagamento', value: today(), required: true, half: true },
      { name: 'accountId', type: 'select', label: 'Conta', options: accOpts(), value: t.accountId, half: true },
    ],
    submit: inc ? 'Confirmar recebimento' : 'Confirmar pagamento', cancel: 'Não confirmar',
    log: () => ['pay', `${inc ? 'Recebido' : 'Pago'}: ${t.desc}`, t.amount],
    onSubmit(v) { t.paid = true; t.payDate = v.payDate; t.accountId = v.accountId; return { msg: inc ? 'Recebimento confirmado ✓' : 'Pagamento confirmado ✓' }; },
  });
}
function moveEditForm(t) {
  const labels = { invoice: 'Pagamento de fatura', save: 'Depósito no cofrinho', withdraw: 'Retirada do cofrinho' };
  openForm({
    title: labels[t.type],
    fields: [
      { name: 'amount', type: 'money', label: 'Valor', value: t.amount, required: true, half: true },
      { name: 'date', type: 'date', label: 'Data', value: t.date, required: true, half: true },
      { name: 'accountId', type: 'select', label: 'Conta', value: t.accountId || '', options: [...(t.type === 'invoice' ? [] : [{ v: '', l: 'Fora das contas (rendimento/ajuste)' }]), ...accOpts()] },
      { name: 'desc', label: 'Descrição', value: t.desc || '' },
    ],
    onSubmit(v) { Object.assign(t, { amount: v.amount, date: v.date, accountId: v.accountId || null, desc: v.desc || t.desc }); },
    onDelete: () => { S.tx = S.tx.filter(x => x !== t); },
  });
}

function purchaseForm(p, cardId) {
  if (!S.cards.length) return confirmBox('Cadastre um cartão de crédito primeiro.', () => cardForm(), 'Cadastrar cartão', false);
  const isNew = !p;
  p = p || { cardId: cardId || S.cards[0].id, date: today(), n: 1, category: 'compras' };
  const refund = p.total < 0;
  openForm({
    title: isNew ? 'Compra no cartão' : 'Editar compra no cartão',
    fields: [
      { name: 'cardId', type: 'select', label: 'Cartão', options: cardOpts(), value: p.cardId },
      { name: 'desc', label: 'Descrição', value: p.desc || '', required: true, placeholder: 'Ex.: Notebook, mercado, passagem…' },
      { name: 'total', type: 'money', label: 'Valor total', value: p.total != null ? Math.abs(p.total) : '', required: true, half: true },
      { name: 'n', type: 'number', label: 'Parcelas', value: p.n, min: 1, max: 72, half: true },
      { name: 'date', type: 'date', label: 'Data da compra', value: p.date, required: true, half: true },
      { name: 'category', type: 'select', label: 'Categoria', options: catOpts('expense'), value: p.category, half: true },
      { name: 'firstKey', type: 'month', label: '1ª parcela na fatura de (opcional)', value: isNew ? '' : p.firstKey, hint: 'Em branco = calculado pelo dia de fechamento do cartão.' },
      { name: 'refund', type: 'checkbox', label: 'É um estorno / crédito na fatura', value: refund },
      { type: 'html', html: '<div class="preview" id="pv"></div>' },
      { name: 'notes', type: 'textarea', label: 'Observações (opcional)', value: p.notes || '' },
    ],
    onInput(v, form) {
      const c = card(v.cardId), pv = $('#pv', form); if (!c || !pv) return;
      const n = v.refund ? 1 : clamp(v.n | 0 || 1, 1, 72);
      const fk = v.firstKey || (v.date ? invoiceKeyFor(c, v.date) : thisMonth());
      const tot = Number.isNaN(v.total) ? 0 : v.total;
      pv.innerHTML = tot > 0 ? `<b>${n}x de ${money(Math.round(tot / n), 1)}</b> · 1ª parcela na fatura de <b>${mlabel(fk)}</b> (vence ${fdate(invoiceDates(c, fk).due)})${n > 1 ? ` · última em <b>${mshort(addM(fk, n - 1))}</b>` : ''}` : '';
    },
    onSubmit(v) {
      const c = card(v.cardId); const n = v.refund ? 1 : clamp(v.n | 0 || 1, 1, 72);
      const data = { cardId: c.id, desc: v.desc, total: v.refund ? -v.total : v.total, n, date: v.date, category: v.category, firstKey: v.firstKey || invoiceKeyFor(c, v.date), notes: v.notes };
      if (isNew) S.purchases.push({ id: uid(), created: today(), ...data }); else Object.assign(p, data);
      return { msg: n > 1 ? `Compra em ${n}x registrada ✓` : 'Compra registrada ✓' };
    },
    onDelete: isNew ? null : () => { S.purchases = S.purchases.filter(x => x !== p); },
  });
}

function cardForm(c) {
  const isNew = !c;
  c = c || { color: PALETTE[6], closeDay: 3, dueDay: 10 };
  openForm({
    title: isNew ? 'Novo cartão de crédito' : 'Editar cartão',
    fields: [
      { name: 'name', label: 'Nome do cartão', value: c.name || '', required: true, placeholder: 'Ex.: Nubank, Inter, Itaú…' },
      { name: 'limit', type: 'money', label: 'Limite total', value: c.limit ?? '', required: true },
      { name: 'closeDay', type: 'number', label: 'Dia de fechamento', value: c.closeDay, min: 1, max: 31, half: true },
      { name: 'dueDay', type: 'number', label: 'Dia de vencimento', value: c.dueDay, min: 1, max: 31, half: true },
      ...(S.accounts.length ? [{ name: 'payAccountId', type: 'select', label: 'Conta usada para pagar a fatura', options: accOpts(), value: c.payAccountId }] : []),
      { name: 'color', type: 'color', label: 'Cor', value: c.color },
    ],
    onSubmit(v) {
      if (v.closeDay === v.dueDay) return 'Fechamento e vencimento não podem ser no mesmo dia.';
      const data = { name: v.name, limit: v.limit, closeDay: v.closeDay | 0, dueDay: v.dueDay | 0, payAccountId: v.payAccountId || null, color: col(v.color || c.color) };
      if (isNew) S.cards.push({ id: uid(), ...data }); else Object.assign(c, data);
    },
    onDelete: isNew ? null : () => {
      S.purchases = S.purchases.filter(p => p.cardId !== c.id);
      S.recurring = S.recurring.filter(r => r.cardId !== c.id);
      S.cards = S.cards.filter(x => x !== c);
      if (ui.route === 'cartao') location.hash = '#/cartoes';
    },
    deleteLabel: 'Excluir cartão',
  });
}

function accountForm(a) {
  const isNew = !a;
  a = a || { type: 'corrente', color: PALETTE[0], initial: 0 };
  openForm({
    title: isNew ? 'Nova conta' : 'Editar conta',
    fields: [
      { name: 'name', label: 'Nome', value: a.name || '', required: true, placeholder: 'Ex.: Banco do Brasil, Carteira, Poupança…' },
      { name: 'type', type: 'select', label: 'Tipo', value: a.type, half: true, options: Object.entries(ACC_TYPES).map(([v, l]) => ({ v, l })) },
      { name: 'initial', type: 'money', label: isNew ? 'Saldo atual' : 'Saldo inicial', value: a.initial, half: true, hint: isNew ? 'Quanto há na conta hoje.' : 'Saldo antes dos lançamentos registrados.' },
      { name: 'color', type: 'color', label: 'Cor', value: a.color },
    ],
    intro: '<div class="preview">Contas do tipo <b>Poupança</b> e <b>Investimentos</b> entram no total de <b>Dinheiro guardado</b>; as demais formam o <b>saldo disponível</b>.</div>',
    onSubmit(v) {
      const data = { name: v.name, type: v.type, initial: v.initial || 0, color: col(v.color || a.color) };
      if (isNew) S.accounts.push({ id: uid(), ...data }); else Object.assign(a, data);
    },
    onDelete: isNew ? null : () => {
      const used = S.tx.some(t => t.accountId === a.id || t.toAccountId === a.id) || S.recurring.some(r => r.accountId === a.id);
      if (used) return 'Esta conta possui lançamentos ou recorrências. Exclua-os antes de remover a conta.';
      S.accounts = S.accounts.filter(x => x !== a);
    },
  });
}

function recForm(r, preset = {}) {
  const isNew = !r;
  if (isNew && !S.accounts.length && !S.cards.length) return needAccount();
  r = r || { type: 'expense', day: +today().slice(8), start: thisMonth(), accountId: S.accounts[0]?.id, cardId: null, category: 'contas', ...preset };
  const count = r.end ? monthDiff(r.start, r.end) + 1 : 0;
  const hasCards = S.cards.length > 0, hasAcc = S.accounts.length > 0;
  openForm({
    title: isNew ? 'Conta fixa / parcelamento' : 'Editar recorrência',
    fields: [
      { name: 'type', type: 'seg', label: 'Tipo', value: r.type, options: [{ v: 'expense', l: 'Despesa' }, { v: 'income', l: 'Receita' }] },
      { name: 'desc', label: 'Descrição', value: r.desc || '', required: true, placeholder: 'Ex.: Aluguel, Internet, Salário, Financiamento…' },
      { name: 'amount', type: 'money', label: 'Valor por mês / parcela', value: r.amount ?? '', required: true, half: true },
      { name: 'day', type: 'number', label: 'Dia do vencimento', value: r.day, min: 1, max: 31, half: true },
      ...(hasCards && hasAcc ? [{ name: 'method', type: 'seg', label: 'Pago com', value: r.cardId ? 'card' : 'account', showIf: 'type=expense', options: [{ v: 'account', l: 'Conta / boleto' }, { v: 'card', l: 'Cartão de crédito' }] }] : []),
      ...(hasAcc ? [{ name: 'accountId', type: 'select', label: 'Conta', options: accOpts(), value: r.accountId, half: true, showIf: hasCards ? 'method=account||type=income' : '' }] : []),
      ...(hasCards ? [{ name: 'cardId', type: 'select', label: 'Cartão', options: cardOpts(), value: r.cardId, half: true, showIf: hasAcc ? 'method=card&type=expense' : 'type=expense' }] : []),
      { name: 'catE', type: 'select', label: 'Categoria', options: catOpts('expense'), value: r.category, half: true, showIf: 'type=expense' },
      { name: 'catI', type: 'select', label: 'Categoria', options: catOpts('income'), value: r.category, half: true, showIf: 'type=income' },
      { name: 'start', type: 'month', label: 'Começa em (1ª parcela)', value: r.start, required: true, half: true },
      { name: 'count', type: 'number', label: 'Nº de parcelas (0 = sem fim)', value: count, min: 0, max: 420, half: true },
      { type: 'html', html: '<div class="preview" id="pv"></div>' },
    ],
    onInput(v, form) {
      const pv = $('#pv', form); if (!pv || !/^\d{4}-\d{2}$/.test(v.start)) return;
      const n = v.count | 0;
      pv.innerHTML = n > 0 ? `Parcelado: <b>${n}x de ${money(Number.isNaN(v.amount) ? 0 : v.amount, 1)}</b> de ${mshort(v.start)} até <b>${mshort(addM(v.start, n - 1))}</b>. Parcela atual: <b>${clamp(monthDiff(v.start, thisMonth()) + 1, 0, n)}/${n}</b>.` : 'Repete todo mês, sem data para terminar.';
    },
    onSubmit(v) {
      if (!/^\d{4}-\d{2}$/.test(v.start)) return 'Informe o mês de início.';
      const useCard = v.type === 'expense' && hasCards && (!hasAcc || v.method === 'card');
      if (!useCard && !hasAcc) return 'Crie uma conta para registrar receitas.';
      const n = clamp(v.count | 0, 0, 420);
      const data = { type: v.type, desc: v.desc, amount: v.amount, day: v.day | 0, category: v.type === 'expense' ? v.catE : v.catI, cardId: useCard ? v.cardId : null, accountId: useCard ? null : v.accountId, start: v.start, end: n ? addM(v.start, n - 1) : null };
      if (isNew) { const cm = thisMonth(); S.recurring.push({ id: uid(), created: today(), since: v.start > cm ? v.start : cm, skip: [], ...data }); }
      else Object.assign(r, data);
    },
    onDelete: isNew ? null : () => { S.recurring = S.recurring.filter(x => x !== r); },
    extraBtns: !isNew && !r.end ? `<button type="button" class="btn ghost" data-action="endRec" data-id="${r.id}">Encerrar</button>` : '',
  });
}

function payOccForm(r, m) {
  const isInc = r.type === 'income', due = dateIn(m, r.day);
  openForm({
    title: `${isInc ? 'Confirmar recebimento' : 'Confirmar pagamento'}: ${r.desc}`,
    intro: `<div class="preview">Referente a <b>${mlabel(m)}</b> · vencimento <b>${fdateFull(due)}</b>${r.end ? ` · parcela <b>${monthDiff(r.start, m) + 1}/${monthDiff(r.start, r.end) + 1}</b>` : ''}</div>`,
    fields: [
      { name: 'amount', type: 'money', label: 'Valor', value: r.amount, required: true, half: true },
      { name: 'date', type: 'date', label: isInc ? 'Data do recebimento' : 'Data do pagamento', value: today(), required: true, half: true },
      { name: 'accountId', type: 'select', label: 'Conta', options: accOpts(), value: r.accountId },
    ],
    submit: isInc ? 'Confirmar recebimento' : 'Confirmar pagamento', cancel: 'Não confirmar',
    extraBtns: `<button type="button" class="btn ghost" data-action="skipOcc" data-id="${r.id}" data-m="${m}">Pular este mês</button>`,
    log: v => ['pay', `${isInc ? 'Recebido' : 'Pago'}: ${r.desc} (${mshort(m)})`, v.amount],
    onSubmit(v) {
      S.tx.push({ id: uid(), type: r.type, desc: r.desc, amount: v.amount, date: due, payDate: v.date, accountId: v.accountId, category: r.category, paid: true, recurringId: r.id, occ: m });
      return { msg: isInc ? 'Recebimento confirmado ✓' : 'Pagamento confirmado ✓' };
    },
  });
}

function payInvoiceForm(c, key) {
  if (!S.accounts.length) return needAccount();
  const iv = invoice(c, key);
  openForm({
    title: `Pagar fatura ${c.name}`,
    intro: `<div class="preview">Fatura de <b>${mlabel(key)}</b> · total ${money(iv.total, 1)} · já pago ${money(iv.paid, 1)} · vence ${fdateFull(iv.due)}</div>`,
    fields: [
      { name: 'amount', type: 'money', label: 'Valor do pagamento', value: iv.remaining || '', required: true, half: true, hint: 'Pode ser parcial.' },
      { name: 'date', type: 'date', label: 'Data do pagamento', value: today(), required: true, half: true },
      { name: 'accountId', type: 'select', label: 'Pagar com a conta', options: accOpts(), value: c.payAccountId || S.accounts[0].id },
    ],
    submit: 'Confirmar pagamento', cancel: 'Não confirmar',
    log: v => ['pay', `Fatura paga: ${c.name} (${mshort(key)})`, v.amount],
    onSubmit(v) {
      S.tx.push({ id: uid(), type: 'invoice', cardId: c.id, invoiceKey: key, desc: `Fatura ${c.name} (${mshort(key)})`, amount: v.amount, date: v.date, payDate: v.date, accountId: v.accountId, paid: true });
      return { msg: 'Pagamento da fatura confirmado ✓' };
    },
  });
}

function potForm(p) {
  const isNew = !p;
  p = p || { icon: '🐷', color: PALETTE[0], initial: 0 };
  openForm({
    title: isNew ? 'Novo cofrinho' : 'Editar cofrinho',
    fields: [
      { name: 'name', label: 'Nome', value: p.name || '', required: true, placeholder: 'Ex.: Reserva de emergência, Viagem…' },
      { name: 'icon', label: 'Emoji', value: p.icon, half: true, maxlength: 4 },
      { name: 'goal', type: 'money', label: 'Meta (opcional)', value: p.goal || '', half: true },
      { name: 'deadline', type: 'date', label: 'Prazo da meta (opcional)', value: p.deadline || '', half: true },
      ...(isNew ? [{ name: 'initial', type: 'money', label: 'Já tenho guardado', value: '', half: true, hint: 'Valor que já existe fora das contas.' }] : []),
      { name: 'color', type: 'color', label: 'Cor', value: p.color },
    ],
    onSubmit(v) {
      const data = { name: v.name, icon: v.icon || '🐷', goal: v.goal || 0, deadline: v.deadline || '', color: col(v.color || p.color) };
      if (isNew) S.pots.push({ id: uid(), created: today(), initial: v.initial || 0, ...data }); else Object.assign(p, data);
    },
    onDelete: isNew ? null : () => {
      if (potBalance(p) > 0) return 'Retire o saldo do cofrinho antes de excluí-lo.';
      S.tx = S.tx.filter(t => t.potId !== p.id); S.wishes.forEach(w => { if (w.potId === p.id) w.potId = ''; });
      S.pots = S.pots.filter(x => x !== p);
    },
  });
}
function potMoveForm(p, kind = 'save', preset) {
  const bal = potBalance(p);
  openForm({
    title: `${kind === 'save' ? 'Guardar em' : 'Retirar de'} ${p.icon} ${p.name}`,
    intro: `<div class="preview">Saldo no cofrinho: <b>${money(bal, 1)}</b></div>`,
    fields: [
      { name: 'kind', type: 'seg', label: 'Operação', value: kind, options: [{ v: 'save', l: 'Guardar' }, { v: 'withdraw', l: 'Retirar' }] },
      { name: 'amount', type: 'money', label: 'Valor', value: preset || '', required: true, half: true },
      { name: 'date', type: 'date', label: 'Data', value: today(), required: true, half: true },
      { name: 'accountId', type: 'select', label: 'Conta de origem/destino', value: S.accounts.find(a => !SAVING_TYPES.includes(a.type))?.id || '', options: [...accOpts(), { v: '', l: 'Fora das contas (rendimento, ajuste, dinheiro externo)' }] },
    ],
    submit: 'Confirmar',
    onSubmit(v) {
      if (v.kind === 'withdraw' && v.amount > bal) return `Saldo insuficiente no cofrinho (${money(bal, 1)}).`;
      S.tx.push({ id: uid(), type: v.kind, potId: p.id, amount: v.amount, date: v.date, accountId: v.accountId || null, paid: true, desc: `${v.kind === 'save' ? 'Guardado em' : 'Retirado de'} ${p.name}` });
      return { msg: v.kind === 'save' ? 'Dinheiro guardado ✓' : 'Retirada registrada ✓' };
    },
  });
}

const PRIO = { alta: ['Alta', 'neg', 0], media: ['Média', 'warn', 1], baixa: ['Baixa', '', 2] };
function wishForm(w) {
  const isNew = !w;
  w = w || { priority: 'media', method: S.cards.length ? 'cartao' : 'avista', n: 1, potId: '' };
  openForm({
    title: isNew ? 'Planejar compra futura' : 'Editar compra planejada',
    fields: [
      { name: 'name', label: 'O que você quer comprar?', value: w.name || '', required: true, placeholder: 'Ex.: Celular novo, geladeira, viagem…' },
      { name: 'price', type: 'money', label: 'Preço estimado', value: w.price ?? '', required: true, half: true },
      { name: 'target', type: 'date', label: 'Quando quer comprar', value: w.target || '', half: true },
      { name: 'priority', type: 'seg', label: 'Prioridade', value: w.priority, options: [{ v: 'alta', l: 'Alta' }, { v: 'media', l: 'Média' }, { v: 'baixa', l: 'Baixa' }] },
      { name: 'method', type: 'seg', label: 'Forma de pagamento', value: w.method, options: [{ v: 'avista', l: 'À vista' }, ...(S.cards.length ? [{ v: 'cartao', l: 'Cartão parcelado' }] : [])] },
      ...(S.cards.length ? [
        { name: 'cardId', type: 'select', label: 'Cartão', options: cardOpts(), value: w.cardId, half: true, showIf: 'method=cartao' },
        { name: 'n', type: 'number', label: 'Parcelas', value: w.n, min: 1, max: 72, half: true, showIf: 'method=cartao' },
      ] : []),
      { name: 'potId', type: 'select', label: 'Juntar dinheiro no cofrinho', value: w.potId, options: [{ v: '', l: 'Não vincular' }, ...(isNew ? [{ v: '__new', l: '+ Criar cofrinho para esta compra' }] : []), ...S.pots.map(p => ({ v: p.id, l: `${p.icon} ${p.name}` }))] },
      { name: 'link', type: 'url', label: 'Link do produto (opcional)', value: w.link || '', placeholder: 'https://…' },
      { name: 'notes', type: 'textarea', label: 'Observações', value: w.notes || '' },
    ],
    onSubmit(v) {
      if (v.link && !/^https?:\/\//i.test(v.link)) return 'O link deve começar com http:// ou https://';
      let potId = v.potId;
      if (potId === '__new') { potId = uid(); S.pots.push({ id: potId, name: v.name, icon: '🎯', color: PALETTE[4], goal: v.price, deadline: v.target, initial: 0, created: today() }); }
      const data = { name: v.name, price: v.price, target: v.target, priority: v.priority, method: v.method || 'avista', cardId: v.cardId || S.cards[0]?.id || '', n: clamp(v.n | 0 || 1, 1, 72), potId, link: v.link, notes: v.notes };
      if (isNew) S.wishes.push({ id: uid(), created: today(), bought: null, ...data }); else Object.assign(w, data);
    },
    onDelete: isNew ? null : () => { S.wishes = S.wishes.filter(x => x !== w); },
  });
}
function buyWishForm(w) {
  const p = w.potId && pot(w.potId), pb = p ? potBalance(p) : 0;
  if (w.method !== 'cartao' && !S.accounts.length) return needAccount();
  openForm({
    title: `Comprar: ${w.name}`,
    fields: [
      { name: 'price', type: 'money', label: 'Valor pago', value: w.price, required: true, half: true },
      { name: 'date', type: 'date', label: 'Data', value: today(), required: true, half: true },
      { name: 'method', type: 'seg', label: 'Forma', value: w.method, options: [{ v: 'avista', l: 'À vista' }, ...(S.cards.length ? [{ v: 'cartao', l: 'Cartão' }] : [])] },
      ...(S.cards.length ? [
        { name: 'cardId', type: 'select', label: 'Cartão', options: cardOpts(), value: w.cardId, half: true, showIf: 'method=cartao' },
        { name: 'n', type: 'number', label: 'Parcelas', value: w.n, min: 1, max: 72, half: true, showIf: 'method=cartao' },
      ] : []),
      ...(S.accounts.length ? [{ name: 'accountId', type: 'select', label: 'Pagar com a conta', options: accOpts(), value: S.accounts[0].id, showIf: 'method=avista' }] : []),
      ...(p && pb > 0 ? [{ name: 'usePot', type: 'checkbox', label: `Usar o dinheiro do cofrinho ${p.name} (${money(pb, 1)})`, value: true, showIf: 'method=avista' }] : []),
      { name: 'category', type: 'select', label: 'Categoria', options: catOpts('expense'), value: 'compras' },
    ],
    submit: 'Registrar compra',
    onSubmit(v) {
      if (v.method === 'cartao') {
        const c = card(v.cardId); if (!c) return 'Escolha um cartão.';
        const n = clamp(v.n | 0 || 1, 1, 72);
        S.purchases.push({ id: uid(), created: today(), cardId: c.id, desc: w.name, total: v.price, n, date: v.date, category: v.category, firstKey: invoiceKeyFor(c, v.date) });
      } else {
        if (!v.accountId) return 'Crie uma conta para pagar à vista.';
        if (v.usePot && p) { const amt = Math.min(pb, v.price); S.tx.push({ id: uid(), type: 'withdraw', potId: p.id, amount: amt, date: v.date, accountId: v.accountId, paid: true, desc: `Retirado de ${p.name} para ${w.name}` }); }
        S.tx.push({ id: uid(), type: 'expense', desc: w.name, amount: v.price, date: v.date, accountId: v.accountId, category: v.category, paid: true });
      }
      w.bought = v.date;
      return { msg: 'Compra realizada! 🎉' };
    },
  });
}

function budgetForm() {
  const cats = S.categories.filter(c => c.kind === 'expense');
  openForm({
    title: 'Orçamento mensal por categoria',
    intro: '<div class="preview">Defina um limite mensal de gastos para cada categoria. Deixe em branco para não acompanhar.</div>',
    fields: cats.map(c => ({ name: 'b_' + c.id, type: 'money', label: `${c.icon} ${c.name}`, value: S.budgets[c.id] || '', half: true })),
    wide: true,
    onSubmit(v) {
      const b = {}; for (const c of cats) { const x = v['b_' + c.id]; if (x > 0) b[c.id] = x; }
      S.budgets = b;
    },
  });
}
function catForm(c) {
  const isNew = !c;
  c = c || { kind: 'expense', icon: '🏷️', color: PALETTE[5] };
  openForm({
    title: isNew ? 'Nova categoria' : 'Editar categoria',
    fields: [
      { name: 'kind', type: 'seg', label: 'Tipo', value: c.kind, options: [{ v: 'expense', l: 'Despesa' }, { v: 'income', l: 'Receita' }] },
      { name: 'name', label: 'Nome', value: c.name || '', required: true, half: true },
      { name: 'icon', label: 'Emoji', value: c.icon, half: true, maxlength: 4 },
      { name: 'color', type: 'color', label: 'Cor', value: c.color },
    ],
    onSubmit(v) { const data = { kind: v.kind, name: v.name, icon: v.icon || '🏷️', color: col(v.color || c.color) }; if (isNew) S.categories.push({ id: uid(), ...data }); else Object.assign(c, data); },
    onDelete: isNew || ['outros', 'outras_receitas'].includes(c.id) ? null : () => {
      const fb = c.kind === 'income' ? 'outras_receitas' : 'outros';
      for (const list of [S.tx, S.purchases, S.recurring]) list.forEach(x => { if (x.category === c.id) x.category = fb; });
      delete S.budgets[c.id];
      S.categories = S.categories.filter(x => x !== c);
    },
  });
}
function profileForm() {
  openForm({ title: 'Seu perfil', fields: [{ name: 'name', label: 'Como quer ser chamado(a)?', value: S.settings.name, maxlength: 40 }], onSubmit(v) { S.settings.name = v.name; } });
}
function pinForm() {
  if (!crypto?.subtle) return toast('Bloqueio por PIN requer conexão segura (HTTPS).', 'err');
  const form = openForm({
    title: S.settings.pin ? 'Alterar PIN' : 'Criar PIN de bloqueio',
    intro: '<div class="preview">O PIN impede que outras pessoas vejam seus dados neste aparelho. Guarde-o bem: sem ele, só é possível acessar apagando os dados do navegador.</div>',
    fields: [
      { name: 'pin', type: 'password', label: 'PIN (4 a 8 números)', required: true, half: true },
      { name: 'pin2', type: 'password', label: 'Repita o PIN', required: true, half: true },
    ],
    onSubmit(v) {
      if (!/^\d{4,8}$/.test(v.pin)) return 'O PIN deve ter de 4 a 8 números.';
      if (v.pin !== v.pin2) return 'Os PINs não conferem.';
      const salt = uid() + uid();
      hashPin(v.pin, salt).then(hash => { S.settings.pin = { salt, hash }; save(); toast('PIN ativado 🔒'); render(); });
      return { msg: 'Ativando PIN…' };
    },
  });
  $$('input[type=password]', form).forEach(i => { i.inputMode = 'numeric'; i.maxLength = 8; });
}

function informalForm(i) {
  const isNew = !i;
  i = i || { kind: 'receber', date: today(), dueDate: '', payments: [] };
  openForm({
    title: isNew ? 'Nova conta informal' : 'Editar conta informal',
    intro: isNew ? '<div class="preview">Dinheiro emprestado, fiado, divisão de contas, acordos com amigos e família: controle quem te deve e a quem você deve.</div>' : '',
    fields: [
      { name: 'kind', type: 'seg', label: 'Tipo', value: i.kind, options: [{ v: 'receber', l: 'Me devem' }, { v: 'pagar', l: 'Eu devo' }] },
      { name: 'person', label: 'Pessoa', value: i.person || '', required: true, half: true, placeholder: 'Ex.: João, Maria…', maxlength: 60 },
      { name: 'phone', type: 'tel', label: 'WhatsApp da pessoa (opcional)', value: i.phone ? fmtPhone(i.phone) : '', half: true, placeholder: '(11) 98888-7777' },
      { name: 'desc', label: 'Descrição', value: i.desc || '', required: true, placeholder: 'Ex.: Empréstimo, conta do bar, fiado…' },
      { name: 'amount', type: 'money', label: 'Valor total', value: i.amount ?? '', required: true, half: true },
      { name: 'date', type: 'date', label: 'Data', value: i.date, required: true, half: true },
      { name: 'dueDate', type: 'date', label: 'Data combinada para pagar', value: i.dueDate || '', half: true },
      ...(isNew && S.accounts.length ? [{ name: 'accountId', type: 'select', label: 'Movimentar uma conta agora?', half: true, value: '', options: [{ v: '', l: 'Não movimentar' }, ...accOpts()], hint: 'Ex.: o dinheiro saiu da sua conta ao emprestar.' }] : []),
      { name: 'notes', type: 'textarea', label: 'Observações', value: i.notes || '' },
    ],
    onSubmit(v) {
      const phone = v.phone ? normPhone(v.phone) : '';
      if (v.phone && !phone) return 'WhatsApp inválido. Use DDD + número, ex.: (11) 98888-7777.';
      if (!isNew && v.amount < infPaid(i)) return `O valor não pode ser menor que o já pago (${money(infPaid(i), 1)}).`;
      const data = { kind: v.kind, person: v.person, phone, desc: v.desc, amount: v.amount, date: v.date, dueDate: v.dueDate, notes: v.notes };
      if (!isNew) { Object.assign(i, data); return; }
      const id = uid();
      S.informal.push({ id, created: today(), payments: [], ...data });
      if (v.accountId) S.tx.push({ id: uid(), type: v.kind === 'receber' ? 'expense' : 'income', desc: `${v.kind === 'receber' ? 'Emprestado para' : 'Recebido de'} ${v.person}: ${v.desc}`, amount: v.amount, date: v.date, payDate: v.date, accountId: v.accountId, category: v.kind === 'receber' ? 'informal_out' : 'informal_in', paid: true, informalId: id });
    },
    onDelete: isNew ? null : () => {
      S.tx.forEach(t => { if (t.informalId === i.id) { delete t.informalId; delete t.payId; } });
      S.informal = S.informal.filter(x => x !== i);
    },
  });
}
function payInformalForm(i) {
  const left = infLeft(i), rec = i.kind === 'receber';
  if (left <= 0) return toast('Esta conta já está quitada.');
  openForm({
    title: rec ? `Receber de ${i.person}` : `Pagar ${i.person}`,
    intro: `<div class="preview"><b>${esc(i.desc)}</b> · total ${money(i.amount, 1)} · falta <b>${money(left, 1)}</b></div>`,
    fields: [
      { name: 'amount', type: 'money', label: 'Valor', value: left, required: true, half: true, hint: 'Pode ser parcial.' },
      { name: 'date', type: 'date', label: rec ? 'Data do recebimento' : 'Data do pagamento', value: today(), required: true, half: true },
      ...(S.accounts.length ? [{ name: 'accountId', type: 'select', label: 'Conta', value: S.accounts[0].id, options: [...accOpts(), { v: '', l: 'Não movimentar conta (dinheiro fora do app)' }] }] : []),
    ],
    submit: rec ? 'Confirmar recebimento' : 'Confirmar pagamento', cancel: 'Não confirmar',
    log: v => ['pay', `${rec ? 'Recebido de' : 'Pago a'} ${i.person}: ${i.desc}`, v.amount],
    onSubmit(v) {
      if (v.amount > left) return `O valor passa do que falta (${money(left, 1)}).`;
      const pid = uid();
      i.payments.push({ id: pid, amount: v.amount, date: v.date, accountId: v.accountId || null });
      if (v.accountId) S.tx.push({ id: uid(), type: rec ? 'income' : 'expense', desc: `${rec ? 'Recebido de' : 'Pago a'} ${i.person}: ${i.desc}`, amount: v.amount, date: v.date, payDate: v.date, accountId: v.accountId, category: rec ? 'informal_in' : 'informal_out', paid: true, informalId: i.id, payId: pid });
      return { msg: infLeft(i) <= 0 ? 'Quitado! 🎉' : 'Pagamento registrado ✓' };
    },
  });
}
function reminderForm() {
  openForm({
    title: 'Lembretes de contas',
    intro: '<div class="preview">Cadastre o seu WhatsApp para enviar a si mesmo o resumo das contas que estão vencendo. O número fica salvo só neste aparelho.</div>',
    fields: [
      { name: 'phone', type: 'tel', label: 'Seu WhatsApp (com DDD)', value: S.settings.phone ? fmtPhone(S.settings.phone) : '', placeholder: '(11) 98888-7777', hint: 'Brasil: DDD + número. Outros países: comece com + e o código do país.' },
      { name: 'remindDays', type: 'number', label: 'Avisar quantos dias antes do vencimento', value: S.settings.remindDays, min: 0, max: 30 },
    ],
    log: () => ['sys', 'Lembretes configurados'],
    onSubmit(v) {
      const phone = v.phone ? normPhone(v.phone) : '';
      if (v.phone && !phone) return 'Número inválido. Use DDD + número, ex.: (11) 98888-7777.';
      S.settings.phone = phone; S.settings.remindDays = v.remindDays | 0;
    },
  });
}
function reminderText(list) {
  const t = today(), total = list.reduce((s, u) => s + u.amount, 0);
  const when = u => u.date < t ? `⚠️ atrasada desde ${fdate(u.date)}` : u.date === t ? '*vence HOJE*' : u.date === addDays(t, 1) ? 'vence amanhã' : `vence ${fdate(u.date)}`;
  return `🔔 *Dinheirado — contas a pagar*\n\n${list.map(u => `• ${u.desc} — ${BRL.format(u.amount / 100)} — ${when(u)}`).join('\n')}\n\n*Total: ${BRL.format(total / 100)}*`;
}
function reminderBanner() {
  const list = dueSoon(); if (!list.length) return '';
  const total = list.reduce((s, u) => s + u.amount, 0), late = list.filter(u => u.date < today()).length;
  return `<div class="card banner"><span class="bell" aria-hidden="true">🔔</span><div class="grow"><b>${list.length} conta(s) a pagar</b> ${S.settings.remindDays ? `nos próximos ${S.settings.remindDays} dia(s)` : 'hoje'}${late ? ` · <span class="neg">${late} atrasada(s)</span>` : ''} · total <b>${money(total)}</b></div><div class="btns"><a class="btn wa sm" href="${esc(waLink(S.settings.phone, reminderText(list)))}" target="_blank" rel="noopener noreferrer">${icon('wa', 15)} Lembrete no WhatsApp</a><button class="btn sm" data-action="exportICS">${icon('cal', 15)} Calendário</button>${S.settings.phone ? '' : '<button class="btn sm ghost" data-action="reminders">Cadastrar número</button>'}</div></div>`;
}
function exportICS() {
  const t = today(), list = upcoming(90).filter(u => u.type !== 'income' && u.date >= t);
  if (!list.length) return toast('Nenhuma conta a pagar nos próximos 90 dias.', 'err');
  const D = x => x.replace(/-/g, ''), E = x => String(x).replace(/[\;,]/g, m => '\\' + m).replace(/\r?\n/g, '\\n');
  const h = x => { let n = 0; for (const ch of x) n = (n * 31 + ch.codePointAt(0)) >>> 0; return n.toString(36); };
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, ''), n = S.settings.remindDays | 0;
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Dinheirado//PT-BR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Dinheirado - contas'];
  for (const u of list) {
    L.push('BEGIN:VEVENT', `UID:${D(u.date)}-${h(u.desc + u.type)}@dinheirado`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${D(u.date)}`, `DTEND;VALUE=DATE:${D(addDays(u.date, 1))}`,
      `SUMMARY:${E(`💸 Pagar: ${u.desc} — ${BRL.format(u.amount / 100)}`)}`, `DESCRIPTION:${E(`Conta registrada no Dinheirado. Valor: ${BRL.format(u.amount / 100)}. Vencimento: ${fdateFull(u.date)}.`)}`, 'TRANSP:TRANSPARENT');
    if (n > 0) L.push('BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${E(`${u.desc} vence em ${n} dia(s)`)}`, `TRIGGER:-P${n - 1}DT15H`, 'END:VALARM');
    L.push('BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${E(`${u.desc} vence hoje`)}`, 'TRIGGER:PT9H', 'END:VALARM', 'END:VEVENT');
  }
  L.push('END:VCALENDAR');
  download('dinheirado-contas.ics', L.join('\r\n'), 'text/calendar;charset=utf-8');
  logAct('sys', `Exportado para o calendário: ${list.length} conta(s)`);
  save();
  toast(`${list.length} conta(s) exportada(s) — abra o arquivo para adicionar ao calendário`);
}
async function checkReminders(force) {
  const st = S.settings;
  if (!st.notify || !notifOK() || (!force && st.lastNotified === today())) return;
  const list = dueSoon(); if (!list.length) { if (force) toast('Nenhuma conta vencendo no período.'); return; }
  const total = list.reduce((x, u) => x + u.amount, 0);
  const title = `🔔 ${list.length} conta(s) para pagar — ${BRL.format(total / 100)}`;
  const body = list.slice(0, 5).map(u => `${u.desc}: ${BRL.format(u.amount / 100)} (${u.date < today() ? 'atrasada' : u.date === today() ? 'hoje' : fdate(u.date)})`).join('\n');
  try {
    const reg = navigator.serviceWorker && await navigator.serviceWorker.getRegistration();
    if (reg) await reg.showNotification(title, { body, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', tag: 'dinheirado-lembrete' });
    else new Notification(title, { body, icon: 'icons/icon-192.png' });
    st.lastNotified = today(); save();
  } catch (e) { console.warn('Notificação:', e); }
}
const skeleton = () => `<div aria-busy="true" aria-label="Carregando"><div class="grid g4">${'<div class="skel h90"></div>'.repeat(4)}</div><div class="grid g2 section"><div class="skel h220"></div><div class="skel h220"></div></div><div class="skel h300 section"></div></div>`;
function countUp(root) {
  if (S.settings.hide || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const targets = [];
  for (const el of $$('.kpi .val, .chip .val, .big-num, .cc-val', root)) {
    const t = el.children.length === 1 ? el.firstElementChild : el;
    if (t.children.length) continue;
    const txt = t.textContent.trim();
    if (!/^-?R\$\s?[\d.]+,\d{2}$/.test(txt)) continue;
    const c = parseMoney(txt); if (c) targets.push([t, c]);
  }
  if (!targets.length) return;
  const t0 = performance.now(), dur = 750;
  const step = now => {
    const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
    for (const [el, c] of targets) el.textContent = BRL.format(Math.round(c * e) / 100);
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
function rankList(items) {
  if (!items.length) return empty('📭', 'Sem gastos', 'Nenhum gasto registrado no período.');
  const max = items[0].amount, tot = items.reduce((x, i) => x + i.amount, 0);
  return `<div class="list">${items.map((x, k) => { const c = cat(x.category); return `<div class="row" ${x.act} role="button" tabindex="0"><div class="rank">${k + 1}º</div><div class="ic" style="--c:${col(c.color)}">${esc(c.icon)}</div><div class="grow"><div class="t">${esc(x.desc)}</div><div class="s">${fdateFull(x.date)} · ${esc(c.name)} · ${esc(x.where)}</div><div class="rank-bar"><i style="width:${(x.amount / max * 100).toFixed(1)}%;--c:${col(c.color)}"></i></div></div><div class="amt">${money(x.amount)}<small>${(x.amount / tot * 100).toFixed(1)}%</small></div></div>`; }).join('')}</div>`;
}
function topCardHome(m) {
  const items = topExpenses('mes', m).slice(0, 5);
  return items.length ? `<div class="card"><div class="card-head"><h3>Maiores gastos do mês</h3><button class="link" data-action="goTop">Ver ranking</button></div>${rankList(items)}</div>` : '';
}
function infCard(i) {
  const paid = infPaid(i), left = infLeft(i), rec = i.kind === 'receber', late = i.dueDate && i.dueDate < today();
  const color = rec ? '#22c55e' : '#f43f5e';
  const msg = rec
    ? `Olá, ${i.person}! Tudo bem? 😊 Passando para lembrar do valor de ${BRL.format(left / 100)} referente a "${i.desc}"${i.dueDate ? `, combinado para ${fdateFull(i.dueDate)}` : ''}. Obrigado!`
    : `🔔 Lembrete Dinheirado: pagar ${BRL.format(left / 100)} para ${i.person} (${i.desc})${i.dueDate ? ` até ${fdateFull(i.dueDate)}` : ''}.`;
  const wa = rec ? (i.phone ? waLink(i.phone, msg) : '') : waLink(S.settings.phone, msg);
  return `<div class="card">
    <div class="pot-head"><div class="avatar" style="--c:${color}">${esc((i.person || '?').trim().charAt(0).toUpperCase())}</div><div class="grow"><h3>${esc(i.person)}</h3><div class="muted" style="font-size:12.5px">${esc(i.desc)} · desde ${fdateFull(i.date)}</div></div><button class="icon-btn" data-action="editInformal" data-id="${i.id}" aria-label="Editar">${icon('more', 18)}</button></div>
    <div class="kv" style="padding:0 0 6px"><span>${rec ? 'Falta receber' : 'Falta pagar'}</span><strong class="big-num ${rec ? 'pos' : 'neg'}" style="font-size:20px">${money(left)}</strong></div>
    ${progress(i.amount ? paid / i.amount * 100 : 0, color)}
    <div class="ra" style="justify-content:space-between;margin-top:6px;font-size:12.5px"><span class="muted">${money(paid)} de ${money(i.amount)} pagos</span>${i.dueDate ? pill(`${late ? 'atrasado · ' : 'até '}${fdateFull(i.dueDate)}`, late ? 'neg' : 'info') : ''}</div>
    <div class="btns" style="margin-top:12px"><button class="btn primary sm" data-action="payInformal" data-id="${i.id}">${rec ? 'Registrar recebimento' : 'Registrar pagamento'}</button>${wa ? `<a class="btn wa sm" href="${esc(wa)}" target="_blank" rel="noopener noreferrer">${icon('wa', 14)} ${rec ? 'Cobrar no WhatsApp' : 'Lembrar no WhatsApp'}</a>` : ''}</div>
    ${i.payments.length ? `<details class="pays"><summary>${i.payments.length} pagamento(s) registrado(s)</summary><div class="list">${i.payments.map(x => `<div class="row"><div class="grow"><div class="t">${money(x.amount)}</div><div class="s">${fdateFull(x.date)}${x.accountId ? ' · ' + esc(acc(x.accountId)?.name || '') : ' · fora das contas'}</div></div><button class="btn sm ghost" data-action="unpayInf" data-id="${i.id}" data-pid="${x.id}">Desfazer</button></div>`).join('')}</div></details>` : ''}
    ${i.notes ? `<p class="muted" style="font-size:13px;margin:8px 0 0">${esc(i.notes)}</p>` : ''}
  </div>`;
}
const histRow = (x, rec) => row({ ic: x.ic, color: x.color, title: esc(x.desc), sub: x.sub, amt: money(x.amount), tone: rec ? 'pos' : '', act: x.act, extra: `<button class="btn sm ghost" ${x.undo}>↩ Desfazer</button>` });

/* ===================== Views ===================== */
function welcome() {
  return `<div class="welcome">
    <img src="icons/icon.svg" alt="">
    <h2>Bem-vindo ao Dinheirado</h2>
    <p>Organize contas, cartões, parcelas, contas fixas, dinheiro guardado e planeje suas próximas compras — tudo em um só lugar, no celular e no computador.</p>
    <div class="btns" style="justify-content:center">
      <button class="btn primary" data-action="newAccount">Criar minha primeira conta</button>
      <button class="btn" data-action="newCard">Adicionar cartão</button>
      <button class="btn ghost" data-action="demo">Ver com dados de exemplo</button>
    </div>
    <div class="feat">
      <div><b>💳 Cartões e parcelas</b>Vários cartões, faturas, limite e parcelas mês a mês.</div>
      <div><b>📅 Próximo mês</b>Saiba exatamente o que vence e quanto vai sobrar.</div>
      <div><b>🐷 Dinheiro guardado</b>Cofrinhos com metas e prazos.</div>
      <div><b>🎯 Compras futuras</b>Simule o impacto antes de comprar.</div>
      <div><b>📊 Orçamentos e relatórios</b>Limites por categoria e gráficos.</div>
      <div><b>🔒 Privado</b>Dados só no seu aparelho, com PIN opcional.</div>
    </div>
  </div>`;
}

const VIEWS = {
  inicio() {
    if (!S.accounts.length && !S.cards.length) return welcome();
    const cm = thisMonth(), nm = addM(cm, 1);
    const avail = availableBalance(), saved = savedTotal(), debt = S.cards.reduce((s, c) => s + cardUsed(c), 0);
    const md = monthData(cm), nd = monthData(nm), proj = projection(7);
    const up = upcoming(30).slice(0, 7);
    const toPayCards = S.cards.reduce((s, c) => s + dueInvoice(c).remaining, 0);
    const h = new Date().getHours(), hi = h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
    const res = md.totalInc - md.totalExp;
    const budg = Object.entries(S.budgets); const sp = spendByCat(cm);
    return `
    <div class="hero"><div><h2>${hi}${S.settings.name ? ', ' + esc(S.settings.name) : ''} 👋</h2><p>${dayLabel(today())} · resumo de ${MONTHS[+cm.slice(5) - 1]}</p></div>
      <div class="btns hide-sm"><button class="btn" data-action="newTx" data-type="income">${icon('up', 16)} Receita</button><button class="btn" data-action="newTx" data-type="expense">${icon('down', 16)} Despesa</button><button class="btn" data-action="newPurchase">${icon('card', 16)} Compra no cartão</button></div></div>
    ${reminderBanner()}
    <div class="grid g4">
      ${kpi(`${icon('wallet', 15)} Saldo disponível`, `<span class="${avail < 0 ? 'neg' : ''}">${money(avail)}</span>`, `${S.accounts.filter(a => !SAVING_TYPES.includes(a.type)).length} conta(s)`, 'accent')}
      ${kpi(`${icon('piggy', 15)} Dinheiro guardado`, money(saved), `${S.pots.length} cofrinho(s) + poupança/invest.`)}
      ${kpi(`${icon('card', 15)} Faturas a pagar`, money(toPayCards), `Limite comprometido: ${money(debt)}`)}
      ${kpi(`${icon('chart', 15)} Patrimônio líquido`, `<span class="${avail + saved - debt < 0 ? 'neg' : ''}">${money(avail + saved - debt)}</span>`, 'Disponível + guardado − cartões')}
    </div>
    <div class="grid g2 section">
      <div class="card pad-lg">
        <div class="card-head"><h3>Este mês</h3><button class="link" data-action="nav" data-to="lancamentos">Ver lançamentos</button></div>
        <div class="kv"><span>Receitas ${md.incPend ? `<small>(${money(md.incPend)} a receber)</small>` : ''}</span><strong class="pos">${money(md.totalInc)}</strong></div>
        <div class="kv"><span>Despesas em conta</span><strong>${money(md.exp + md.expPend)}</strong></div>
        <div class="kv"><span>Faturas de cartão do mês</span><strong>${money(md.cardExp)}</strong></div>
        <div class="divider"></div>
        <div class="kv"><span>Resultado previsto</span><strong class="${res >= 0 ? 'pos' : 'neg'}">${signed(res, res >= 0 ? '+' : '-')}</strong></div>
        ${md.totalInc ? progress(md.totalExp / md.totalInc * 100, null, md.totalExp > md.totalInc ? 'over' : md.totalExp > md.totalInc * .85 ? 'warn' : '') + `<div class="sub muted" style="font-size:12.5px;margin-top:6px">Você comprometeu ${(md.totalExp / md.totalInc * 100).toFixed(0)}% da renda do mês</div>` : ''}
      </div>
      <div class="card pad-lg">
        <div class="card-head"><h3>Próximo mês · ${mlabel(nm)}</h3><button class="link" data-action="goPlan" data-tab="proximo">Detalhar</button></div>
        <div class="kv"><span>Parcelas e faturas de cartão</span><strong>${money(nd.cardExp)}</strong></div>
        <div class="kv"><span>Contas fixas e parcelamentos</span><strong>${money(nd.expPend + nd.exp)}</strong></div>
        <div class="kv"><span>Receitas previstas</span><strong class="pos">${money(nd.totalInc)}</strong></div>
        <div class="divider"></div>
        <div class="kv"><span>Saldo previsto no fim do mês</span><strong class="${proj[1].bal >= 0 ? 'pos' : 'neg'}">${money(proj[1].bal)}</strong></div>
      </div>
    </div>
    <div class="grid g2 section">
      <div class="card">
        <div class="card-head"><h3>Próximos vencimentos (30 dias)</h3></div>
        ${up.length ? `<div class="list">${up.map(u => row({ ic: u.type === 'invoice' ? '💳' : u.type === 'income' ? '💰' : '🧾', color: u.type === 'income' ? '#22c55e' : u.date < today() ? '#ef4444' : '#f59e0b', title: esc(u.desc), sub: `${u.date < today() ? '<span class="neg">Atrasado · </span>' : ''}${dayLabel(u.date)}`, amt: signed(u.amount, u.type === 'income' ? '+' : '-'), tone: u.type === 'income' ? 'pos' : '', act: u.act })).join('')}</div>` : empty('✅', 'Nada vencendo', 'Nenhuma conta pendente nos próximos 30 dias.')}
      </div>
      <div class="card">
        <div class="card-head"><h3>Projeção do saldo</h3><button class="link" data-action="goPlan" data-tab="projecao">Ver 12 meses</button></div>
        ${bars(proj.map(p => ({ label: mshort(p.m), values: [p.bal] })), [{ name: 'Saldo previsto', color: 'sign' }])}
      </div>
    </div>
    ${S.cards.length ? `<div class="section">${secHead('Cartões', '<button class="link" data-action="nav" data-to="cartoes">Ver todos</button>')}<div class="grid g3">${S.cards.map(c => ccTile(c)).join('')}</div></div>` : ''}
    <div class="grid g2 section">
      ${budg.length ? `<div class="card"><div class="card-head"><h3>Orçamentos do mês</h3><button class="link" data-action="nav" data-to="orcamentos">Ver todos</button></div>${budg.slice(0, 5).map(([id, lim]) => budgetLine(cat(id), sp[id] || 0, lim)).join('')}</div>` : ''}
      ${S.pots.length ? `<div class="card"><div class="card-head"><h3>Cofrinhos</h3><button class="link" data-action="nav" data-to="guardado">Ver todos</button></div>${S.pots.slice(0, 4).map(p => { const b = potBalance(p); return `<div style="margin:10px 0"><div class="kv" style="padding:0 0 6px"><span>${esc(p.icon)} ${esc(p.name)}</span><strong>${money(b)}${p.goal ? ` <span class="muted" style="font-weight:400">/ ${money(p.goal)}</span>` : ''}</strong></div>${p.goal ? progress(b / p.goal * 100, p.color) : ''}</div>`; }).join('')}</div>` : ''}
      ${topCardHome(cm)}
    </div>`;
  },

  lancamentos() {
    const m = ui.month, md = monthData(m);
    const srcOpts = [`<option value="">Todas as contas e cartões</option>`, ...S.accounts.map(a => `<option value="a:${a.id}"${ui.f.src === 'a:' + a.id ? ' selected' : ''}>${esc(a.name)}</option>`), ...S.cards.map(c => `<option value="c:${c.id}"${ui.f.src === 'c:' + c.id ? ' selected' : ''}>💳 ${esc(c.name)}</option>`)].join('');
    const types = [['', 'Todos os tipos'], ['expense', 'Despesas'], ['income', 'Receitas'], ['card', 'Compras no cartão'], ['transfer', 'Transferências'], ['invoice', 'Pagamentos de fatura'], ['pot', 'Guardado / retirado'], ['pending', 'Pendentes']];
    return `
    <div class="toolbar">${monthNav(m)}<div class="btns"><button class="btn" data-action="newTx" data-type="income">${icon('up', 16)} Receita</button><button class="btn" data-action="newTx" data-type="expense">${icon('down', 16)} Despesa</button><button class="btn hide-sm" data-action="newTx" data-type="transfer">${icon('swap', 16)} Transferir</button><button class="btn" data-action="newPurchase">${icon('card', 16)} Cartão</button></div></div>
    <div class="chips">
      <div class="chip"><div class="lbl">Receitas</div><div class="val pos">${money(md.totalInc)}</div></div>
      <div class="chip"><div class="lbl">Despesas (conta)</div><div class="val">${money(md.exp + md.expPend)}</div></div>
      <div class="chip"><div class="lbl">Faturas do mês</div><div class="val">${money(md.cardExp)}</div></div>
      <div class="chip"><div class="lbl">Balanço</div><div class="val ${md.totalInc - md.totalExp >= 0 ? 'pos' : 'neg'}">${money(md.totalInc - md.totalExp)}</div></div>
    </div>
    <div class="filters">
      <input type="search" id="fq" placeholder="Buscar por descrição…" value="${esc(ui.f.q)}" aria-label="Buscar">
      <select id="ftype" aria-label="Tipo">${types.map(([v, l]) => `<option value="${v}"${ui.f.type === v ? ' selected' : ''}>${l}</option>`).join('')}</select>
      <select id="fsrc" aria-label="Conta ou cartão">${srcOpts}</select>
      <select id="fcat" aria-label="Categoria"><option value="">Todas as categorias</option>${S.categories.map(c => `<option value="${c.id}"${ui.f.cat === c.id ? ' selected' : ''}>${esc(c.icon)} ${esc(c.name)}</option>`).join('')}</select>
    </div>
    <div class="card" id="txlist">${txListHTML()}</div>`;
  },

  cartoes() {
    if (!S.cards.length) return `<div class="card">${empty('💳', 'Nenhum cartão cadastrado', 'Cadastre seus cartões para acompanhar faturas, limite e parcelas.', '<button class="btn primary" data-action="newCard">Adicionar cartão</button>')}</div>`;
    const totLimit = S.cards.reduce((s, c) => s + c.limit, 0), used = S.cards.reduce((s, c) => s + cardUsed(c), 0);
    const nm = addM(thisMonth(), 1);
    const nextTotal = S.cards.reduce((s, c) => s + invoice(c, nm).total, 0);
    return `
    <div class="toolbar"><div></div><div class="btns"><button class="btn" data-action="newCard">+ Novo cartão</button><button class="btn primary" data-action="newPurchase">+ Compra no cartão</button></div></div>
    <div class="grid g4">
      ${kpi('Limite total', money(totLimit))}
      ${kpi('Limite utilizado', money(used), totLimit ? `${(used / totLimit * 100).toFixed(0)}% do total` : '')}
      ${kpi('Limite disponível', money(totLimit - used))}
      ${kpi(`Faturas de ${mshort(nm)}`, money(nextTotal), 'Parcelas já comprometidas')}
    </div>
    <div class="grid g3 section">${S.cards.map(c => ccTile(c)).join('')}</div>
    <div class="section card">${secHead('Parcelas por mês (todos os cartões)')}
      ${bars(Array.from({ length: 12 }, (_, i) => { const k = addM(thisMonth(), i); return { label: mshort(k), values: [S.cards.reduce((s, c) => s + invoice(c, k).total, 0)] }; }), [{ name: 'Total de faturas', color: 'var(--info)' }])}
    </div>`;
  },

  cartao() {
    const c = card(ui.arg);
    if (!c) return empty('🤔', 'Cartão não encontrado', '', '<a class="btn" href="#/cartoes">Voltar</a>');
    const key = ui.cardKey[c.id] || (ui.cardKey[c.id] = dueInvoice(c).key);
    const iv = invoice(c, key), used = cardUsed(c), [st, tone] = STATUS[iv.status];
    const curKey = dueInvoice(c).key;
    const active = S.purchases.filter(p => p.cardId === c.id && p.n > 1 && addM(p.firstKey, p.n - 1) >= curKey);
    const subs = S.recurring.filter(r => r.cardId === c.id && (!r.end || r.end >= thisMonth()));
    return `
    <div class="toolbar"><a class="btn ghost" href="#/cartoes">${icon('left', 16)} Cartões</a><div class="btns"><button class="btn" data-action="editCard" data-id="${c.id}">Editar cartão</button><button class="btn primary" data-action="newPurchase" data-card="${c.id}">+ Compra</button></div></div>
    <div class="grid g2">
      ${ccTile(c, true)}
      <div class="card pad-lg">
        <div class="kv"><span>Limite total</span><strong>${money(c.limit)}</strong></div>
        <div class="kv"><span>Utilizado (inclui parcelas futuras)</span><strong>${money(used)}</strong></div>
        <div class="kv"><span>Disponível</span><strong class="${c.limit - used < 0 ? 'neg' : 'pos'}">${money(c.limit - used)}</strong></div>
        ${progress(c.limit ? used / c.limit * 100 : 0, c.color)}
        <div class="divider"></div>
        <div class="kv"><span>Fechamento / vencimento</span><strong>dia ${c.closeDay} / dia ${c.dueDay}</strong></div>
        <div class="kv"><span>Melhor dia de compra</span><strong>dia ${c.closeDay}</strong></div>
      </div>
    </div>
    <div class="section card">
      <div class="toolbar" style="margin-bottom:8px">${monthNav(key, 'cardKey')}<div class="ra">${pill(st, tone)}${iv.remaining > 0 ? `<button class="btn primary sm" data-action="payInvoice" data-id="${c.id}" data-m="${key}">Pagar fatura</button>` : ''}</div></div>
      <div class="chips">
        <div class="chip"><div class="lbl">Total da fatura</div><div class="val">${money(iv.total)}</div></div>
        <div class="chip"><div class="lbl">Pago</div><div class="val pos">${money(iv.paid)}</div></div>
        <div class="chip"><div class="lbl">A pagar</div><div class="val ${iv.remaining ? 'neg' : ''}">${money(iv.remaining)}</div></div>
        <div class="chip"><div class="lbl">Fecha / vence</div><div class="val">${fdate(iv.close)} · ${fdate(iv.due)}</div></div>
      </div>
      ${iv.items.length ? `<div class="list">${iv.items.map(it => { const ct = cat(it.category); return row({ ic: esc(ct.icon), color: ct.color, title: esc(it.desc), sub: `${fdateFull(it.date)} · ${esc(ct.name)}${it.n > 1 ? ` · parcela <b>${it.i}/${it.n}</b>` : it.kind === 'r' ? ' · recorrente' : ''}${it.settled ? ' · <span class="pos">quitada</span>' : ''}`, amt: it.amount < 0 ? `<span class="pos">${signed(it.amount, '+')}</span>` : money(it.amount), act: it.kind === 'p' ? `data-action="editPurchase" data-id="${it.id}"` : `data-action="editRec" data-id="${it.id}"` }); }).join('')}</div>` : empty('🧾', 'Fatura sem lançamentos', 'Nenhuma compra ou parcela nesta fatura.')}
      ${paymentsOf(c, key).length ? `<div class="day-head">Pagamentos</div><div class="list">${paymentsOf(c, key).map(t => row({ ic: '✅', color: '#22c55e', title: esc(t.desc), sub: `${fdateFull(t.date)} · ${esc(acc(t.accountId)?.name || '—')}`, amt: money(t.amount), tone: 'pos', act: `data-action="editTx" data-id="${t.id}"` })).join('')}</div>` : ''}
    </div>
    <div class="grid g2 section">
      <div class="card"><div class="card-head"><h3>Parcelamentos em andamento</h3></div>
        ${active.length ? `<div class="list">${active.map(p => { const done = clamp(monthDiff(p.firstKey, curKey), 0, p.n); const left = p.n - done; let rest = 0; for (let i = done; i < p.n; i++) rest += instAmount(p, i); return row({ ic: esc(cat(p.category).icon), color: cat(p.category).color, title: esc(p.desc), sub: `${p.n}x de ${money(instAmount(p, 1))} · termina em ${mshort(addM(p.firstKey, p.n - 1))}`, amt: `${money(rest)}<small>faltam ${left} parcela(s)</small>`, act: `data-action="editPurchase" data-id="${p.id}"` }); }).join('')}</div>` : empty('🎉', 'Sem parcelamentos', 'Nenhuma compra parcelada em aberto.')}
      </div>
      <div class="card"><div class="card-head"><h3>Assinaturas e cobranças fixas</h3><button class="link" data-action="newRec" data-card="${c.id}">+ Adicionar</button></div>
        ${subs.length ? `<div class="list">${subs.map(r => row({ ic: esc(cat(r.category).icon), color: cat(r.category).color, title: esc(r.desc), sub: `todo dia ${r.day}${r.end ? ` · até ${mshort(r.end)}` : ''}`, amt: money(r.amount), act: `data-action="editRec" data-id="${r.id}"` })).join('')}</div>` : empty('📺', 'Nenhuma assinatura', 'Ex.: streaming, academia, apps.')}
      </div>
    </div>`;
  },

  planejamento() {
    const tabs = [['proximo', 'Próximo mês'], ['compras', 'Compras futuras'], ['projecao', 'Projeção']];
    const body = ui.planTab === 'compras' ? planWishes() : ui.planTab === 'projecao' ? planProjection() : planNextMonth();
    return `<div class="toolbar"><div class="tabs" role="tablist">${tabs.map(([k, l]) => `<button role="tab" class="${ui.planTab === k ? 'on' : ''}" data-action="planTab" data-tab="${k}">${l}</button>`).join('')}</div>
      ${ui.planTab === 'compras' ? '<button class="btn primary" data-action="newWish">+ Planejar compra</button>' : ui.planTab === 'proximo' ? monthNav(ui.planMonth, 'planMonth') : ''}</div>${body}`;
  },

  guardado() {
    const cm = thisMonth();
    const monthSaved = S.tx.filter(t => t.potId && mkey(t.date) === cm).reduce((s, t) => s + (t.type === 'save' ? t.amount : -t.amount), 0);
    const savAcc = S.accounts.filter(a => SAVING_TYPES.includes(a.type));
    const moves = S.tx.filter(t => t.potId).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 10);
    return `
    <div class="toolbar"><div></div><button class="btn primary" data-action="newPot">+ Novo cofrinho</button></div>
    <div class="grid g4">
      ${kpi(`${icon('piggy', 15)} Total guardado`, money(savedTotal()), '', 'accent')}
      ${kpi('Em cofrinhos', money(potsTotal()), `${S.pots.length} cofrinho(s)`)}
      ${kpi('Poupança e investimentos', money(savingAccBalance()), `${savAcc.length} conta(s)`)}
      ${kpi('Guardado este mês', `<span class="${monthSaved >= 0 ? 'pos' : 'neg'}">${money(monthSaved)}</span>`)}
    </div>
    <div class="section">${secHead('Cofrinhos e metas')}
      ${S.pots.length ? `<div class="grid g3">${S.pots.map(potCard).join('')}</div>` : `<div class="card">${empty('🐷', 'Nenhum cofrinho ainda', 'Crie cofrinhos para separar dinheiro por objetivo: reserva de emergência, viagem, carro…', '<button class="btn primary" data-action="newPot">Criar cofrinho</button>')}</div>`}
    </div>
    ${savAcc.length ? `<div class="section card">${secHead('Contas de poupança e investimento')}<div class="list">${savAcc.map(a => row({ ic: a.type === 'poupanca' ? '🏦' : '📈', color: a.color, title: esc(a.name), sub: ACC_TYPES[a.type], amt: money(accBalance(a)), act: `data-action="editAccount" data-id="${a.id}"` })).join('')}</div></div>` : ''}
    ${moves.length ? `<div class="section card">${secHead('Últimas movimentações')}<div class="list">${moves.map(t => { const p = pot(t.potId); return row({ ic: esc(p?.icon || '🐷'), color: p?.color, title: esc(t.desc), sub: `${fdateFull(t.date)} · ${t.accountId ? esc(acc(t.accountId)?.name || '') : 'fora das contas'}`, amt: signed(t.amount, t.type === 'save' ? '+' : '-'), tone: t.type === 'save' ? 'pos' : 'neg', act: `data-action="editTx" data-id="${t.id}"` }); }).join('')}</div></div>` : ''}`;
  },

  fixas() {
    const cm = thisMonth(), occ = occurrences(cm);
    const groups = [
      ['Despesas fixas', r => r.type === 'expense' && !r.end && !r.cardId],
      ['Parcelamentos e financiamentos (boleto/débito)', r => r.type === 'expense' && r.end && !r.cardId],
      ['Assinaturas e cobranças no cartão', r => r.cardId],
      ['Receitas fixas', r => r.type === 'income'],
    ];
    const act = S.recurring.filter(r => !r.end || r.end >= cm);
    const fixedOut = act.filter(r => r.type === 'expense' && recActive(r, cm)).reduce((s, r) => s + r.amount, 0);
    const fixedIn = act.filter(r => r.type === 'income' && recActive(r, cm)).reduce((s, r) => s + r.amount, 0);
    const ended = S.recurring.filter(r => r.end && r.end < cm);
    return `
    <div class="toolbar"><div></div><div class="btns"><button class="btn" data-action="newRec" data-type="income">+ Receita fixa</button><button class="btn primary" data-action="newRec">+ Conta fixa / parcelamento</button></div></div>
    <div class="grid g4">
      ${kpi('Despesas fixas por mês', money(fixedOut))}
      ${kpi('Receitas fixas por mês', `<span class="pos">${money(fixedIn)}</span>`)}
      ${kpi('Comprometimento', fixedIn ? `${(fixedOut / fixedIn * 100).toFixed(0)}%` : '—', 'das receitas fixas')}
      ${kpi('Pendentes este mês', String(occ.filter(o => !o.done).length), money(occ.filter(o => !o.done && o.r.type === 'expense').reduce((s, o) => s + o.r.amount, 0)) + ' a pagar')}
    </div>
    ${act.length ? groups.map(([t, fn]) => { const list = act.filter(fn); if (!list.length) return ''; return `<div class="section card">${secHead(t, `<span class="muted">${money(list.reduce((s, r) => s + r.amount, 0))}/mês</span>`)}<div class="list">${list.map(r => recRow(r, cm, occ)).join('')}</div></div>`; }).join('') : `<div class="section card">${empty('🔁', 'Nenhuma conta fixa', 'Cadastre aluguel, internet, salário, financiamentos, carnês e assinaturas para nunca esquecer um vencimento.', '<button class="btn primary" data-action="newRec">Adicionar</button>')}</div>`}
    ${ended.length ? `<div class="section card">${secHead('Encerradas / quitadas')}<div class="list">${ended.map(r => row({ ic: '✔️', color: '#64748b', title: esc(r.desc), sub: `encerrou em ${mshort(r.end)}`, amt: money(r.amount), act: `data-action="editRec" data-id="${r.id}"` })).join('')}</div></div>` : ''}`;
  },

  orcamentos() {
    const m = ui.month, sp = spendByCat(m), b = S.budgets, ids = Object.keys(b);
    const totB = ids.reduce((s, k) => s + b[k], 0), totS = ids.reduce((s, k) => s + (sp[k] || 0), 0);
    const other = Object.entries(sp).filter(([k, v]) => !b[k] && v > 0).sort((a, b) => b[1] - a[1]);
    return `
    <div class="toolbar">${monthNav(m)}<button class="btn primary" data-action="budgets">Definir orçamentos</button></div>
    ${ids.length ? `<div class="grid g4">${kpi('Orçado', money(totB))}${kpi('Gasto nas categorias', money(totS), totB ? `${(totS / totB * 100).toFixed(0)}% do orçado` : '')}${kpi('Restante', `<span class="${totB - totS >= 0 ? 'pos' : 'neg'}">${money(totB - totS)}</span>`)}</div>
    <div class="section card">${ids.map(k => budgetLine(cat(k), sp[k] || 0, b[k])).join('')}</div>` : `<div class="card">${empty('🎯', 'Sem orçamentos definidos', 'Defina limites mensais por categoria e acompanhe se está dentro do planejado. Compras no cartão contam no mês da fatura.', '<button class="btn primary" data-action="budgets">Definir orçamentos</button>')}</div>`}
    ${other.length ? `<div class="section card">${secHead('Gastos sem orçamento')}<div class="list">${other.map(([k, v]) => { const c = cat(k); return row({ ic: esc(c.icon), color: c.color, title: esc(c.name), sub: 'sem limite definido', amt: money(v) }); }).join('')}</div></div>` : ''}`;
  },

  contas() {
    const avail = availableBalance();
    return `
    <div class="toolbar"><div></div><div class="btns"><button class="btn" data-action="newTx" data-type="transfer">${icon('swap', 16)} Transferir</button><button class="btn primary" data-action="newAccount">+ Nova conta</button></div></div>
    <div class="grid g4">${kpi('Saldo disponível', money(avail), '', 'accent')}${kpi('Poupança e investimentos', money(savingAccBalance()))}${kpi('Total em contas', money(avail + savingAccBalance()))}</div>
    <div class="section card">${S.accounts.length ? `<div class="list">${S.accounts.map(a => { const b = accBalance(a); return row({ ic: { corrente: '🏦', carteira: '👛', poupanca: '🐖', investimento: '📈', outro: '💼' }[a.type], color: a.color, title: esc(a.name), sub: ACC_TYPES[a.type], amt: money(b), tone: b < 0 ? 'neg' : '', act: `data-action="editAccount" data-id="${a.id}"` }); }).join('')}</div>` : empty('👛', 'Nenhuma conta', 'Adicione sua conta corrente, carteira, poupança ou investimentos.', '<button class="btn primary" data-action="newAccount">Adicionar conta</button>')}</div>`;
  },

  relatorios() {
    const m = ui.month, md = monthData(m), sp = spendByCat(m);
    const items = Object.entries(sp).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).map(([k, v]) => ({ label: cat(k).name, value: v, color: cat(k).color }));
    const hist = Array.from({ length: 6 }, (_, i) => { const k = addM(m, i - 5), d = monthData(k); return { k, d }; });
    const avgExp = hist.reduce((s, h) => s + h.d.totalExp, 0) / 6;
    const rate = md.totalInc ? (md.totalInc - md.totalExp) / md.totalInc * 100 : 0;
    return `
    <div class="toolbar">${monthNav(m)}<button class="btn" data-action="exportCSV">Exportar CSV</button></div>
    <div class="grid g4">
      ${kpi('Receitas', `<span class="pos">${money(md.totalInc)}</span>`)}
      ${kpi('Despesas totais', money(md.totalExp), 'conta + faturas do mês')}
      ${kpi('Sobra do mês', `<span class="${md.totalInc - md.totalExp >= 0 ? 'pos' : 'neg'}">${money(md.totalInc - md.totalExp)}</span>`, md.totalInc ? `Taxa de economia: ${rate.toFixed(0)}%` : '')}
      ${kpi('Média de gastos (6 meses)', money(Math.round(avgExp)))}
    </div>
    <div class="grid g2 section">
      <div class="card">${secHead('Gastos por categoria')}${donut(items)}</div>
      <div class="card">${secHead('Receitas x despesas (6 meses)')}${bars(hist.map(h => ({ label: mshort(h.k), values: [h.d.totalInc, h.d.totalExp] })), [{ name: 'Receitas', color: 'var(--pos)' }, { name: 'Despesas', color: 'var(--neg)' }])}</div>
    </div>
    <div class="section card">${secHead('Maiores gastos', `<div class="tabs">${[['mes', 'No mês'], ['3m', '3 meses'], ['ano', 'No ano']].map(([k, l]) => `<button class="${ui.topPeriod === k ? 'on' : ''}" data-action="topPeriod" data-p="${k}">${l}</button>`).join('')}</div>`)}${rankList(topExpenses(ui.topPeriod).slice(0, 15))}</div>`;
  },

  informais() {
    if (!S.informal.length) return `<div class="card">${empty('🤝', 'Contas e pagamentos informais', 'Registre dinheiro que você emprestou, fiado, divisão de contas com amigos e dívidas com a família. Acompanhe pagamentos parciais e cobre pelo WhatsApp.', '<button class="btn primary" data-action="newInformal">+ Adicionar</button>')}</div>`;
    const open = S.informal.filter(i => infLeft(i) > 0), done = S.informal.filter(i => infLeft(i) <= 0);
    const sumL = arr => arr.reduce((x, i) => x + infLeft(i), 0), byDue = (a, b) => (a.dueDate || '9').localeCompare(b.dueDate || '9');
    const rec = open.filter(i => i.kind === 'receber').sort(byDue), pay = open.filter(i => i.kind === 'pagar').sort(byDue);
    const late = open.filter(i => i.dueDate && i.dueDate < today()).length;
    return `
    <div class="toolbar"><div></div><button class="btn primary" data-action="newInformal">+ Nova conta informal</button></div>
    <div class="grid g4">${kpi('Me devem', `<span class="pos">${money(sumL(rec))}</span>`, `${rec.length} conta(s)`)}${kpi('Eu devo', `<span class="neg">${money(sumL(pay))}</span>`, `${pay.length} conta(s)`)}${kpi('Saldo informal', money(sumL(rec) - sumL(pay)))}${kpi('Atrasadas', String(late), late ? 'passaram da data combinada' : 'tudo em dia')}</div>
    <div class="grid g2 section">
      <div>${secHead('💚 Me devem')}${rec.length ? `<div class="stack">${rec.map(infCard).join('')}</div>` : `<div class="card">${empty('✅', 'Ninguém te deve', '')}</div>`}</div>
      <div>${secHead('🧾 Eu devo')}${pay.length ? `<div class="stack">${pay.map(infCard).join('')}</div>` : `<div class="card">${empty('🎉', 'Você não deve nada', '')}</div>`}</div>
    </div>
    ${done.length ? `<div class="section card">${secHead('Quitadas')}<div class="list">${done.map(i => row({ ic: '✔️', color: '#22c55e', title: `${esc(i.person)} — ${esc(i.desc)}`, sub: `${i.kind === 'receber' ? 'recebido' : 'pago'} · ${fdateFull(i.payments.at(-1)?.date || i.date)}`, amt: money(i.amount), act: `data-action="editInformal" data-id="${i.id}"` })).join('')}</div></div>` : ''}`;
  },

  historico() {
    const tabs = [['pagas', 'Contas pagas'], ['recebidas', 'Recebimentos'], ['atividades', 'Atividades']];
    const head = `<div class="toolbar"><div class="tabs" role="tablist">${tabs.map(([k, l]) => `<button role="tab" class="${ui.histTab === k ? 'on' : ''}" data-action="histTab" data-tab="${k}">${l}</button>`).join('')}</div>${ui.histTab === 'atividades' ? (S.log.length ? '<button class="btn ghost sm" data-action="clearLog">Limpar atividades</button>' : '') : monthNav(ui.month)}</div>`;
    if (ui.histTab === 'atividades') {
      if (!S.log.length) return head + `<div class="card">${empty('🕘', 'Nenhuma atividade ainda', 'Tudo o que você criar, editar, pagar ou excluir aparece aqui, com data e hora.')}</div>`;
      const KI = { form: ['✏️', '#3b82f6'], pay: ['✅', '#22c55e'], unpay: ['↩️', '#f59e0b'], del: ['🗑️', '#ef4444'], skip: ['⏭️', '#64748b'], sys: ['⚙️', '#64748b'] };
      let html = '', last = '';
      for (const l of S.log.slice(0, 300)) {
        const d = new Date(l.at), day = iso(d);
        if (day !== last) { html += `<div class="day-head">${dayLabel(day)}</div>`; last = day; }
        const [ic, c] = KI[l.kind] || KI.form;
        html += `<div class="row"><div class="time">${hhmm(d)}</div><div class="ic" style="--c:${c}">${ic}</div><div class="grow"><div class="t">${esc(l.text)}</div></div>${l.amount ? `<div class="amt">${money(l.amount)}</div>` : ''}</div>`;
      }
      return head + `<div class="card"><div class="list">${html}</div>${S.log.length > 300 ? '<p class="muted" style="font-size:12.5px">Mostrando as 300 atividades mais recentes.</p>' : ''}</div>`;
    }
    const rec = ui.histTab === 'recebidas', items = paidItems(ui.month, rec);
    const total = items.reduce((x, i) => x + i.amount, 0), big = items.reduce((a, x) => !a || x.amount > a.amount ? x : a, null);
    return head + `<div class="grid g4">${kpi(rec ? 'Total recebido' : 'Total pago', `<span class="${rec ? 'pos' : ''}">${money(total)}</span>`, mlabel(ui.month))}${kpi(rec ? 'Recebimentos' : 'Contas pagas', String(items.length))}${kpi(rec ? 'Maior recebimento' : 'Maior pagamento', big ? money(big.amount) : '—', big ? esc(big.desc) : '')}</div>
      <div class="section card">${items.length ? `<div class="list">${items.map(x => histRow(x, rec)).join('')}</div>` : empty(rec ? '💰' : '🧾', rec ? 'Nada recebido' : 'Nenhuma conta paga', `Nada registrado em ${mlabel(ui.month)}.`)}</div>`;
  },

  ajustes() {
    const s = S.settings;
    return `
    <div class="grid g2">
      <div class="card pad-lg"><div class="card-head"><h3>Perfil e aparência</h3></div>
        <div class="kv"><span>Nome</span><strong>${esc(s.name) || '—'}</strong></div>
        <div class="btns" style="margin:8px 0 14px"><button class="btn sm" data-action="profile">Editar nome</button></div>
        <div class="kv"><span>Tema</span><strong>${s.theme === 'light' ? 'Claro' : 'Escuro'}</strong></div>
        <div class="btns" style="margin-top:8px"><button class="btn sm" data-action="toggleTheme">Alternar tema</button><button class="btn sm" data-action="toggleHide">${s.hide ? 'Mostrar valores' : 'Ocultar valores'}</button></div>
      </div>
      <div class="card pad-lg"><div class="card-head"><h3>Privacidade e segurança</h3></div>
        <p class="muted" style="margin-top:0;font-size:14px">Seus dados ficam salvos apenas neste aparelho/navegador. Nada é enviado para servidores.</p>
        <div class="kv"><span>Bloqueio por PIN</span><strong>${s.pin ? '<span class="pos">Ativado</span>' : 'Desativado'}</strong></div>
        <div class="btns" style="margin-top:8px"><button class="btn sm" data-action="setPin">${s.pin ? 'Alterar PIN' : 'Ativar PIN'}</button>${s.pin ? '<button class="btn sm" data-action="removePin">Remover PIN</button><button class="btn sm" data-action="lockNow">Bloquear agora</button>' : ''}</div>
      </div>
      <div class="card pad-lg"><div class="card-head"><h3>🔔 Lembretes de contas</h3></div>
        <div class="kv"><span>Seu WhatsApp</span><strong>${s.phone ? esc(fmtPhone(s.phone)) : '<span class="muted">não cadastrado</span>'}</strong></div>
        <div class="kv"><span>Avisar com antecedência</span><strong>${s.remindDays} dia(s)</strong></div>
        <div class="kv"><span>Notificações no aparelho</span><strong>${s.notify && notifOK() ? '<span class="pos">Ativadas</span>' : 'Desativadas'}</strong></div>
        <div class="btns" style="margin-top:10px"><button class="btn primary sm" data-action="reminders">${s.phone ? 'Alterar número / dias' : 'Cadastrar número'}</button><a class="btn wa sm" href="${esc(waLink(s.phone, dueSoon().length ? reminderText(dueSoon()) : '✅ Dinheirado: lembretes de contas configurados!'))}" target="_blank" rel="noopener noreferrer">${icon('wa', 14)} Enviar lembrete agora</a><button class="btn sm" data-action="toggleNotify">${s.notify && notifOK() ? 'Desativar notificações' : 'Ativar notificações'}</button><button class="btn sm" data-action="exportICS">${icon('cal', 14)} Exportar para calendário</button></div>
        <p class="muted" style="font-size:12.5px;margin-bottom:0">O WhatsApp abre com a mensagem pronta: é só tocar em enviar. As notificações aparecem ao abrir o app. Para alertas automáticos com o app fechado, use <b>Exportar para calendário</b>: cada conta vira um evento com alarme no seu calendário (Google, iPhone, Outlook).</p>
      </div>
      <div class="card pad-lg"><div class="card-head"><h3>Backup e dados</h3></div>
        <p class="muted" style="margin-top:0;font-size:14px">Faça backup regularmente para não perder nada e para levar seus dados para outro aparelho (celular ↔ computador).</p>
        <div class="btns"><button class="btn primary sm" data-action="exportJSON">Baixar backup</button><button class="btn sm" data-action="importJSON">Restaurar backup</button><button class="btn sm" data-action="exportCSV">Exportar CSV (Excel)</button></div>
        <div class="divider"></div>
        <div class="btns"><button class="btn sm" data-action="demo">Carregar dados de exemplo</button><button class="btn sm danger" data-action="reset">Apagar todos os dados</button></div>
      </div>
      <div class="card pad-lg"><div class="card-head"><h3>Instalar no celular / computador</h3></div>
        <p class="muted" style="margin-top:0;font-size:14px"><b>Android/Chrome/Edge:</b> menu ⋮ → “Instalar app” ou “Adicionar à tela inicial”.<br><b>iPhone (Safari):</b> botão Compartilhar → “Adicionar à Tela de Início”.<br><b>PC:</b> ícone de instalar na barra de endereço.</p>
        <button class="btn sm" data-action="install" ${deferredPrompt ? '' : 'hidden'}>Instalar agora</button>
        <p class="muted" style="font-size:12px;margin-bottom:0">Dinheirado v${APP_VERSION} · funciona offline</p>
      </div>
    </div>
    <div class="section card">${secHead('Categorias', '<button class="btn sm" data-action="newCat">+ Nova categoria</button>')}
      <div class="grid g3" style="gap:4px 14px">${['expense', 'income'].map(k => `<div><div class="day-head">${k === 'expense' ? 'Despesas' : 'Receitas'}</div><div class="list">${S.categories.filter(c => c.kind === k).map(c => row({ ic: esc(c.icon), color: c.color, title: esc(c.name), sub: S.budgets[c.id] ? `orçamento ${money(S.budgets[c.id])}` : '', amt: '', act: `data-action="editCat" data-id="${c.id}"` })).join('')}</div></div>`).join('')}</div>
    </div>`;
  },
};

/* Sub-views e peças */
function ccTile(c, big) {
  const used = cardUsed(c), iv = dueInvoice(c), [st] = STATUS[iv.status];
  const pct = c.limit ? used / c.limit * 100 : 0;
  return `<div class="cc${big ? ' big' : ''}" style="--c:${col(c.color)}" ${big ? '' : `data-action="nav" data-to="cartao/${c.id}" role="button" tabindex="0"`}>
    <div class="cc-top"><span>${esc(c.name)}</span><span class="cc-chip"></span></div>
    <div class="cc-lbl">Fatura de ${mshort(iv.key)} · ${st} · vence ${fdate(iv.due)}</div>
    <div class="cc-val">${money(iv.remaining || iv.total)}</div>
    <div class="cc-bar"><i style="width:${clamp(pct, 0, 100).toFixed(1)}%"></i></div>
    <div class="cc-foot"><span>Disponível ${money(c.limit - used)}</span><span>de ${money(c.limit)}</span></div>
  </div>`;
}
function budgetLine(c, spent, lim) {
  const pct = lim ? spent / lim * 100 : 0;
  return `<div style="margin:12px 0"><div class="kv" style="padding:0 0 6px"><span>${esc(c.icon)} ${esc(c.name)}</span><strong>${money(spent)} <span class="muted" style="font-weight:400">/ ${money(lim)}</span></strong></div>${progress(pct, c.color, pct > 100 ? 'over' : pct > 85 ? 'warn' : '')}<div style="font-size:12px;margin-top:4px" class="${pct > 100 ? 'neg' : 'muted'}">${pct > 100 ? `Estourou em ${money(spent - lim)}` : `Resta ${money(lim - spent)} · ${pct.toFixed(0)}%`}</div></div>`;
}
function potCard(p) {
  const b = potBalance(p), pct = p.goal ? b / p.goal * 100 : 0;
  let plan = '';
  if (p.goal && b < p.goal) {
    if (p.deadline) { const mm = Math.max(1, monthDiff(thisMonth(), mkey(p.deadline))); plan = `Guarde <b>${money(Math.ceil((p.goal - b) / mm))}/mês</b> por ${mm} ${mm > 1 ? 'meses' : 'mês'} para atingir até ${fdateFull(p.deadline)}.`; }
    else plan = `Faltam <b>${money(p.goal - b)}</b> para a meta.`;
  } else if (p.goal) plan = '<span class="ok">Meta atingida! 🎉</span>';
  return `<div class="card">
    <div class="pot-head"><div class="ic" style="--c:${col(p.color)}">${esc(p.icon)}</div><div class="grow"><h3>${esc(p.name)}</h3><div class="muted" style="font-size:12.5px">${p.goal ? `Meta ${money(p.goal)}` : 'Sem meta'}${p.deadline ? ` · até ${fdateFull(p.deadline)}` : ''}</div></div><button class="icon-btn" data-action="editPot" data-id="${p.id}" aria-label="Editar cofrinho">${icon('more', 18)}</button></div>
    <div class="big-num">${money(b)}</div>
    ${p.goal ? `<div style="margin:8px 0 4px">${progress(pct, p.color)}</div><div class="muted" style="font-size:12.5px">${pct.toFixed(0)}% da meta</div>` : ''}
    ${plan ? `<p style="font-size:13.5px;margin:10px 0 0">${plan}</p>` : ''}
    <div class="btns" style="margin-top:12px"><button class="btn primary sm" data-action="potMove" data-id="${p.id}" data-kind="save">${icon('up', 14)} Guardar</button><button class="btn sm" data-action="potMove" data-id="${p.id}" data-kind="withdraw">${icon('down', 14)} Retirar</button></div>
  </div>`;
}
function recRow(r, cm, occ) {
  const o = occ.find(x => x.r === r), isCard = !!r.cardId, c = cat(r.category);
  const idx = r.end ? recIndex(r, cm) : null;
  const where = isCard ? `💳 ${esc(card(r.cardId)?.name || '')}` : esc(acc(r.accountId)?.name || '');
  let status = '';
  if (r.start > cm) status = pill(`começa ${mshort(r.start)}`, 'info');
  else if (!isCard && o) status = o.done ? pill(r.type === 'income' ? 'recebido' : 'pago', 'pos') : `<button class="btn sm ${r.type === 'income' ? '' : 'primary'}" data-action="payOcc" data-id="${r.id}" data-m="${cm}">${r.type === 'income' ? 'Receber' : 'Pagar'}</button>`;
  else if ((r.skip || []).includes(cm)) status = pill('pulado');
  return row({
    ic: esc(c.icon), color: c.color, title: esc(r.desc),
    sub: `dia ${r.day} · ${where}${idx && r.start <= cm ? ` · parcela <b>${idx.i}/${idx.n}</b> · termina ${mshort(r.end)}` : ''}`,
    amt: `${r.type === 'income' ? '<span class="pos">' + money(r.amount) + '</span>' : money(r.amount)}${idx && r.start <= cm ? `<small>restam ${money(r.amount * (idx.n - idx.i + 1))}</small>` : ''}`,
    act: `data-action="editRec" data-id="${r.id}"`, extra: `<div class="ra">${status}</div>`,
  });
}

function txListHTML() {
  const m = ui.month, f = ui.f, q = f.q.toLowerCase();
  const items = [];
  for (const t of S.tx) if (mkey(t.date) === m) items.push({ k: 'tx', date: t.date, x: t });
  for (const p of S.purchases) if (mkey(p.date) === m) items.push({ k: 'p', date: p.date, x: p });
  for (const o of occurrences(m)) if (!o.done) items.push({ k: 'o', date: o.date, x: o });
  const pass = it => {
    const x = it.x, r = it.k === 'o' ? x.r : x;
    const type = it.k === 'p' ? 'card' : it.k === 'o' ? r.type : x.type;
    if (f.type) {
      if (f.type === 'pending') { if (!(it.k === 'o' || (it.k === 'tx' && !x.paid))) return false; }
      else if (f.type === 'pot') { if (!['save', 'withdraw'].includes(type)) return false; }
      else if (f.type !== type) return false;
    }
    if (f.src) {
      const [kind, id] = f.src.split(':');
      if (kind === 'a' && r.accountId !== id && r.toAccountId !== id) return false;
      if (kind === 'c' && r.cardId !== id) return false;
    }
    if (f.cat && r.category !== f.cat) return false;
    if (q && !`${r.desc || ''} ${r.notes || ''}`.toLowerCase().includes(q)) return false;
    return true;
  };
  const list = items.filter(pass).sort((a, b) => b.date.localeCompare(a.date) || (a.k === 'o') - (b.k === 'o'));
  if (!list.length) return empty('🧾', 'Nada por aqui', items.length ? 'Nenhum lançamento corresponde aos filtros.' : `Nenhum lançamento em ${mlabel(m)}.`, '<button class="btn primary" data-action="quickAdd">+ Novo lançamento</button>');
  let html = '', last = '';
  for (const it of list) {
    if (it.date !== last) { html += `<div class="day-head">${dayLabel(it.date)}</div>`; last = it.date; }
    html += itemRow(it);
  }
  return `<div class="list">${html}</div>`;
}
function itemRow(it) {
  const x = it.x;
  if (it.k === 'p') {
    const c = cat(x.category), cd = card(x.cardId);
    return row({ ic: esc(c.icon), color: c.color, title: esc(x.desc), sub: `💳 ${esc(cd?.name || 'Cartão')} · ${esc(c.name)} · ${x.n > 1 ? `${x.n}x de ${money(instAmount(x, 1))}` : 'à vista'} · paga em ${cd ? fdateFull(invoiceDates(cd, x.firstKey).due) : mshort(x.firstKey)} (fatura)`, amt: x.total < 0 ? signed(x.total, '+') : signed(x.total, '-'), tone: x.total < 0 ? 'pos' : '', act: `data-action="editPurchase" data-id="${x.id}"` });
  }
  if (it.k === 'o') {
    const r = x.r, c = cat(r.category);
    return row({ ic: esc(c.icon), color: c.color, title: esc(r.desc), sub: `${esc(acc(r.accountId)?.name || '')} · ${x.n ? `parcela ${x.i}/${x.n}` : 'fixa'} · ${x.date < today() ? '<span class="neg">atrasada</span>' : 'pendente'}`, amt: signed(r.amount, r.type === 'income' ? '+' : '-'), tone: r.type === 'income' ? 'pos' : '', act: `data-action="editRec" data-id="${r.id}"`, extra: `<button class="btn sm" data-action="payOcc" data-id="${r.id}" data-m="${x.m}">${r.type === 'income' ? 'Receber' : 'Pagar'}</button>` });
  }
  const t = x, a = acc(t.accountId)?.name || '';
  const map = {
    income: () => ({ ic: esc(cat(t.category).icon), color: cat(t.category).color, sub: `${esc(a)} · ${esc(cat(t.category).name)}`, sign: '+', tone: 'pos' }),
    expense: () => ({ ic: esc(cat(t.category).icon), color: cat(t.category).color, sub: `${esc(a)} · ${esc(cat(t.category).name)}`, sign: '-', tone: '' }),
    transfer: () => ({ ic: '⇄', color: '#64748b', sub: `${esc(a)} → ${esc(acc(t.toAccountId)?.name || '')}`, sign: '', tone: 'muted' }),
    invoice: () => ({ ic: '💳', color: card(t.cardId)?.color || '#64748b', sub: `${esc(a)} · pagamento de fatura`, sign: '-', tone: '' }),
    save: () => ({ ic: esc(pot(t.potId)?.icon || '🐷'), color: pot(t.potId)?.color || '#22c55e', sub: `${t.accountId ? esc(a) : 'fora das contas'} → cofrinho`, sign: '-', tone: '' }),
    withdraw: () => ({ ic: esc(pot(t.potId)?.icon || '🐷'), color: pot(t.potId)?.color || '#22c55e', sub: `cofrinho → ${t.accountId ? esc(a) : 'fora das contas'}`, sign: '+', tone: 'pos' }),
  };
  const d = (map[t.type] || map.expense)();
  const occ = t.recurringId ? byId(S.recurring, t.recurringId) : null;
  const tag = occ?.end ? ` · parcela ${monthDiff(occ.start, t.occ) + 1}/${monthDiff(occ.start, occ.end) + 1}` : occ ? ' · fixa' : '';
  const due = txDue(t), late = !t.paid && due < today();
  const dateInfo = ['income', 'expense'].includes(t.type) ? (t.paid ? (due !== t.date ? ` · ${t.type === 'income' ? 'recebido' : 'pago'} em ${fdate(due)}` : '') : ` · <span class="${late ? 'neg' : 'warn'}">${late ? 'atrasado desde' : 'vence'} ${fdate(due)}</span>`) : '';
  return row({ ic: d.ic, color: d.color, title: esc(t.desc), sub: d.sub + tag + dateInfo, amt: signed(t.amount, d.sign), tone: t.paid ? d.tone : 'muted', act: `data-action="editTx" data-id="${t.id}"`, extra: t.paid ? '' : `<button class="btn sm" data-action="payTx" data-id="${t.id}">${t.type === 'income' ? 'Receber' : 'Pagar'}</button>` });
}

function planNextMonth() {
  const m = ui.planMonth, cm = thisMonth();
  const invs = S.cards.map(c => ({ c, iv: invoice(c, m) })).filter(x => x.iv.total || x.iv.paid);
  const occ = occurrences(m), pend = S.tx.filter(t => mkey(t.date) === m && !t.paid && (t.type === 'income' || t.type === 'expense'));
  const outOcc = occ.filter(o => o.r.type === 'expense'), inOcc = occ.filter(o => o.r.type === 'income');
  const sum = (arr, f) => arr.reduce((s, x) => s + f(x), 0);
  const toPay = sum(invs, x => x.iv.remaining) + sum(outOcc.filter(o => !o.done), o => o.r.amount) + sum(pend.filter(t => t.type === 'expense'), t => t.amount);
  const toRec = sum(inOcc.filter(o => !o.done), o => o.r.amount) + sum(pend.filter(t => t.type === 'income'), t => t.amount);
  const diff = monthDiff(cm, m);
  const proj = diff >= 0 ? projection(diff + 1)[diff] : null;
  const ending = [];
  for (const { c, iv } of invs) for (const it of iv.items) if (it.n > 1 && it.i === it.n) ending.push({ desc: it.desc, amount: it.amount, where: c.name });
  for (const o of outOcc) if (o.n && o.i === o.n) ending.push({ desc: o.r.desc, amount: o.r.amount, where: acc(o.r.accountId)?.name || '' });
  return `
    <div class="grid g4">
      ${kpi('Total a pagar', `<span class="neg">${money(toPay)}</span>`, 'faturas + contas + agendados')}
      ${kpi('A receber', `<span class="pos">${money(toRec)}</span>`)}
      ${kpi('Parcelas de cartão', money(sum(invs, x => x.iv.total)), `${invs.length} fatura(s)`)}
      ${kpi('Saldo previsto ao fim do mês', proj ? `<span class="${proj.bal >= 0 ? 'pos' : 'neg'}">${money(proj.bal)}</span>` : '—', proj ? 'considerando tudo que está registrado' : 'mês passado')}
    </div>
    ${ending.length ? `<div class="section card" style="border-color:color-mix(in srgb,var(--pos) 40%,var(--line))">${secHead('🎉 Parcelas que terminam neste mês', `<span class="pos">libera ${money(sum(ending, e => e.amount))}/mês</span>`)}<div class="list">${ending.map(e => row({ ic: '🏁', color: '#22c55e', title: esc(e.desc), sub: esc(e.where), amt: money(e.amount) })).join('')}</div></div>` : ''}
    <div class="section">${secHead(`Faturas de cartão que vencem em ${mlabel(m)}`)}
      ${invs.length ? `<div class="grid g2">${invs.map(({ c, iv }) => { const [st, tone] = STATUS[iv.status]; return `<div class="card"><div class="card-head"><h3><span style="color:${col(c.color)}">●</span> ${esc(c.name)}</h3><div class="ra">${pill(st, tone)}<strong>${money(iv.total)}</strong></div></div><div class="muted" style="font-size:12.5px;margin-bottom:6px">Fecha ${fdate(iv.close)} · vence ${fdate(iv.due)}${iv.paid ? ` · pago ${money(iv.paid)}` : ''}</div><div class="list">${iv.items.map(it => row({ ic: esc(cat(it.category).icon), color: cat(it.category).color, title: esc(it.desc), sub: it.n > 1 ? `parcela <b>${it.i}/${it.n}</b>${it.i === it.n ? ' · <span class="pos">última!</span>' : ''}` : it.kind === 'r' ? 'assinatura' : 'à vista', amt: money(it.amount) })).join('')}</div>${iv.remaining ? `<button class="btn sm primary" style="margin-top:10px" data-action="payInvoice" data-id="${c.id}" data-m="${m}">Pagar fatura</button>` : ''}</div>`; }).join('')}</div>` : `<div class="card">${empty('💳', 'Nenhuma fatura', 'Sem parcelas ou compras de cartão para este mês.')}</div>`}
    </div>
    <div class="grid g2 section">
      <div class="card">${secHead('Contas fixas e parcelamentos', `<span class="muted">${money(sum(outOcc, o => o.r.amount))}</span>`)}${outOcc.length || pend.some(t => t.type === 'expense') ? `<div class="list">${outOcc.map(o => row({ ic: esc(cat(o.r.category).icon), color: cat(o.r.category).color, title: esc(o.r.desc), sub: `${dayLabel(o.date)}${o.n ? ` · parcela ${o.i}/${o.n}` : ''}`, amt: money(o.r.amount), act: `data-action="editRec" data-id="${o.r.id}"`, extra: o.done ? pill('pago', 'pos') : `<button class="btn sm" data-action="payOcc" data-id="${o.r.id}" data-m="${m}">Pagar</button>` })).join('')}${pend.filter(t => t.type === 'expense').map(t => itemRow({ k: 'tx', x: t })).join('')}</div>` : empty('🔁', 'Nada previsto', 'Nenhuma conta fixa para este mês.', '<button class="btn sm" data-action="newRec">Adicionar conta fixa</button>')}</div>
      <div class="card">${secHead('Receitas previstas', `<span class="pos">${money(sum(inOcc, o => o.r.amount))}</span>`)}${inOcc.length || pend.some(t => t.type === 'income') ? `<div class="list">${inOcc.map(o => row({ ic: esc(cat(o.r.category).icon), color: cat(o.r.category).color, title: esc(o.r.desc), sub: dayLabel(o.date), amt: money(o.r.amount), tone: 'pos', act: `data-action="editRec" data-id="${o.r.id}"`, extra: o.done ? pill('recebido', 'pos') : `<button class="btn sm" data-action="payOcc" data-id="${o.r.id}" data-m="${m}">Receber</button>` })).join('')}${pend.filter(t => t.type === 'income').map(t => itemRow({ k: 'tx', x: t })).join('')}</div>` : empty('💼', 'Sem receitas previstas', 'Cadastre seu salário como receita fixa.', '<button class="btn sm" data-action="newRec" data-type="income">Adicionar receita fixa</button>')}</div>
    </div>`;
}
function wishPlan(w, pmap) {
  const p = w.potId && pot(w.potId), saved = p ? Math.max(0, potBalance(p)) : 0;
  const remaining = Math.max(0, w.price - saved);
  const months = w.target ? Math.max(1, monthDiff(thisMonth(), mkey(w.target))) : null;
  const res = { saved, remaining, months, perMonth: months ? Math.ceil(remaining / months) : null, pct: w.price ? saved / w.price * 100 : 0, p };
  if (w.method === 'cartao' && card(w.cardId)) {
    const c = card(w.cardId), date = w.target && w.target > today() ? w.target : today();
    const first = invoiceKeyFor(c, date), n = Math.max(1, w.n || 1), inst = Math.ceil(w.price / n);
    const avail = c.limit - cardUsed(c);
    const rows = Array.from({ length: Math.min(n, 4) }, (_, i) => { const k = addM(first, i), cur = invoice(c, k).total; return { k, cur, after: cur + inst }; });
    res.sim = { c, first, n, inst, avail, fits: avail >= w.price, rows, bal: pmap[first] != null ? pmap[first] - inst : null };
  } else {
    const k = w.target ? mkey(w.target) : thisMonth();
    res.cash = pmap[k] != null ? pmap[k] - remaining : null; res.cashKey = k;
  }
  return res;
}
function planWishes() {
  const open = S.wishes.filter(w => !w.bought).sort((a, b) => (PRIO[a.priority]?.[2] ?? 1) - (PRIO[b.priority]?.[2] ?? 1) || (a.target || '9').localeCompare(b.target || '9'));
  const bought = S.wishes.filter(w => w.bought).sort((a, b) => b.bought.localeCompare(a.bought));
  if (!S.wishes.length) return `<div class="card">${empty('🎯', 'Planeje suas próximas compras', 'Cadastre o que você quer comprar e veja quanto guardar por mês, o impacto nas faturas do cartão e se cabe no seu orçamento.', '<button class="btn primary" data-action="newWish">Planejar compra</button>')}</div>`;
  const pmap = Object.fromEntries(projection(36).map(x => [x.m, x.bal]));
  const total = open.reduce((s, w) => s + w.price, 0), perMonth = open.reduce((s, w) => s + (wishPlan(w, pmap).perMonth || 0), 0);
  return `
    <div class="grid g4">${kpi('Compras planejadas', String(open.length))}${kpi('Valor total', money(total))}${kpi('Guardar por mês', money(perMonth), 'para cumprir os prazos')}</div>
    <div class="grid g2 section">${open.map(w => {
      const pl = wishPlan(w, pmap), [pl1, pl2] = PRIO[w.priority] || PRIO.media;
      const s = pl.sim;
      return `<div class="card wish">
        <div class="wish-head"><div class="grow"><h3>${esc(w.name)}</h3><div class="ra" style="margin-top:6px;flex-wrap:wrap">${pill('Prioridade ' + pl1.toLowerCase(), pl2)}${w.target ? pill(`${icon('cal', 12)} ${fdateFull(w.target)}`, 'info') : ''}${pill(w.method === 'cartao' ? `💳 ${w.n}x` : 'à vista')}</div></div><div class="big-num">${money(w.price)}</div></div>
        ${pl.p ? `${progress(pl.pct, pl.p.color)}<div class="muted" style="font-size:12.5px;margin-top:4px">${esc(pl.p.icon)} ${money(pl.saved)} guardados · ${pl.pct.toFixed(0)}%</div>` : ''}
        <div class="lines">
          ${pl.remaining > 0 && pl.months ? `<div>💡 Guarde <b>${money(pl.perMonth)}/mês</b> por ${pl.months} ${pl.months > 1 ? 'meses' : 'mês'} para comprar à vista na data.</div>` : pl.remaining <= 0 ? '<div class="ok">✓ Você já tem o valor guardado!</div>' : `<div>Faltam <b>${money(pl.remaining)}</b>. Defina uma data para calcular quanto guardar por mês.</div>`}
          ${s ? `<div>No <b>${esc(s.c.name)}</b>: ${s.n}x de <b>${money(s.inst)}</b> a partir da fatura de ${mshort(s.first)}${s.n > 1 ? ` até ${mshort(addM(s.first, s.n - 1))}` : ''}.</div>
            <div>Limite disponível hoje: ${money(s.avail)} — ${s.fits ? '<span class="ok">cabe no limite ✓</span>' : '<span class="bad">limite insuficiente ✗</span>'}</div>
            ${s.bal != null ? `<div>Saldo previsto em ${mshort(s.first)} após a parcela: <span class="${s.bal >= 0 ? 'ok' : 'bad'}">${money(s.bal)}</span></div>` : ''}
            <div class="sim"><b>Impacto nas faturas</b><table>${s.rows.map(r => `<tr><td>${mshort(r.k)}</td><td class="muted">${money(r.cur)} →</td><td><b>${money(r.after)}</b></td></tr>`).join('')}</table></div>`
          : pl.cash != null ? `<div>Saldo disponível previsto em ${mshort(pl.cashKey)} após a compra: <span class="${pl.cash >= 0 ? 'ok' : 'bad'}">${money(pl.cash)}</span> ${pl.cash >= 0 ? '— cabe no orçamento ✓' : '— ainda não cabe ✗'}</div>` : ''}
          ${w.link ? `<div><a href="${esc(w.link)}" target="_blank" rel="noopener noreferrer nofollow" class="link">Ver produto ↗</a></div>` : ''}
          ${w.notes ? `<div class="muted">${esc(w.notes)}</div>` : ''}
        </div>
        <div class="btns">${pl.p ? `<button class="btn sm" data-action="potMove" data-id="${pl.p.id}" data-kind="save" ${pl.perMonth ? `data-preset="${pl.perMonth}"` : ''}>${icon('piggy', 14)} Guardar</button>` : ''}<button class="btn primary sm" data-action="buyWish" data-id="${w.id}">${icon('bag', 14)} Comprar</button><button class="btn ghost sm" data-action="editWish" data-id="${w.id}">Editar</button></div>
      </div>`;
    }).join('') || `<div class="card">${empty('✅', 'Tudo comprado!', 'Nenhuma compra pendente.')}</div>`}</div>
    ${bought.length ? `<div class="section card">${secHead('Já compradas')}<div class="list">${bought.map(w => row({ ic: '🛍️', color: '#22c55e', title: esc(w.name), sub: `comprado em ${fdateFull(w.bought)}`, amt: money(w.price), act: `data-action="editWish" data-id="${w.id}"` })).join('')}</div></div>` : ''}`;
}
function planProjection() {
  const pr = projection(12), neg = pr.find(p => p.bal < 0);
  return `
    ${neg ? `<div class="card" style="border-color:color-mix(in srgb,var(--neg) 45%,var(--line));margin-bottom:14px">⚠️ <b>Atenção:</b> pelo que está registrado, seu saldo fica negativo em <b>${mlabel(neg.m)}</b> (${money(neg.bal)}). Reveja gastos ou parcelamentos.</div>` : `<div class="card" style="border-color:color-mix(in srgb,var(--pos) 40%,var(--line));margin-bottom:14px">✅ Seu saldo previsto se mantém positivo nos próximos 12 meses.</div>`}
    <div class="card">${secHead('Saldo disponível previsto')}${bars(pr.map(p => ({ label: mshort(p.m), values: [p.bal] })), [{ name: 'Saldo', color: 'sign' }])}</div>
    <div class="card section"><div class="table-wrap"><table class="t"><thead><tr><th>Mês</th><th class="r">Entradas</th><th class="r">Contas e despesas</th><th class="r">Faturas</th><th class="r">Saldo no fim</th></tr></thead><tbody>
      ${pr.map(p => `<tr><td style="text-transform:capitalize">${mlabel(p.m)}</td><td class="r pos">${money(p.inn)}</td><td class="r">${money(p.out)}</td><td class="r">${money(p.inv)}</td><td class="r"><b class="${p.bal >= 0 ? 'pos' : 'neg'}">${money(p.bal)}</b></td></tr>`).join('')}
    </tbody></table></div><p class="muted" style="font-size:12.5px;margin-bottom:0">A projeção parte do saldo disponível atual e considera receitas e contas fixas, parcelamentos, lançamentos agendados e faturas de cartão ainda não pagas. Gastos variáveis futuros não registrados não entram.</p></div>`;
}

/* ===================== Render / navegação ===================== */
const ROUTES = [
  ['inicio', 'Início', 'home'], ['lancamentos', 'Lançamentos', 'list'], ['cartoes', 'Cartões', 'card'], ['planejamento', 'Planejamento', 'target'],
  ['guardado', 'Guardado', 'piggy'], ['fixas', 'Fixas e parcelas', 'repeat'], ['informais', 'Informais', 'users'], ['orcamentos', 'Orçamentos', 'pie'],
  ['contas', 'Contas', 'wallet'], ['historico', 'Histórico', 'clock'], ['relatorios', 'Relatórios', 'chart'], ['ajustes', 'Ajustes', 'gear'],
];
const BOTTOM = ['inicio', 'lancamentos', 'cartoes', 'planejamento'];
let paintTimer = 0;
function render() {
  const [r, arg] = (location.hash.replace(/^#\/?/, '') || 'inicio').split('/');
  ui.route = VIEWS[r] ? r : 'inicio'; ui.arg = arg ? decodeURIComponent(arg) : null;
  const navRoute = ui.route === 'cartao' ? 'cartoes' : ui.route;
  const def = ROUTES.find(x => x[0] === ui.route);
  const title = ui.route === 'cartao' ? (card(ui.arg)?.name || 'Cartão') : def ? def[1] : 'Dinheirado';
  $('#title').textContent = ui.route === 'inicio' ? 'Dinheirado' : title;
  document.title = ui.route === 'inicio' ? 'Dinheirado' : `${title} · Dinheirado`;
  const view = $('#view'), changed = ui.lastRoute !== location.hash, first = ui.lastRoute === null;
  ui.lastRoute = location.hash;
  clearTimeout(paintTimer);
  const paint = () => {
    view.innerHTML = VIEWS[ui.route]();
    if (changed) { view.classList.remove('enter'); void view.offsetWidth; view.classList.add('enter'); countUp(view); }
  };
  if (changed && !first) { view.classList.remove('enter'); view.innerHTML = skeleton(); window.scrollTo(0, 0); paintTimer = setTimeout(paint, 110); }
  else { if (changed) window.scrollTo(0, 0); paint(); }
  $('#sidenav').innerHTML = ROUTES.map(([id, t, ic]) => `<a href="#/${id}" class="${navRoute === id ? 'on' : ''}"${navRoute === id ? ' aria-current="page"' : ''}>${icon(ic)}${t}</a>`).join('');
  $('#bottomnav').innerHTML = BOTTOM.map(id => { const [, t, ic] = ROUTES.find(x => x[0] === id); return `<a href="#/${id}" class="${navRoute === id ? 'on' : ''}">${icon(ic, 22)}<span>${t === 'Planejamento' ? 'Planejar' : t}</span></a>`; }).join('') + `<button data-action="more" class="${BOTTOM.includes(navRoute) ? '' : 'on'}">${icon('more', 22)}<span>Mais</span></button>`;
  $('#eyeBtn').innerHTML = icon(S.settings.hide ? 'eyeOff' : 'eye', 18);
  $('#eyeBtn').setAttribute('aria-label', S.settings.hide ? 'Mostrar valores' : 'Ocultar valores');
  $('#themeBtn').innerHTML = icon(S.settings.theme === 'light' ? 'moon' : 'sun', 18);
  $('#installBtn').hidden = !deferredPrompt;
}
function applyTheme() {
  document.documentElement.dataset.theme = S.settings.theme;
  $('meta[name=theme-color]').setAttribute('content', S.settings.theme === 'light' ? '#f3f6f4' : '#0a0e0d');
}
function refreshTxList() { const el = $('#txlist'); if (el) el.innerHTML = txListHTML(); }

/* ===================== Ações ===================== */
const A = {
  nav: d => { location.hash = '#/' + d.to; },
  closeModal,
  quickAdd() {
    const opts = [
      ['newTx', 'expense', '🧾', 'Despesa', 'Gasto pago com conta/dinheiro'], ['newTx', 'income', '💰', 'Receita', 'Salário, extra, rendimento'],
      ['newPurchase', '', '💳', 'Compra no cartão', 'À vista ou parcelada'], ['newTx', 'transfer', '⇄', 'Transferência', 'Entre suas contas'],
      ['newRec', '', '🔁', 'Conta fixa / parcelada', 'Aluguel, financiamento, carnê'], ['quickSave', '', '🐷', 'Guardar dinheiro', 'Depositar em um cofrinho'],
      ['scheduleBill', '', '⏰', 'Agendar conta', 'A pagar, com vencimento e lembrete'], ['newInformal', '', '🤝', 'Conta informal', 'Emprestei / devo a alguém'],
      ['newWish', '', '🎯', 'Compra futura', 'Planejar e simular'], ['quickInvoice', '', '✅', 'Pagar fatura', 'Registrar pagamento do cartão'],
    ];
    openModal(`<div class="mhead"><h2>Novo lançamento</h2><button class="icon-btn" data-action="closeModal" aria-label="Fechar">${icon('x', 18)}</button></div><div class="sheet-grid">${opts.map(([a, t, e, l, s]) => `<button data-action="${a}" data-type="${t}"><span style="font-size:22px">${e}</span>${l}<small>${s}</small></button>`).join('')}</div>`);
  },
  more() {
    const rest = ROUTES.filter(r => !BOTTOM.includes(r[0]));
    openModal(`<div class="mhead"><h2>Menu</h2><button class="icon-btn" data-action="closeModal" aria-label="Fechar">${icon('x', 18)}</button></div><div class="sheet-grid">${rest.map(([id, t, ic]) => `<button data-action="navClose" data-to="${id}">${icon(ic, 22)}${t}</button>`).join('')}</div>`);
  },
  navClose: d => { closeModal(); location.hash = '#/' + d.to; },
  newTx: d => txForm(null, d.type || 'expense'),
  editTx: d => { const t = byId(S.tx, d.id); t && txForm(t); },
  payTx: d => { const t = byId(S.tx, d.id); t && confirmPayForm(t); },
  unpayTx: d => {
    const t = byId(S.tx, d.id); if (!t) return;
    confirmBox(`Desfazer o pagamento de "${t.desc}" (${money(t.amount, 1)})? O valor volta para a conta e a conta volta a ficar pendente.`, () => {
      if (t.payId) { const inf = byId(S.informal, t.informalId); if (inf) inf.payments = inf.payments.filter(x => x.id !== t.payId); S.tx = S.tx.filter(x => x !== t); }
      else if (t.recurringId || t.type === 'invoice') S.tx = S.tx.filter(x => x !== t);
      else t.paid = false;
      logAct('unpay', `Pagamento desfeito: ${t.desc}`, t.amount); save(); render(); toast('Pagamento desfeito ↩');
    }, 'Desfazer pagamento', false);
  },
  unpayInf: d => {
    const i = byId(S.informal, d.id), x = i && i.payments.find(y => y.id === d.pid); if (!x) return;
    confirmBox(`Desfazer o pagamento de ${money(x.amount, 1)} (${i.person})?`, () => {
      i.payments = i.payments.filter(y => y !== x); S.tx = S.tx.filter(t => t.payId !== x.id);
      logAct('unpay', `Pagamento desfeito: ${i.person} — ${i.desc}`, x.amount); save(); render(); toast('Pagamento desfeito ↩');
    }, 'Desfazer pagamento', false);
  },
  scheduleBill: () => txForm(null, 'expense', { paid: false, payDate: addDays(today(), 7) }),
  newInformal: () => informalForm(), editInformal: d => { const i = byId(S.informal, d.id); i && informalForm(i); },
  payInformal: d => { const i = byId(S.informal, d.id); if (i) payInformalForm(i); },
  reminders: () => reminderForm(),
  exportICS: () => exportICS(),
  async toggleNotify() {
    if (!('Notification' in window)) return toast('Este navegador não suporta notificações.', 'err');
    if (S.settings.notify && notifOK()) { S.settings.notify = false; save(); render(); return toast('Notificações desativadas'); }
    const perm = await Notification.requestPermission().catch(() => 'denied');
    if (perm !== 'granted') return toast('Permissão negada. Libere as notificações nas configurações do navegador.', 'err');
    S.settings.notify = true; S.settings.lastNotified = ''; logAct('sys', 'Notificações ativadas'); save(); render(); toast('Notificações ativadas 🔔'); checkReminders(true);
  },
  histTab: d => { ui.histTab = d.tab; render(); },
  topPeriod: d => { ui.topPeriod = d.p; render(); },
  goTop: () => { ui.month = thisMonth(); ui.topPeriod = 'mes'; location.hash = '#/relatorios'; },
  clearLog: () => confirmBox('Limpar todo o histórico de atividades? Os lançamentos e pagamentos não são afetados.', () => { S.log = []; save(); render(); toast('Atividades limpas'); }, 'Limpar'),
  newPurchase: d => purchaseForm(null, d.card),
  editPurchase: d => { const p = byId(S.purchases, d.id); p && purchaseForm(p); },
  newCard: () => cardForm(), editCard: d => cardForm(card(d.id)),
  newAccount: () => accountForm(), editAccount: d => accountForm(acc(d.id)),
  newRec: d => recForm(null, d.card ? { cardId: d.card, accountId: null, category: 'assinaturas' } : d.type === 'income' ? { type: 'income', category: 'salario' } : {}),
  editRec: d => { const r = byId(S.recurring, d.id); r && recForm(r); },
  endRec: d => { const r = byId(S.recurring, d.id); if (!r) return; confirmBox(`Encerrar "${r.desc}"? Ela deixará de aparecer a partir do próximo mês (o histórico é mantido).`, () => { r.end = thisMonth() < r.start ? r.start : thisMonth(); save(); render(); toast('Recorrência encerrada'); }, 'Encerrar', false); },
  payOcc: d => { const r = byId(S.recurring, d.id); if (!r) return; if (!S.accounts.length) return needAccount(); payOccForm(r, d.m); },
  skipOcc: d => {
    const r = byId(S.recurring, d.id); if (!r) return;
    confirmBox(`Pular "${r.desc}" em ${mlabel(d.m)}? Ela não será cobrada nem lembrada neste mês.`, () => {
      r.skip = [...new Set([...(r.skip || []), d.m])]; logAct('skip', `Mês pulado: ${r.desc} (${mshort(d.m)})`, r.amount); save(); render(); toast(`${mshort(d.m)} pulado`);
    }, 'Pular mês', false);
  },
  payInvoice: d => { const c = card(d.id); c && payInvoiceForm(c, d.m); },
  quickInvoice() {
    if (!S.cards.length) return toast('Nenhum cartão cadastrado.', 'err');
    if (S.cards.length === 1) { const iv = dueInvoice(S.cards[0]); return payInvoiceForm(S.cards[0], iv.key); }
    openModal(`<div class="mhead"><h2>Qual fatura?</h2><button class="icon-btn" data-action="closeModal" aria-label="Fechar">${icon('x', 18)}</button></div><div class="list">${S.cards.map(c => { const iv = dueInvoice(c); return row({ ic: '💳', color: c.color, title: esc(c.name), sub: `Fatura ${mshort(iv.key)} · vence ${fdate(iv.due)}`, amt: money(iv.remaining), act: `data-action="payInvoice" data-id="${c.id}" data-m="${iv.key}"` }); }).join('')}</div>`);
  },
  cardKey: d => { const c = card(ui.arg); if (!c) return; ui.cardKey[c.id] = addM(ui.cardKey[c.id] || dueInvoice(c).key, +d.d); render(); },
  newPot: () => potForm(), editPot: d => potForm(pot(d.id)),
  potMove: d => { const p = pot(d.id); p && potMoveForm(p, d.kind, d.preset ? +d.preset : undefined); },
  quickSave() {
    if (!S.pots.length) return potForm();
    if (S.pots.length === 1) return potMoveForm(S.pots[0], 'save');
    openModal(`<div class="mhead"><h2>Guardar em qual cofrinho?</h2><button class="icon-btn" data-action="closeModal" aria-label="Fechar">${icon('x', 18)}</button></div><div class="list">${S.pots.map(p => row({ ic: esc(p.icon), color: p.color, title: esc(p.name), sub: p.goal ? `meta ${money(p.goal)}` : '', amt: money(potBalance(p)), act: `data-action="potMove" data-id="${p.id}" data-kind="save"` })).join('')}</div>`);
  },
  newWish: () => wishForm(), editWish: d => { const w = byId(S.wishes, d.id); w && wishForm(w); },
  buyWish: d => { const w = byId(S.wishes, d.id); w && buyWishForm(w); },
  goPlan: d => { ui.planTab = d.tab || 'proximo'; ui.planMonth = addM(thisMonth(), 1); location.hash = '#/planejamento'; render(); },
  planTab: d => { ui.planTab = d.tab; render(); },
  planMonth: d => { ui.planMonth = addM(ui.planMonth, +d.d); render(); },
  month: d => { ui.month = addM(ui.month, +d.d); render(); },
  budgets: () => budgetForm(),
  newCat: () => catForm(), editCat: d => catForm(byId(S.categories, d.id)),
  profile: () => profileForm(),
  toggleHide() { S.settings.hide = !S.settings.hide; save(); render(); },
  toggleTheme() { S.settings.theme = S.settings.theme === 'light' ? 'dark' : 'light'; save(); applyTheme(); render(); },
  setPin: () => pinForm(),
  removePin: () => confirmBox('Remover o bloqueio por PIN?', () => { S.settings.pin = null; save(); render(); toast('PIN removido'); }, 'Remover'),
  lockNow: () => showLock(),
  install: async () => { if (!deferredPrompt) return; deferredPrompt.prompt(); await deferredPrompt.userChoice.catch(() => {}); deferredPrompt = null; render(); },
  exportJSON() { logAct('sys', 'Backup baixado'); save(); download(`dinheirado-backup-${today()}.json`, JSON.stringify(S, null, 2), 'application/json'); toast('Backup baixado ✓'); },
  importJSON() {
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json,application/json';
    inp.onchange = () => {
      const f = inp.files[0]; if (!f) return;
      if (f.size > 20 * 1024 * 1024) return toast('Arquivo muito grande.', 'err');
      const rd = new FileReader();
      rd.onload = () => {
        let data; try { data = normalize(JSON.parse(rd.result)); } catch (e) { return toast('Arquivo de backup inválido.', 'err'); }
        confirmBox(`Restaurar este backup? Os dados atuais serão substituídos (${data.tx.length} lançamentos, ${data.cards.length} cartões).`, () => { const pin = S.settings.pin; S = data; if (!S.settings.pin) S.settings.pin = pin; logAct('sys', 'Backup restaurado'); save(); applyTheme(); render(); toast('Backup restaurado ✓'); }, 'Restaurar', false);
      };
      rd.readAsText(f);
    };
    inp.click();
  },
  exportCSV() {
    const rows = [['Data', 'Pagamento/vencimento', 'Tipo', 'Descrição', 'Categoria', 'Conta/Cartão', 'Parcela', 'Valor', 'Status']];
    const T = { income: 'Receita', expense: 'Despesa', transfer: 'Transferência', invoice: 'Pagamento de fatura', save: 'Guardado', withdraw: 'Retirada' };
    const num = c => (c / 100).toFixed(2).replace('.', ',');
    for (const t of [...S.tx].sort((a, b) => a.date.localeCompare(b.date))) rows.push([fdateFull(t.date), fdateFull(txDue(t)), T[t.type] || t.type, t.desc, t.category ? cat(t.category).name : '', t.type === 'transfer' ? `${acc(t.accountId)?.name || ''} → ${acc(t.toAccountId)?.name || ''}` : acc(t.accountId)?.name || (t.potId ? pot(t.potId)?.name : '') || '', '', num(['income', 'withdraw'].includes(t.type) ? t.amount : -t.amount), t.paid ? 'Efetivado' : 'Pendente']);
    for (const i0 of S.informal) for (const x of i0.payments) rows.push([fdateFull(i0.date), fdateFull(x.date), i0.kind === 'receber' ? 'Informal (recebido)' : 'Informal (pago)', `${i0.person}: ${i0.desc}`, '', acc(x.accountId)?.name || 'fora das contas', '', num(i0.kind === 'receber' ? x.amount : -x.amount), 'Efetivado']);
    for (const p of S.purchases) for (let i = 0; i < p.n; i++) { const c = card(p.cardId); const k = addM(p.firstKey, i); rows.push([fdateFull(p.date), fdateFull(c ? invoiceDates(c, k).due : k + '-01'), 'Cartão', p.desc, cat(p.category).name, c?.name || '', p.n > 1 ? `${i + 1}/${p.n}` : '', num(-instAmount(p, i)), `Fatura ${mshort(k)}`]); }
    const csv = '﻿' + rows.map(r => r.map(v => { v = String(v ?? ''); if (/^[=+\-@\t\r]/.test(v) && !/^-?\d/.test(v)) v = "'" + v; return `"${v.replace(/"/g, '""')}"`; }).join(';')).join('\r\n');
    download(`dinheirado-${today()}.csv`, csv, 'text/csv;charset=utf-8'); toast('CSV exportado ✓');
  },
  demo() {
    const go = () => { const keep = { ...S.settings }; S = demoData(); S.settings = { ...S.settings, theme: keep.theme, pin: keep.pin, phone: keep.phone, remindDays: keep.remindDays, notify: keep.notify }; save(); location.hash = '#/inicio'; render(); toast('Dados de exemplo carregados'); };
    (S.tx.length || S.accounts.length) ? confirmBox('Substituir seus dados atuais pelos dados de exemplo? Faça um backup antes se quiser mantê-los.', go, 'Substituir') : go();
  },
  reset() { confirmBox('Apagar TODOS os dados deste aparelho? Recomendamos baixar um backup antes.', () => { const theme = S.settings.theme; S = blank(); S.settings.theme = theme; save(); location.hash = '#/inicio'; render(); toast('Dados apagados'); }, 'Apagar tudo'); },
};
function download(name, content, type) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1500);
}

/* ===================== Dados de exemplo ===================== */
function demoData() {
  const d = blank(), cm = thisMonth(), t = today(), dd = n => addDays(t, n);
  d.settings.name = 'Visitante';
  const conta = { id: uid(), name: 'Conta corrente', type: 'corrente', initial: 325000, color: '#8b5cf6' };
  const cart = { id: uid(), name: 'Carteira', type: 'carteira', initial: 18000, color: '#eab308' };
  const poup = { id: uid(), name: 'Poupança', type: 'poupanca', initial: 500000, color: '#14b8a6' };
  d.accounts.push(conta, cart, poup);
  const roxo = { id: uid(), name: 'Cartão Roxo', limit: 800000, closeDay: 3, dueDay: 10, color: '#8b5cf6', payAccountId: conta.id };
  const lar = { id: uid(), name: 'Cartão Laranja', limit: 350000, closeDay: 25, dueDay: 5, color: '#f97316', payAccountId: conta.id };
  d.cards.push(roxo, lar);
  const P = (c, desc, total, n, date, category) => d.purchases.push({ id: uid(), created: t, cardId: c.id, desc, total, n, date, category, firstKey: invoiceKeyFor(c, date) });
  P(roxo, 'Notebook', 450000, 10, dd(-95), 'compras');
  P(roxo, 'Tênis de corrida', 45000, 3, dd(-30), 'compras');
  P(roxo, 'Supermercado', 32050, 1, dd(-4), 'mercado');
  P(roxo, 'Restaurante', 12890, 1, dd(-2), 'alimentacao');
  P(lar, 'Passagem aérea', 180000, 6, dd(-20), 'lazer');
  P(lar, 'Farmácia', 8790, 1, dd(-6), 'saude');
  P(lar, 'Combustível', 25000, 1, dd(-1), 'transporte');
  const R = (o) => d.recurring.push({ id: uid(), created: t, since: cm, skip: [], start: cm, end: null, accountId: conta.id, cardId: null, ...o });
  R({ type: 'income', desc: 'Salário', amount: 520000, day: 5, category: 'salario' });
  R({ type: 'expense', desc: 'Aluguel', amount: 140000, day: 10, category: 'moradia' });
  R({ type: 'expense', desc: 'Internet', amount: 12000, day: 15, category: 'contas' });
  R({ type: 'expense', desc: 'Energia elétrica', amount: 18000, day: 20, category: 'contas' });
  R({ type: 'expense', desc: 'Financiamento da moto', amount: 65000, day: 12, category: 'dividas', start: addM(cm, -20), end: addM(cm, 27) });
  R({ type: 'expense', desc: 'Streaming', amount: 5590, day: 12, category: 'assinaturas', accountId: null, cardId: roxo.id, start: addM(cm, -6) });
  R({ type: 'expense', desc: 'Academia', amount: 9990, day: 1, category: 'saude', accountId: null, cardId: lar.id, start: addM(cm, -3) });
  const sal = d.recurring[0];
  if (+t.slice(8) >= 5) d.tx.push({ id: uid(), type: 'income', desc: 'Salário', amount: 520000, date: dateIn(cm, 5), accountId: conta.id, category: 'salario', paid: true, recurringId: sal.id, occ: cm });
  d.tx.push({ id: uid(), type: 'expense', desc: 'Padaria', amount: 2350, date: dd(-1), accountId: cart.id, category: 'alimentacao', paid: true });
  d.tx.push({ id: uid(), type: 'expense', desc: 'Uber', amount: 3120, date: dd(-3), accountId: conta.id, category: 'transporte', paid: true });
  d.tx.push({ id: uid(), type: 'income', desc: 'Freela de design', amount: 80000, date: dd(6), accountId: conta.id, category: 'freela', paid: false });
  const reserva = { id: uid(), name: 'Reserva de emergência', icon: '🛟', color: '#22c55e', goal: 1500000, deadline: addDays(t, 365), initial: 420000, created: t };
  const viagem = { id: uid(), name: 'Viagem de férias', icon: '✈️', color: '#3b82f6', goal: 600000, deadline: addDays(t, 210), initial: 130000, created: t };
  d.pots.push(reserva, viagem);
  d.tx.push({ id: uid(), type: 'save', potId: reserva.id, amount: 30000, date: dd(-2), accountId: conta.id, paid: true, desc: 'Guardado em Reserva de emergência' });
  d.wishes.push({ id: uid(), name: 'Celular novo', price: 420000, target: addDays(t, 120), priority: 'alta', method: 'cartao', cardId: roxo.id, n: 10, potId: '', link: '', notes: 'Esperar a promoção de fim de ano', created: t, bought: null });
  const bikePot = { id: uid(), name: 'Bicicleta', icon: '🚲', color: '#f97316', goal: 180000, deadline: addDays(t, 150), initial: 45000, created: t };
  d.pots.push(bikePot);
  d.wishes.push({ id: uid(), name: 'Bicicleta', price: 180000, target: addDays(t, 150), priority: 'media', method: 'avista', cardId: roxo.id, n: 1, potId: bikePot.id, link: '', notes: '', created: t, bought: null });
  d.informal.push({ id: uid(), kind: 'receber', person: 'Carlos', phone: '', desc: 'Empréstimo para o conserto do carro', amount: 60000, date: dd(-25), dueDate: dd(5), notes: '', created: t, payments: [{ id: uid(), amount: 20000, date: dd(-10), accountId: null }] });
  d.informal.push({ id: uid(), kind: 'pagar', person: 'Mãe', phone: '', desc: 'Parte do presente da vó', amount: 15000, date: dd(-3), dueDate: dd(2), notes: '', created: t, payments: [] });
  d.tx.push({ id: uid(), type: 'expense', desc: 'Conta de água', amount: 8540, date: dd(-5), payDate: dd(2), accountId: conta.id, category: 'contas', paid: false });
  d.log.unshift({ id: uid(), at: new Date().toISOString(), kind: 'sys', text: 'Dados de exemplo carregados', amount: null });
  d.budgets = { alimentacao: 90000, mercado: 120000, transporte: 50000, lazer: 60000, compras: 80000 };
  return d;
}

/* ===================== PIN / bloqueio ===================== */
async function hashPin(pin, salt) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${salt}:${pin}`));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}
let fails = 0, blockedUntil = 0;
function showLock() {
  if (!S.settings.pin) return;
  closeModal();
  const l = $('#lock'); document.body.classList.add('locked'); l.hidden = false;
  l.innerHTML = `<form class="lockbox"><img src="icons/icon.svg" alt=""><h2>Dinheirado</h2><p class="muted" style="margin:0">Digite seu PIN para continuar</p><input type="password" inputmode="numeric" autocomplete="off" maxlength="8" aria-label="PIN" required><button class="btn primary block">Desbloquear</button><p class="err" style="min-height:20px;margin:0"></p></form>`;
  const f = $('form', l), inp = $('input', f), err = $('.err', f);
  setTimeout(() => inp.focus(), 50);
  f.addEventListener('submit', async e => {
    e.preventDefault();
    if (Date.now() < blockedUntil) { err.textContent = `Muitas tentativas. Aguarde ${Math.ceil((blockedUntil - Date.now()) / 1000)}s.`; return; }
    const ok = (await hashPin(inp.value, S.settings.pin.salt)) === S.settings.pin.hash;
    if (ok) { fails = 0; l.hidden = true; l.innerHTML = ''; document.body.classList.remove('locked'); render(); }
    else { fails++; inp.value = ''; if (fails >= 5) { blockedUntil = Date.now() + 30000; fails = 0; } err.textContent = 'PIN incorreto.'; }
  });
}
let hiddenAt = 0;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) hiddenAt = Date.now();
  else if (S.settings.pin && hiddenAt && Date.now() - hiddenAt > 60000 && $('#lock').hidden) showLock();
});

/* ===================== Inicialização ===================== */
const APP_VERSION = '1.1.0';
let deferredPrompt = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredPrompt = e; render(); });
window.addEventListener('appinstalled', () => { deferredPrompt = null; render(); toast('Dinheirado instalado ✓'); });

document.addEventListener('click', e => {
  const el = e.target.closest('[data-action]');
  if (!el || el.closest('#lock')) return;
  const link = e.target.closest('a[href]');
  if (link && link !== el && el.contains(link)) return;
  const fn = A[el.dataset.action];
  if (fn) { e.preventDefault(); e.stopPropagation(); fn(el.dataset, el); }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && $('#modal-root').firstChild) { closeModal(); return; }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-action][tabindex]')) { e.preventDefault(); e.target.click(); }
});
document.addEventListener('input', e => {
  if (e.target.id === 'fq') { ui.f.q = e.target.value; refreshTxList(); }
});
document.addEventListener('change', e => {
  const map = { ftype: 'type', fsrc: 'src', fcat: 'cat' };
  if (map[e.target.id]) { ui.f[map[e.target.id]] = e.target.value; refreshTxList(); }
});
window.addEventListener('hashchange', () => { closeModal(); render(); });
window.addEventListener('storage', e => { if (e.key === KEY) { S = load(); applyTheme(); render(); } });

applyTheme();
render();
if (S.settings.pin) showLock();
{
  const sp = $('#splash');
  if (sp) setTimeout(() => { sp.classList.add('done'); setTimeout(() => sp.remove(), 450); }, Math.max(0, 550 - performance.now()));
}
setTimeout(() => checkReminders(), 1500);
setInterval(() => checkReminders(), 30 * 60 * 1000);
if (navigator.storage?.persist) navigator.storage.persist().catch(() => {});
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
  const hadCtrl = !!navigator.serviceWorker.controller; let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadCtrl && !reloaded && !$('#modal-root').firstChild) { reloaded = true; location.reload(); } });
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(err => console.warn('SW:', err)));
}
