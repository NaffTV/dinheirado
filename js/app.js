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
  check: '<path d="M4 12.5l5 5L20 6.5"/>',
  grip: '<circle cx="9" cy="6" r="1"/><circle cx="15" cy="6" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="9" cy="18" r="1"/><circle cx="15" cy="18" r="1"/>',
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
/* Vínculo conta → receita que paga. Conta: t:<tx> | o:<fixa>:<mês> | i:<cartão>:<mês> | w:<compra> | n:<informal>. Receita: t:<tx> | o:<fixa>:<mês> */
const BK_RE = /^(?:[twn]:[\w-]{1,40}|[oi]:[\w-]{1,40}:\d{4}-\d{2})$/;
const FK_RE = /^(?:t:[\w-]{1,40}|o:[\w-]{1,40}:\d{4}-\d{2})$/;

function blank() {
  return {
    v: 1, settings: { theme: matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark', hide: false, name: '', pin: null, phone: '', remindDays: 3, notify: false, lastNotified: '', chequeRate: 0, cardRate: 0, savingGoal: null, quickUse: {}, capMap: {} }, funding: {}, plan: {},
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
  d.tx.forEach(t => { if (t.payDate && !/^\d{4}-\d{2}-\d{2}$/.test(t.payDate)) delete t.payDate; if (t.type === 'adjust') t.sign = t.sign < 0 ? -1 : 1; if (t.att != null) t.att = clamp(int(t.att), 0, 50); });
  d.purchases.forEach(p => {
    if (p.att != null) p.att = clamp(int(p.att), 0, 50);
    if (p.moves && typeof p.moves === 'object' && !Array.isArray(p.moves)) {
      const mv = {}, dc = {};
      for (const [i, k] of Object.entries(p.moves)) if (/^\d+$/.test(i) && +i < p.n && /^\d{4}-\d{2}$/.test(k)) { mv[i] = k; const x = int(p.disc?.[i]); if (x > 0) dc[i] = Math.min(x, instAmount(p, +i)); }
      if (Object.keys(mv).length) { p.moves = mv; p.disc = dc; } else { delete p.moves; delete p.disc; }
    } else { delete p.moves; delete p.disc; }
  });
  d.wishes.forEach(w => {
    w.discount = clamp(+w.discount || 0, 0, 90); w.interest = clamp(+w.interest || 0, 0, 30);
    w.priceHistory = (Array.isArray(w.priceHistory) ? w.priceHistory : []).filter(h => h && /^\d{4}-\d{2}-\d{2}$/.test(h.d)).map(h => ({ d: h.d, v: Math.abs(int(h.v)), note: String(h.note || '').slice(0, 60) })).slice(-60);
    if (!w.priceHistory.length && w.price) w.priceHistory = [{ d: w.created || today(), v: w.price, note: '' }];
    const s = w.schedule;
    if (s && typeof s === 'object' && /^\d{4}-\d{2}-\d{2}$/.test(s.date)) { s.method = s.method === 'cartao' ? 'cartao' : 'avista'; s.n = clamp(int(s.n) || 1, 1, 72); s.amount = Math.abs(int(s.amount)) || w.price; s.usePot = !!s.usePot; }
    else w.schedule = null;
  });
  d.informal.forEach(i => {
    i.amount = Math.abs(int(i.amount)); i.kind = i.kind === 'pagar' ? 'pagar' : 'receber';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(i.date)) i.date = today();
    if (i.dueDate && !/^\d{4}-\d{2}-\d{2}$/.test(i.dueDate)) i.dueDate = '';
    i.payments = (Array.isArray(i.payments) ? i.payments : []).filter(x => x && typeof x.id === 'string').map(x => ({ ...x, amount: Math.abs(int(x.amount)) }));
  });
  d.log = d.log.slice(0, 1500);
  if (!d.budgets || typeof d.budgets !== 'object' || Array.isArray(d.budgets)) d.budgets = {};
  if (!d.categories.length) d.categories = b.categories;
  { const f = d.funding, o = {}; if (f && typeof f === 'object' && !Array.isArray(f)) for (const [k, v] of Object.entries(f).slice(0, 5000)) if (BK_RE.test(k) && typeof v === 'string' && FK_RE.test(v)) o[k] = v; d.funding = o; }
  { // plano de pagamentos por mês: o = ordem de prioridade, x = removidas da lista, d = dia escolhido para pagar
    const p = d.plan, o = {}, ks = a => Array.isArray(a) ? [...new Set(a.filter(k => typeof k === 'string' && BK_RE.test(k)))].slice(0, 1000) : [];
    if (p && typeof p === 'object' && !Array.isArray(p)) for (const [m, v] of Object.entries(p).slice(-12)) {
      if (!/^\d{4}-\d{2}$/.test(m) || !v || typeof v !== 'object') continue;
      const dd = {}; if (v.d && typeof v.d === 'object') for (const [k, x] of Object.entries(v.d).slice(0, 1000)) if (BK_RE.test(k) && /^\d{4}-\d{2}-\d{2}$/.test(x)) dd[k] = x;
      o[m] = { o: ks(v.o), x: ks(v.x), d: dd };
    }
    d.plan = o;
  }
  d.settings = { ...b.settings, ...(d.settings && typeof d.settings === 'object' ? d.settings : {}) };
  d.settings.remindDays = clamp(int(d.settings.remindDays), 0, 30);
  { const q = d.settings.quickUse, o = {}; if (q && typeof q === 'object') for (const [k, v] of Object.entries(q)) if (/^[a-zA-Z]{2,20}(:[a-z]{2,12})?$/.test(k)) o[k] = clamp(int(v), 0, 9999); d.settings.quickUse = o; }
  { const q = d.settings.capMap, o = {}; if (q && typeof q === 'object') for (const [k, v] of Object.entries(q).slice(0, 60)) if (/^(\d{4}|pix|cartao|debito|boleto|transf|conta)$/.test(k) && /^[ac]:[\w-]{1,40}$/.test(v)) o[k] = v; d.settings.capMap = o; }
  d.settings.chequeRate = clamp(+d.settings.chequeRate || 0, 0, 30); d.settings.cardRate = clamp(+d.settings.cardRate || 0, 0, 30);
  { const g = d.settings.savingGoal; d.settings.savingGoal = g && ['pct', 'fixed'].includes(g.type) && +g.value > 0 ? { type: g.type, value: g.type === 'pct' ? clamp(+g.value, 0, 100) : int(g.value) } : null; }
  d.settings.phone = d.settings.phone ? normPhone('+' + String(d.settings.phone).replace(/\D/g, '')) : '';
  for (const c of DEFAULT_CATS) if (c[0].startsWith('informal') && !d.categories.some(x => x.id === c[0])) d.categories.push({ id: c[0], name: c[1], icon: c[2], color: c[3], kind: c[4] });
  d.v = 1;
  return d;
}
/* ===================== Persistência + criptografia (AES-GCM, chave PBKDF2 do PIN) ===================== */
const META = 'dinheirado:meta', ENC = 'aes-gcm-v1', KDF_ITER = 250000;
let encKey = null, encSalt = null, locked = false, saveChain = Promise.resolve();
const te = new TextEncoder(), td = new TextDecoder();
function b64(buf) { const u = new Uint8Array(buf); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); }
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function deriveKey(pin, salt) {
  const base = await crypto.subtle.importKey('raw', te.encode(pin), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: KDF_ITER, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function encBytes(key, bytes) { const iv = crypto.getRandomValues(new Uint8Array(12)); return { iv, ct: await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, bytes) }; }
const decBytes = (key, iv, ct) => crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ct);
const readBlob = () => { try { const o = JSON.parse(localStorage.getItem(KEY) || 'null'); return o && o.enc === ENC ? o : null; } catch { return null; } };
/* Tenta abrir o cofre com o PIN: devolve { key, salt, data } ou null */
async function openVault(pin, blob = readBlob()) {
  if (!blob) return null;
  try { const salt = unb64(blob.salt), key = await deriveKey(pin, salt); const pt = await decBytes(key, unb64(blob.iv), unb64(blob.ct)); return { key, salt, data: JSON.parse(td.decode(pt)) }; }
  catch { return null; }
}
const hasPin = () => !!(encKey || locked || S.settings.pin);
function readMeta() { try { return JSON.parse(localStorage.getItem(META) || '{}') || {}; } catch { return {}; } }
function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) { const d = JSON.parse(raw); if (d && d.enc === ENC) { locked = true; const b = blank(); if (readMeta().theme) b.settings.theme = readMeta().theme; return b; } const n = normalize(d); if (n.settings.pin && !n.settings.pin.hash) n.settings.pin = null; return n; }
  } catch (e) { console.error('Falha ao carregar dados', e); }
  return blank();
}
let S = load();
function save() {
  if (locked) return;
  try { localStorage.setItem(META, JSON.stringify({ theme: S.settings.theme })); } catch { /* ignore */ }
  if (!encKey) {
    try { localStorage.setItem(KEY, JSON.stringify(S)); }
    catch (e) { toast('Não foi possível salvar: armazenamento cheio ou bloqueado.', 'err'); }
    return;
  }
  const key = encKey, salt = encSalt, data = te.encode(JSON.stringify(S));
  saveChain = saveChain.then(async () => {
    const { iv, ct } = await encBytes(key, data);
    if (encKey !== key) return; // PIN trocado/removido nesse meio tempo: a gravação mais nova prevalece
    localStorage.setItem(KEY, JSON.stringify({ enc: ENC, salt: b64(salt), iv: b64(iv), ct: b64(ct) }));
  }).catch(e => { console.error(e); toast('Não foi possível salvar os dados criptografados.', 'err'); });
}
/* Ativa/troca a criptografia com um novo PIN (recriptografa anexos) */
async function setVaultPin(pin) {
  const salt = crypto.getRandomValues(new Uint8Array(16)), key = await deriveKey(pin, salt), old = encKey;
  await attRekey(old, key);
  encKey = key; encSalt = salt; S.settings.pin = { v: 2 };
  save(); await saveChain;
}
async function removeVault() {
  await attRekey(encKey, null);
  encKey = null; encSalt = null; S.settings.pin = null; save();
}

/* ===================== Anexos (IndexedDB, criptografados quando há PIN) ===================== */
let attDBp = null;
const reqP = r => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
function attStore(mode = 'readonly') {
  if (!('indexedDB' in window)) return Promise.reject(new Error('IndexedDB indisponível'));
  attDBp ||= new Promise((res, rej) => {
    const r = indexedDB.open('dinheirado-anexos', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('att', { keyPath: 'id' }).createIndex('ref', 'ref');
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
  return attDBp.then(db => db.transaction('att', mode).objectStore('att'));
}
const attList = ref => attStore().then(s => reqP(s.index('ref').getAll(ref)));
const attAll = () => attStore().then(s => reqP(s.getAll())).catch(() => []);
const attDel = id => attStore('readwrite').then(s => reqP(s.delete(id)));
const attClear = () => attStore('readwrite').then(s => reqP(s.clear())).catch(() => {});
async function attPut(rec, bytes) {
  if (encKey) { const { iv, ct } = await encBytes(encKey, bytes); rec.iv = iv; rec.data = ct; rec.enc = true; }
  else { rec.data = bytes; rec.enc = false; delete rec.iv; }
  return attStore('readwrite').then(s => reqP(s.put(rec)));
}
async function attBytes(rec) { return rec.enc ? decBytes(encKey, rec.iv, rec.data) : rec.data; }
async function attRekey(oldKey, newKey) {
  for (const rec of await attAll()) {
    try {
      const bytes = rec.enc ? await decBytes(oldKey, rec.iv, rec.data) : rec.data;
      if (newKey) { const { iv, ct } = await encBytes(newKey, bytes); rec.iv = iv; rec.data = ct; rec.enc = true; } else { rec.data = bytes; rec.enc = false; delete rec.iv; }
      await attStore('readwrite').then(s => reqP(s.put(rec)));
    } catch (e) { console.warn('Anexo não recriptografado', rec.id, e); }
  }
}
async function attPurge(ref) { try { for (const r of await attList(ref)) await attDel(r.id); } catch { /* sem anexos */ } }
/* Remove anexos órfãos (após restaurar backup, dados de exemplo ou apagar tudo) */
async function attGC() {
  const ents = new Map([...S.tx, ...S.purchases].map(x => [x.id, x])), cnt = new Map();
  for (const r of await attAll()) { if (!ents.has(r.ref)) await attDel(r.id).catch(() => {}); else cnt.set(r.ref, (cnt.get(r.ref) || 0) + 1); }
  let ch = false;
  for (const [id, x] of ents) { const n = cnt.get(id) || 0; if ((x.att || 0) !== n) { if (n) x.att = n; else delete x.att; ch = true; } }
  if (ch && !locked) { save(); render(); }
}
async function compressImage(file) {
  let src;
  try { src = await createImageBitmap(file); }
  catch { src = await new Promise((res, rej) => { const u = URL.createObjectURL(file), im = new Image(); im.onload = () => { URL.revokeObjectURL(u); res(im); }; im.onerror = () => { URL.revokeObjectURL(u); rej(new Error('Imagem inválida')); }; im.src = u; }); }
  const sc = Math.min(1, 1600 / Math.max(src.width, src.height)), cv = document.createElement('canvas');
  cv.width = Math.round(src.width * sc); cv.height = Math.round(src.height * sc);
  const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(src, 0, 0, cv.width, cv.height);
  src.close?.();
  const blob = await new Promise(r => cv.toBlob(r, 'image/jpeg', 0.7));
  return { type: 'image/jpeg', bytes: await blob.arrayBuffer() };
}
/* Adiciona arquivos a um lançamento/compra; atualiza o contador e salva */
async function addAttachments(entity, files) {
  files = [...(files || [])]; if (!files.length) return 0;
  let added = 0;
  for (const f of files) {
    if ((entity.att || 0) + added >= 10) { toast('Limite de 10 anexos por item.', 'err'); break; }
    try {
      let type, bytes;
      if (/^image\//.test(f.type)) ({ type, bytes } = await compressImage(f));
      else if (f.type === 'application/pdf' || /\.pdf$/i.test(f.name)) { if (f.size > 5 * 1024 * 1024) { toast(`${f.name}: PDF acima de 5 MB.`, 'err'); continue; } type = 'application/pdf'; bytes = await f.arrayBuffer(); }
      else { toast(`${f.name}: use foto (imagem) ou PDF.`, 'err'); continue; }
      await attPut({ id: uid(), ref: entity.id, name: String(f.name || 'anexo').slice(0, 80).replace(/\.(heic|heif|png|webp)$/i, '.jpg'), type, size: bytes.byteLength, created: new Date().toISOString() }, bytes);
      added++;
    } catch (e) { console.error(e); toast(`Não foi possível anexar ${f.name}.`, 'err'); }
  }
  if (added) { entity.att = (entity.att || 0) + added; logAct('att', `${added} anexo(s) em: ${entity.desc || ''}`); save(); render(); toast(`📎 ${added} comprovante(s) anexado(s)`); }
  return added;
}

const ui = { route: 'inicio', arg: null, month: thisMonth(), planMonth: addM(thisMonth(), 1), planTab: 'proximo', cardKey: {}, f: { q: '', type: '', src: '', cat: '' }, lastRoute: null, ccRect: null, upTab: 'vencer', planMode: 'lista', planDay: null, odo: {}, histTab: 'pagas', topPeriod: 'mes', wishF: 'todas' };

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
function txEffect(t, id) {
  let v = 0;
  if (t.accountId === id) v += t.type === 'adjust' ? (t.sign < 0 ? -t.amount : t.amount) : (t.type === 'income' || t.type === 'withdraw') ? t.amount : -t.amount;
  if (t.type === 'transfer' && t.toAccountId === id) v += t.amount;
  return v;
}
/* before (opcional): considera só o que foi pago antes desta data → saldo histórico */
function accBalance(a, before) {
  let b = a.initial || 0;
  for (const t of S.tx) if (t.paid && (!before || txDue(t) < before)) b += txEffect(t, a.id);
  return b;
}
const availableBalance = before => S.accounts.filter(a => !SAVING_TYPES.includes(a.type)).reduce((s, a) => s + accBalance(a, before), 0);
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
/* Antecipação: p.moves[i] = fatura de destino da parcela i; p.disc[i] = desconto obtido */
const instKey = (p, i) => p.moves?.[i] || addM(p.firstKey, i);
const instNet = (p, i) => instAmount(p, i) - (p.disc?.[i] || 0);
const hasMoves = p => !!(p.moves && Object.keys(p.moves).length);
const recActive = (r, m) => m >= r.start && (!r.end || m <= r.end) && !(r.skip || []).includes(m);
const recIndex = (r, m) => r.end ? { i: monthDiff(r.start, m) + 1, n: monthDiff(r.start, r.end) + 1 } : { i: null, n: null };

function invoiceItems(c, key) {
  const items = [];
  const due = invoiceDates(c, key).due;
  for (const p of S.purchases) {
    if (p.cardId !== c.id) continue;
    const settled = due < (p.created || p.date);
    if (!hasMoves(p)) { const d = monthDiff(p.firstKey, key); if (d >= 0 && d < p.n) items.push({ kind: 'p', id: p.id, date: p.date, desc: p.desc, category: p.category, amount: instAmount(p, d), i: d + 1, n: p.n, settled }); continue; }
    for (let i = 0; i < p.n; i++) if (instKey(p, i) === key) items.push({ kind: 'p', id: p.id, date: p.date, desc: p.desc, category: p.category, amount: instNet(p, i), i: i + 1, n: p.n, settled, ant: !!p.moves[i], disc: p.disc?.[i] || 0 });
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
  const pago = paymentsOf(c, key).reduce((s, t) => s + t.amount, 0), paid = pago + (pago > 0 ? 0 : settled); // com pagamento registrado, ele manda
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
function cardUsed(c) { // limite usado = o que falta pagar de cada fatura (mesma regra de invoice())
  const t = today(), cm = thisMonth(), por = new Map();
  const de = k => { let o = por.get(k); if (!o) por.set(k, o = { v: 0, q: 0, pg: 0 }); return o; };
  for (const p of S.purchases) {
    if (p.cardId !== c.id) continue;
    for (let i = 0; i < p.n; i++) { const k = instKey(p, i), o = de(k); if (invoiceDates(c, k).due >= (p.created || p.date)) o.v += instNet(p, i); else o.q += instNet(p, i); }
  }
  for (const r of S.recurring) {
    if (r.cardId !== c.id) continue;
    for (let m = r.start, guard = 0; m <= cm && (!r.end || m <= r.end) && guard < 1200; m = addM(m, 1), guard++) {
      if ((r.skip || []).includes(m)) continue;
      const dt = dateIn(m, r.day);
      if (dt > t) continue;
      const k = invoiceKeyFor(c, dt), o = de(k); if (invoiceDates(c, k).due >= (r.created || dt)) o.v += r.amount; else o.q += r.amount;
    }
  }
  let solto = 0;
  for (const x of S.tx) if (x.type === 'invoice' && x.cardId === c.id && x.paid) { if (x.invoiceKey) de(x.invoiceKey).pg += x.amount; else solto += x.amount; }
  let u = -solto; // pagamento conta só contra a própria fatura (pagar a mais não "libera" limite de outra)
  for (const o of por.values()) u += o.pg > 0 ? Math.max(0, o.v + o.q - o.pg) : o.v;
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
/* Compras planejadas e agendadas */
const cashPrice = w => Math.round(w.price * (1 - (w.discount || 0) / 100));
function instPlan(price, n, rate) {
  n = Math.max(1, n | 0); const i = (rate || 0) / 100;
  const pmt = i > 0 && n > 1 ? Math.ceil(price * i / (1 - Math.pow(1 + i, -n))) : Math.ceil(price / n);
  return { n, pmt, total: i > 0 && n > 1 ? pmt * n : price };
}
const wishPotUse = (w, amount) => { const p = w.potId && pot(w.potId); return p ? clamp(potBalance(p), 0, amount) : 0; };
/* Fluxos de uma compra agendada: à vista sai no mês; no cartão vira parcelas nas faturas */
function wishFlows(w, s = w.schedule) {
  if (!s || w.bought) return [];
  const cm = thisMonth(), t = today(), date = s.date < t ? t : s.date;
  if (s.method === 'cartao' && card(s.cardId)) {
    const c = card(s.cardId), first = invoiceKeyFor(c, date), n = Math.max(1, s.n | 0);
    return Array.from({ length: n }, (_, i) => ({ m: addM(first, i), amount: instAmount({ total: s.amount, n }, i), card: true }));
  }
  const k = mkey(date) < cm ? cm : mkey(date);
  return [{ m: k, amount: Math.max(0, s.amount - (s.usePot ? wishPotUse(w, s.amount) : 0)), card: false }];
}
/* Projeção de saldo disponível mês a mês
   opt.exclude: ids de compras agendadas a ignorar · opt.extra: [{m, amount}] saídas simuladas */
function projection(months = 12, opt = {}) {
  const cm = thisMonth(); let bal = availableBalance(); const out = [];
  const cr = (S.settings.chequeRate || 0) / 100, kr = (S.settings.cardRate || 0) / 100;
  let odIn = 0, odOut = 0, odCard = 0;
  for (const t of S.tx) if (!t.paid && mkey(txDue(t)) < cm) { if (t.type === 'income') odIn += t.amount; else if (t.type === 'expense') odOut += t.amount; }
  for (let k = 1; k <= 12; k++) {
    const m = addM(cm, -k);
    for (const o of occurrences(m)) if (!o.done) o.r.type === 'income' ? odIn += o.r.amount : odOut += o.r.amount;
    for (const c of S.cards) { const r = invoice(c, m).remaining; odOut += r; odCard += r; }
  }
  const wishBy = {};
  for (const w of S.wishes) if (w.schedule && !(opt.exclude || []).includes(w.id)) for (const f of wishFlows(w)) wishBy[f.m] = (wishBy[f.m] || 0) + f.amount;
  for (const x of opt.extra || []) wishBy[x.m] = (wishBy[x.m] || 0) + x.amount;
  for (let k = 0; k < months; k++) {
    const m = addM(cm, k); let inn = k ? 0 : odIn, outt = k ? 0 : odOut, inv = 0, jur = 0;
    if (bal < 0 && cr) jur += Math.round(-bal * cr);
    if (!k && odCard && kr) jur += Math.round(odCard * kr);
    for (const t of S.tx) if (!t.paid && mkey(txDue(t)) === m) { if (t.type === 'income') inn += t.amount; else if (t.type === 'expense') outt += t.amount; }
    for (const o of occurrences(m)) if (!o.done) o.r.type === 'income' ? inn += o.r.amount : outt += o.r.amount;
    for (const c of S.cards) inv += invoice(c, m).remaining;
    for (const i of S.informal) { const left = infLeft(i); if (left <= 0 || !i.dueDate) continue; const k2 = mkey(i.dueDate); if (k2 === m || (k === 0 && k2 < cm)) { if (i.kind === 'pagar') outt += left; else inn += left; } }
    const wish = wishBy[m] || 0, start = bal;
    bal += inn - outt - inv - wish - jur;
    out.push({ m, start, inn, out: outt, inv, wish, jur, bal });
  }
  return out;
}
/* Saldo no início e no fim de um mês (real no passado, previsto no presente/futuro) */
function monthBalances(m) {
  const cm = thisMonth(), first = `${m}-01`, next = `${addM(m, 1)}-01`;
  if (m < cm) return { start: availableBalance(first), end: availableBalance(next), real: true };
  const d = monthDiff(cm, m), pr = projection(d + 1)[d];
  return { start: m === cm ? availableBalance(first) : pr.start, end: pr.bal, real: false };
}
/* Economia do mês: entradas líquidas em cofrinhos e contas de poupança/investimento */
function savedInMonth(m) {
  const sav = S.accounts.filter(a => SAVING_TYPES.includes(a.type)); let s = 0;
  for (const t of S.tx) {
    if (!t.paid || mkey(txDue(t)) !== m) continue;
    if (t.potId) s += t.type === 'save' ? t.amount : t.type === 'withdraw' ? -t.amount : 0;
    for (const a of sav) s += txEffect(t, a.id);
  }
  return s;
}
function goalTarget(m) {
  const g = S.settings.savingGoal; if (!g) return 0;
  return g.type === 'fixed' ? g.value : Math.round(monthData(m).totalInc * g.value / 100);
}
function goalStats() {
  const g = S.settings.savingGoal; if (!g) return null;
  const cm = thisMonth(), hist = [];
  for (let k = 5; k >= 0; k--) { const m = addM(cm, -k), target = goalTarget(m), saved = savedInMonth(m); hist.push({ m, target, saved, ok: target > 0 && saved >= target }); }
  let streak = 0;
  for (let k = hist[5].ok ? 0 : 1; k < 24; k++) { const m = addM(cm, -k), t = goalTarget(m); if (t > 0 && savedInMonth(m) >= t) streak++; else break; }
  return { g, cur: hist[5], hist, streak };
}
const infPaid = i => (i.payments || []).reduce((s, x) => s + x.amount, 0);
const infLeft = i => Math.max(0, i.amount - infPaid(i));
function upcoming(days = 30) {
  const lim = addDays(today(), days), list = [], cm = thisMonth();
  for (const x of S.tx) if (!x.paid && txDue(x) <= lim && (x.type === 'income' || x.type === 'expense')) list.push({ key: txKey(x), date: txDue(x), desc: x.desc, amount: x.amount, type: x.type, act: `data-action="payTx" data-id="${x.id}"` });
  for (let k = -3; k <= 2; k++) {
    const m = addM(cm, k);
    for (const o of occurrences(m)) if (!o.done && o.date <= lim) list.push({ key: `o:${o.r.id}:${m}`, date: o.date, desc: o.r.desc + (o.n ? ` (${o.i}/${o.n})` : ''), amount: o.r.amount, type: o.r.type, act: `data-action="payOcc" data-id="${o.r.id}" data-m="${m}"` });
    for (const c of S.cards) { const iv = invoice(c, m); if (iv.remaining > 0 && iv.due <= lim) list.push({ key: `i:${c.id}:${m}`, date: iv.due, desc: `Fatura ${c.name}`, amount: iv.remaining, type: 'invoice', act: `data-action="payInvoice" data-id="${c.id}" data-m="${m}"` }); }
  }
  for (const w of S.wishes) { const s = w.schedule; if (s && !w.bought && s.date <= lim) list.push({ key: `w:${w.id}`, date: s.date, desc: `Compra agendada: ${w.name}${s.method === 'cartao' ? ` (${s.n}x no cartão)` : ''}`, amount: s.method === 'cartao' ? Math.ceil(s.amount / s.n) : s.amount, type: 'wish', act: `data-action="wishDue" data-id="${w.id}"` }); }
  for (const i of S.informal) { const left = infLeft(i); if (left > 0 && i.dueDate && i.dueDate <= lim) list.push({ key: `n:${i.id}`, date: i.dueDate, desc: `${i.kind === 'pagar' ? 'Pagar' : 'Receber de'} ${i.person}: ${i.desc}`, amount: left, type: i.kind === 'pagar' ? 'expense' : 'income', act: `data-action="payInformal" data-id="${i.id}"` }); }
  return list.sort((a, b) => a.date.localeCompare(b.date));
}
/* ===================== Receita que paga cada conta ===================== */
const txKey = t => t.recurringId && t.occ ? `o:${t.recurringId}:${t.occ}` : t.type === 'invoice' ? `i:${t.cardId}:${t.invoiceKey || mkey(t.date)}` : `t:${t.id}`;
function fundInfo(fk) {
  if (!FK_RE.test(fk)) return null;
  const [k, id, m] = fk.split(':');
  if (k === 't') { const t = byId(S.tx, id); return t && t.type === 'income' ? { desc: t.desc, date: txDue(t), amount: t.amount, ok: !!t.paid } : null; }
  const r = byId(S.recurring, id); if (!r || r.type !== 'income') return null;
  const t = S.tx.find(x => x.recurringId === id && x.occ === m);
  return t ? { desc: t.desc, date: txDue(t), amount: t.amount, ok: !!t.paid } : { desc: r.desc, date: dateIn(m, r.day), amount: r.amount, ok: false };
}
function billInfo(bk) {
  if (!BK_RE.test(bk)) return null;
  const [k, id, m] = bk.split(':');
  if (k === 't') { const t = byId(S.tx, id); return t ? { desc: t.desc, amount: t.amount, date: txDue(t) } : null; }
  if (k === 'o') { const r = byId(S.recurring, id); if (!r) return null; const t = S.tx.find(x => x.recurringId === id && x.occ === m); return t ? { desc: t.desc, amount: t.amount, date: txDue(t) } : { desc: r.desc, amount: r.amount, date: dateIn(m, r.day) }; }
  if (k === 'i') { const c = card(id); if (!c) return null; const iv = invoice(c, m); return { desc: `Fatura ${c.name} (${mshort(m)})`, amount: iv.total, date: iv.due }; }
  if (k === 'w') { const w = byId(S.wishes, id), sc = w?.schedule; return sc ? { desc: `Compra agendada: ${w.name}`, amount: sc.method === 'cartao' ? Math.ceil(sc.amount / sc.n) : sc.amount, date: sc.date } : null; }
  const i = byId(S.informal, id); return i ? { desc: `Pagar ${i.person}: ${i.desc}`, amount: i.amount, date: i.dueDate || i.date } : null;
}
const fundOf = bk => { const f = S.funding[bk]; return f && fundInfo(f) ? f : null; };
const fundLabel = fk => { const f = fundInfo(fk); return f ? `${f.desc} · ${fdate(f.date)}` : ''; };
function setFund(bk, fk) { if (!BK_RE.test(bk)) return; if (fk && fundInfo(fk)) S.funding[bk] = fk; else delete S.funding[bk]; }
function fundUse(fk, skip = '') { // contas já cobertas por esta receita
  let n = 0, v = 0;
  for (const [bk, f] of Object.entries(S.funding)) if (f === fk && bk !== skip) { const b = billInfo(bk); if (b) { n++; v += b.amount; } }
  return { n, v };
}
function fundChoices(m) { // receitas do mês da conta, do anterior e do seguinte: recebidas, pendentes e previstas (fixas)
  const ms = [addM(m, -1), m, addM(m, 1)], keys = new Set();
  for (const t of S.tx) if (t.type === 'income' && ms.includes(mkey(txDue(t)))) keys.add(txKey(t));
  for (const mm of ms) for (const o of occurrences(mm)) if (!o.done && o.r.type === 'income') keys.add(`o:${o.r.id}:${mm}`);
  return [...keys].map(k => ({ k, ...fundInfo(k) })).filter(x => x.desc).sort((a, b) => a.date.localeCompare(b.date));
}
const fundPill = bk => { const fk = fundOf(bk); return `<button type="button" class="fund${fk ? '' : ' add'}" data-action="fundPick" data-k="${esc(bk)}" aria-label="${fk ? 'Trocar a receita que paga esta conta' : 'Escolher a receita que paga esta conta'}">${fk ? (f => `<span aria-hidden="true">💰</span><span class="fn">${esc(f.desc)}</span><span class="fd">· ${fdate(f.date)}</span>`)(fundInfo(fk)) : '+ receita'}</button>`; };
const fundField = (bk, m) => ({ name: 'fund', type: 'select', label: 'Pago com a receita (opcional)', value: fundOf(bk) || '', options: [{ v: '', l: 'Não vincular' }, ...fundChoices(m).map(x => ({ v: x.k, l: `${x.desc} · ${fdate(x.date)} · ${money(x.amount)}${x.ok ? '' : ' (prevista)'}` }))] });
function recentPaid(days = 30) {
  const from = addDays(today(), -days), t0 = today(), out = [];
  for (const t of S.tx) {
    if (!t.paid || t.payId || !['expense', 'invoice'].includes(t.type)) continue;
    const pd = txDue(t); if (pd < from || pd > t0) continue;
    out.push({ key: txKey(t), desc: t.desc, amount: t.amount, pd, type: t.type, act: `data-action="editTx" data-id="${t.id}"` });
  }
  for (const i of S.informal) if (i.kind === 'pagar') for (const x of i.payments || []) if (x.date >= from && x.date <= t0)
    out.push({ key: `n:${i.id}`, desc: `Pago a ${i.person}: ${i.desc}`, amount: x.amount, pd: x.date, type: 'expense', act: 'data-action="nav" data-to="informais"' });
  return out.sort((a, b) => b.pd.localeCompare(a.pd));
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
    out.push({ desc: t.desc, amount: t.amount, pd, ic: esc(c.icon), color: c.color, sub: `${t.type === 'invoice' ? 'fatura' : 'lançado em'} ${t.type === 'invoice' ? mshort(t.invoiceKey || mkey(t.date)) : fdateFull(t.date)} · ${rec ? 'recebido' : 'pago'} em <b>${fdateFull(pd)}</b> · ${esc(acc(t.accountId)?.name || '')}${!rec && fundOf(txKey(t)) ? ` · 💰 ${esc(fundLabel(fundOf(txKey(t))))}` : ''}`, act: `data-action="editTx" data-id="${t.id}"`, undo: `data-action="unpayTx" data-id="${t.id}"` });
  }
  for (const i of S.informal) if ((i.kind === 'receber') === rec) for (const x of i.payments || []) if (mkey(x.date) === m)
    out.push({ desc: `${rec ? 'Recebido de' : 'Pago a'} ${i.person}: ${i.desc}`, amount: x.amount, pd: x.date, ic: '🤝', color: '#d946ef', sub: `informal · ${rec ? 'recebido' : 'pago'} em <b>${fdateFull(x.date)}</b>${x.accountId ? ' · ' + esc(acc(x.accountId)?.name || '') : ''}`, act: 'data-action="nav" data-to="informais"', undo: `data-action="unpayInf" data-id="${i.id}" data-pid="${x.id}"` });
  return out.sort((a, b) => b.pd.localeCompare(a.pd));
}
function logAct(kind, text, amount) {
  S.log.unshift({ id: uid(), at: new Date().toISOString(), kind, text: String(text).slice(0, 160), amount: Number.isFinite(amount) && amount ? amount : null });
  if (S.log.length > 1500) S.log.length = 1500;
}

/* ===================== Organizar pagamentos ===================== */
const planOf = m => (S.plan[m] ||= { o: [], x: [], d: {} });
const CK = '<svg class="ck" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M7 12.5l3.2 3.2L17 9"/></svg>';
const contaPadrao = () => (S.accounts.find(a => !SAVING_TYPES.includes(a.type)) || S.accounts[0])?.id || null;
function planItems() { // contas a pagar até o fim do mês (inclui atrasadas), na ordem de prioridade
  const m = thisMonth(), t0 = today(), fim = dateIn(m, daysIn(m));
  const dias = Math.round((new Date(fim + 'T12:00:00') - new Date(t0 + 'T12:00:00')) / 864e5);
  const P = S.plan[m] || { o: [], x: [], d: {} }, rank = new Map(P.o.map((k, i) => [k, i]));
  const todos = upcoming(dias).filter(u => u.type !== 'income' && u.key).map(u => {
    const w = u.type === 'wish' ? byId(S.wishes, u.key.slice(2)) : null;
    const dia = P.d[u.key] && mkey(P.d[u.key]) === m ? P.d[u.key] : u.date;
    return { ...u, late: u.date < t0, day: dia < t0 ? t0 : dia, debit: !(w?.schedule?.method === 'cartao') };
  });
  const ativos = todos.filter(u => !P.x.includes(u.key)).sort((a, b) => (rank.get(a.key) ?? 1e9) - (rank.get(b.key) ?? 1e9) || a.date.localeCompare(b.date));
  let bal = availableBalance();
  for (const u of ativos) { if (u.debit) bal -= u.amount; u.fica = bal; }
  return { m, ativos, removidos: todos.filter(u => P.x.includes(u.key)), bal: availableBalance(), total: ativos.reduce((s, u) => s + (u.debit ? u.amount : 0), 0) };
}
function quickPay(u) { // paga na hora, com a conta padrão da própria conta; devolve a função que desfaz
  const [k, id, m] = u.key.split(':'), d = today();
  if (k === 't') { const t = byId(S.tx, id); if (!t || t.paid) return null; const prev = { payDate: t.payDate, accountId: t.accountId }; t.paid = true; t.payDate = d; t.accountId ||= contaPadrao(); return () => { t.paid = false; t.payDate = prev.payDate; t.accountId = prev.accountId; }; }
  if (k === 'o') { const r = byId(S.recurring, id); if (!r || S.tx.some(x => x.recurringId === id && x.occ === m)) return null; const tx = { id: uid(), type: r.type, desc: r.desc, amount: r.amount, date: dateIn(m, r.day), payDate: d, accountId: r.accountId || contaPadrao(), category: r.category, paid: true, recurringId: r.id, occ: m }; S.tx.push(tx); return () => { S.tx = S.tx.filter(x => x !== tx); }; }
  if (k === 'i') { const c = card(id); if (!c) return null; const iv = invoice(c, m); if (iv.remaining <= 0) return null; const tx = { id: uid(), type: 'invoice', cardId: c.id, invoiceKey: m, desc: `Fatura ${c.name} (${mshort(m)})`, amount: iv.remaining, date: d, payDate: d, accountId: c.payAccountId || contaPadrao(), paid: true }; S.tx.push(tx); return () => { S.tx = S.tx.filter(x => x !== tx); }; }
  if (k === 'n') {
    const i = byId(S.informal, id), left = i ? infLeft(i) : 0; if (!left) return null;
    const pid = uid(), ac = contaPadrao(); (i.payments ||= []).push({ id: pid, amount: left, date: d, accountId: ac });
    const tx = ac ? { id: uid(), type: 'expense', desc: `Pago a ${i.person}: ${i.desc}`, amount: left, date: d, payDate: d, accountId: ac, category: 'informal_out', paid: true, informalId: i.id, payId: pid } : null;
    if (tx) S.tx.push(tx);
    return () => { i.payments = i.payments.filter(x => x.id !== pid); if (tx) S.tx = S.tx.filter(x => x !== tx); };
  }
  return null;
}
/* 2. Número que gira: cada dígito é uma fita de 0 a 9 que desliza até o valor novo */
function odoInner(de, para) {
  const a = BRL.format(para / 100), b = BRL.format(de / 100);
  return [...a].map((ch, i) => {
    if (!/\d/.test(ch)) return `<span class="od-c">${ch}</span>`;
    const o = b[b.length - a.length + i], from = /\d/.test(o || '') ? +o : +ch;
    return `<span class="od"><span class="od-r" style="transform:translateY(-${from * 10}%)"${from !== +ch ? ` data-to="${ch}"` : ''}>${'0123456789'.split('').map(x => `<span>${x}</span>`).join('')}</span></span>`;
  }).join('');
}
function odoHTML(nome, v, cls = '') {
  const de = ui.odo[nome] ?? v; ui.odo[nome] = v;
  return `<span class="odo ${cls}" id="odo-${nome}" role="img" aria-label="${money(v)}">${S.settings.hide ? money(v) : odoInner(de, v)}</span>`;
}
function odoRodar(root) {
  const els = $$('.od-r[data-to]', root); if (!els.length) return;
  void root.offsetWidth;
  requestAnimationFrame(() => els.forEach((e, i) => { e.style.transitionDelay = `${(els.length - i) * 35}ms`; e.style.transform = `translateY(-${e.dataset.to * 10}%)`; e.removeAttribute('data-to'); }));
}
function odoSet(nome, v) {
  const el = $('#odo-' + nome); const de = ui.odo[nome] ?? v; ui.odo[nome] = v;
  if (!el) return;
  el.setAttribute('aria-label', money(v));
  if (S.settings.hide) { el.textContent = money(v); return; }
  el.innerHTML = odoInner(de, v); odoRodar(el);
}
const plRowEl = key => $$('#view .pl-row').find(r => r.dataset.k === key);
function colapsar(row, fim) { // a linha encolhe até sumir e a lista sobe
  if (!row || calmo() || !row.animate) return fim();
  const h = row.offsetHeight, mb = getComputedStyle(row).marginBottom;
  row.classList.add('saindo');
  row.animate([{ height: h + 'px', marginBottom: mb, opacity: 1 }, { height: '0px', marginBottom: '0px', opacity: 0 }], { duration: 340, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }).onfinish = fim;
}
function planPagar(key, { swipe } = {}) {
  const u = planItems().ativos.find(x => x.key === key); if (!u) return render();
  const row = plRowEl(key);
  if (u.type === 'wish') { render(); return A.wishDue({ id: u.key.slice(2) }); }
  if (!S.accounts.length) { render(); return needAccount(); }
  const undo = quickPay(u);
  if (!undo) { render(); return toast('Não foi possível pagar por aqui. Abra a conta para pagar.', 'err'); }
  logAct('pay', `Pago: ${u.desc}`, u.amount); const logId = S.log[0].id;
  save();
  odoSet('bal', availableBalance()); // o saldo gira na hora; o "depois de tudo" não muda
  // 8. Certinho que se desenha, depois a linha some
  if (row) { row.classList.add(swipe ? 'pago' : 'pagando'); setTimeout(() => colapsar(row, render), calmo() ? 0 : 700); } else render();
  toast(`Pago: ${u.desc}`, '', { label: 'Desfazer', fn: () => { undo(); S.log = S.log.filter(l => l.id !== logId); save(); render(); toast('Pagamento desfeito'); } });
}
function planRemover(key) {
  const m = thisMonth(), P = planOf(m); if (P.x.includes(key)) return;
  const u = planItems().ativos.find(x => x.key === key);
  P.x.push(key); save();
  const r = planItems(); odoSet('after', r.bal - r.total);
  colapsar(plRowEl(key), render);
  toast(`Removida da lista: ${u?.desc || 'conta'}`, '', { label: 'Desfazer', fn: () => { P.x = P.x.filter(k => k !== key); save(); render(); } });
}
function planReordenar(keys) { // grava a nova ordem; no modo por dia só a ordem daquele dia muda
  const m = thisMonth(), P = planOf(m), atual = planItems().ativos.map(u => u.key), set = new Set(keys);
  const pos = atual.map((k, i) => set.has(k) ? i : -1).filter(i => i >= 0);
  pos.forEach((p, j) => { atual[p] = keys[j]; });
  P.o = atual; save();
}
/* 4. Arrastar que levanta: segure a alça, a linha sobe e as outras abrem espaço */
function plArrastar(e, row) {
  const list = row.parentElement, rows = $$(':scope > .pl-row', list), i0 = rows.indexOf(row);
  if (rows.length < 2) return;
  e.preventDefault();
  const grip = e.target.closest('.pl-grip'), sy0 = scrollY, y0 = e.clientY;
  const box = rows.map(r => r.getBoundingClientRect()), mids = box.map(b => b.top + b.height / 2);
  const h = box[i0].height + parseFloat(getComputedStyle(row).marginBottom);
  let alvo = i0, yAt = e.clientY, loop = 0;
  grip.setPointerCapture(e.pointerId);
  row.classList.add('levantado'); list.classList.add('arrastando'); navigator.vibrate?.(10);
  const passo = () => {
    const dy = yAt - y0 + (scrollY - sy0);
    row.style.transform = `translateY(${dy}px)`;
    const c = mids[i0] + dy - (scrollY - sy0) + (scrollY - sy0);
    let t = i0; while (t < rows.length - 1 && c > mids[t + 1]) t++; while (t > 0 && c < mids[t - 1]) t--;
    if (t !== alvo) { alvo = t; navigator.vibrate?.(5); rows.forEach((r, j) => { if (j === i0) return; const s = j > i0 && j <= t ? -h : j < i0 && j >= t ? h : 0; r.style.transform = s ? `translateY(${s}px)` : ''; }); }
    const z = 90; if (yAt < z) scrollBy(0, -8); else if (yAt > innerHeight - z - 60) scrollBy(0, 8);
    loop = requestAnimationFrame(passo);
  };
  const mover = ev => { yAt = ev.clientY; };
  const soltar = () => {
    cancelAnimationFrame(loop); grip.removeEventListener('pointermove', mover); grip.removeEventListener('pointerup', soltar); grip.removeEventListener('pointercancel', soltar);
    const fimY = alvo > i0 ? box[alvo].bottom - box[i0].bottom : alvo < i0 ? box[alvo].top - box[i0].top : 0;
    row.style.transition = 'transform .26s cubic-bezier(.22,1,.36,1)'; row.style.transform = `translateY(${fimY - (scrollY - sy0) + (scrollY - sy0)}px)`;
    row.classList.remove('levantado');
    setTimeout(() => {
      if (alvo !== i0) { const keys = rows.map(r => r.dataset.k); keys.splice(alvo, 0, keys.splice(i0, 1)[0]); planReordenar(keys); }
      list.classList.remove('arrastando'); render();
      const g = plRowEl(row.dataset.k)?.querySelector('.pl-grip'); if (g && e.pointerType !== 'touch') g.focus({ preventScroll: true });
    }, calmo() ? 0 : 270);
  };
  grip.addEventListener('pointermove', mover); grip.addEventListener('pointerup', soltar); grip.addEventListener('pointercancel', soltar);
  loop = requestAnimationFrame(passo);
}
/* 7. Arrastar pro lado: → paga, ← remove da lista */
function plDeslizar(e, row) {
  const card = $('.pl-card', row), x0 = e.clientX, y0 = e.clientY, w = row.offsetWidth, lim = Math.min(130, w * .34);
  let dx = 0, ativo = false;
  const mover = ev => {
    const mx = ev.clientX - x0, my = ev.clientY - y0;
    if (!ativo) {
      if (Math.abs(my) > 10 && Math.abs(my) > Math.abs(mx)) return fim();
      if (Math.abs(mx) < 10) return;
      ativo = true; row.setPointerCapture?.(ev.pointerId); row.classList.add('deslizando');
    }
    dx = mx;
    const a = Math.abs(dx), r = a > lim ? lim + (a - lim) * .35 : a;
    card.style.transform = `translateX(${Math.sign(dx) * r}px)`;
    row.dataset.lado = dx > 0 ? 'pay' : 'del';
    row.style.setProperty('--prog', Math.min(1, a / lim).toFixed(2));
    const armado = a >= lim; if (armado !== row.classList.contains('armado')) { row.classList.toggle('armado', armado); if (armado) navigator.vibrate?.(8); }
  };
  const fim = () => {
    removeEventListener('pointermove', mover); removeEventListener('pointerup', fim); removeEventListener('pointercancel', fim);
    if (!ativo) return;
    const bloq = ev => { ev.stopPropagation(); ev.preventDefault(); };
    row.addEventListener('click', bloq, true); setTimeout(() => row.removeEventListener('click', bloq, true), 350);
    if (Math.abs(dx) >= lim) {
      const lado = dx > 0 ? 1 : -1, acao = lado > 0 ? 'pay' : 'del';
      card.style.transition = 'transform .28s cubic-bezier(.4,0,.2,1)'; card.style.transform = `translateX(${lado * w * 1.05}px)`;
      setTimeout(() => acao === 'pay' ? planPagar(row.dataset.k, { swipe: true }) : planRemover(row.dataset.k), calmo() ? 0 : 260);
    } else {
      card.style.transition = 'transform .42s cubic-bezier(.34,1.56,.64,1)'; card.style.transform = '';
      setTimeout(() => { row.classList.remove('deslizando', 'armado'); card.style.transition = ''; }, 420);
    }
  };
  addEventListener('pointermove', mover); addEventListener('pointerup', fim); addEventListener('pointercancel', fim);
}
/* 9. Carrossel com profundidade: os dias giram em 3D; o do centro é o escolhido */
function plCarrossel(car) {
  const cards = $$('.pl-day', car); if (!cards.length) return;
  const pintar = () => {
    const cx = car.scrollLeft + car.clientWidth / 2;
    for (const c of cards) {
      const d = (c.offsetLeft + c.offsetWidth / 2 - cx) / (c.offsetWidth + 12), a = Math.min(Math.abs(d), 2.4);
      c.style.transform = `perspective(700px) rotateY(${clamp(-d * 34, -62, 62)}deg) scale(${(1 - a * .14).toFixed(3)})`;
      c.style.opacity = (1 - a * .3).toFixed(2); c.style.zIndex = String(10 - Math.round(a * 3));
    }
  };
  const sel = $('.pl-day.on', car) || cards[0];
  car.scrollLeft = sel.offsetLeft + sel.offsetWidth / 2 - car.clientWidth / 2;
  pintar();
  let raf = 0, t = 0;
  const escolher = () => {
    const cx = car.scrollLeft + car.clientWidth / 2;
    let best = cards[0]; for (const c of cards) if (Math.abs(c.offsetLeft + c.offsetWidth / 2 - cx) < Math.abs(best.offsetLeft + best.offsetWidth / 2 - cx)) best = c;
    if (best.dataset.day !== ui.planDay) { ui.planDay = best.dataset.day; render(); }
  };
  car.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; pintar(); }); clearTimeout(t); t = setTimeout(escolher, 160); }, { passive: true });
}
function initPlan(view) {
  odoRodar(view);
  for (const l of $$('.pl-list', view)) l.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    const row = e.target.closest('.pl-row'); if (!row || row.classList.contains('saindo')) return;
    if (e.target.closest('.pl-grip')) return plArrastar(e, row);
    if (e.target.closest('.pl-pay')) return;
    plDeslizar(e, row);
  });
  const car = $('#plCar', view); if (car) plCarrossel(car);
}
const plRow = (u, i) => `<div class="pl-row" data-k="${esc(u.key)}">
  <div class="pl-bg" aria-hidden="true"><span class="pay">${CK} Pagar</span><span class="del">Remover ${icon('trash', 18)}</span></div>
  <div class="pl-card${u.debit && u.fica < 0 ? ' falta' : ''}">
    <button type="button" class="pl-grip" aria-label="Mudar a prioridade de ${esc(u.desc)} (arraste ou use as setas)">${icon('grip', 18)}</button>
    <span class="pl-n">${i + 1}</span>
    <div class="grow pl-info" data-action="planMenu" data-k="${esc(u.key)}" role="button" tabindex="0"><div class="t">${esc(u.desc)}</div><div class="s">${u.late ? '<span class="neg">Atrasada · </span>' : ''}vence ${fdate(u.date)}${ui.planMode === 'dia' ? '' : ` · pagar ${u.day === today() ? 'hoje' : 'em ' + fdate(u.day)}`}</div></div>
    <div class="pl-r"><div class="amt">${signed(u.amount, '-')}</div><div class="pl-fica${u.debit && u.fica < 0 ? ' neg' : ''}">${u.debit ? (u.fica < 0 ? 'falta ' + money(-u.fica) : 'fica ' + money(u.fica)) : 'no cartão'}</div></div>
    <button type="button" class="pl-pay" data-action="planPay" data-k="${esc(u.key)}" aria-label="Pagar ${esc(u.desc)}">${CK}</button>
  </div></div>`;
function planDias(ativos) {
  const dias = [...new Set(ativos.map(u => u.day))].sort();
  const sel = dias.includes(ui.planDay) ? ui.planDay : dias[0]; ui.planDay = sel;
  const doDia = ativos.filter(u => u.day === sel), soma = doDia.reduce((s, u) => s + u.amount, 0);
  return `<div class="pl-car" id="plCar" role="tablist" aria-label="Dias com contas">${dias.map(d => { const its = ativos.filter(u => u.day === d); return `<button type="button" role="tab" aria-selected="${d === sel}" class="pl-day${d === sel ? ' on' : ''}" data-action="planDaySel" data-day="${d}"><small>${d === today() ? 'Hoje' : WEEK[new Date(d + 'T12:00:00').getDay()].slice(0, 3)}</small><b>${+d.slice(8)}</b><span>${its.length} conta(s)</span><strong>${money(its.reduce((s, u) => s + u.amount, 0))}</strong>${its.some(u => u.late) ? '<i class="pl-late">atrasada</i>' : ''}</button>`; }).join('')}</div>
  <div class="sec-head"><h2>${sel === today() ? 'Hoje' : dayLabel(sel)}</h2><span class="muted">${doDia.length} conta(s) · ${money(soma)}</span></div>
  <div class="pl-list">${doDia.map(u => plRow(u, ativos.indexOf(u))).join('')}</div>`;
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
/* Movimento: microinterações curtas, só transform/opacity/clip-path, e nada quando o sistema pede menos movimento */
const calmo = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const temVT = () => !!document.startViewTransition && !calmo();
let origem = null; // elemento tocado na ação atual: o modal "cresce" a partir dele
function transicao(update, fim = () => {}) {
  const t = document.startViewTransition(update);
  t.ready.catch(() => {});
  t.finished.then(fim, fim);
}
function pulsar(el) {
  if (!el?.animate || calmo()) return;
  el.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.15)' }, { transform: 'scale(1)' }], { duration: 260, easing: 'cubic-bezier(.34,1.56,.64,1)' });
}
function openModal(html, { wide } = {}) {
  const root = $('#modal-root'), de = origem;
  origem = null;
  // posição do elemento tocado, lida antes de trocar o DOM (o toque pode ter sido dentro do modal anterior)
  const o = !calmo() && de?.isConnected && de.getClientRects().length ? de.getBoundingClientRect() : null;
  root.innerHTML = `<div class="modal-back${o ? ' cresce' : ''}"><div class="modal${wide ? ' wide' : ''}" role="dialog" aria-modal="true">${html}</div></div>`;
  const back = root.firstElementChild, modal = back.firstElementChild;
  back.addEventListener('mousedown', e => { if (e.target === back) closeModal(); });
  document.body.classList.add('noscroll');
  if (o) expandir(modal, o);
  setTimeout(() => { if (back.isConnected && !matchMedia('(pointer:coarse)').matches) { const f = $('input:not([type=radio]):not([type=checkbox]),select,textarea', back); f && f.focus({ preventScroll: true }); } }, o ? 480 : 60);
  return modal;
}
/* FLIP: o próprio modal (um único elemento) sai da posição do item tocado e se abre até o tamanho final */
function expandir(el, o, cartao = false) {
  const r = el.getBoundingClientRect();
  if (!r.width || !el.animate || calmo()) return;
  const dx = o.left + o.width / 2 - (r.left + r.width / 2), dy = o.top + o.height / 2 - (r.top + r.height / 2);
  if (cartao) { // o cartão tocado vira o cartão grande do detalhe
    el.style.animation = 'none';
    const k = o.width / r.width;
    el.animate([{ transform: `translate(${dx}px,${dy}px) scale(${k})` }, { transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.22,1,.36,1)' });
    return;
  }
  const t = Math.max(0, (r.height - o.height) / 2), l = Math.max(0, (r.width - o.width) / 2);
  el.animate([
    { transform: `translate(${dx}px,${dy}px)`, clipPath: `inset(${t}px ${l}px round 16px)`, opacity: 0.6 },
    { transform: 'translate(0,0)', clipPath: 'inset(0px 0px round 0px)', opacity: 1 }
  ], { duration: 460, easing: 'cubic-bezier(.22,1,.36,1)' });
}
function closeModal() {
  const back = $('#modal-root .modal-back');
  document.body.classList.remove('noscroll');
  if (!back) return;
  if (calmo()) { back.remove(); return; }
  back.classList.add('closing');
  setTimeout(() => back.remove(), 300);
}

function fieldHTML(f) {
  if (f.type === 'html') return f.html;
  const id = 'f_' + f.name, v = f.value ?? '';
  const sif = f.showIf ? ` data-show-if="${esc(f.showIf)}"` : '';
  const req = f.required ? ' required' : '';
  let input;
  switch (f.type) {
    case 'select': input = `<select id="${id}" name="${f.name}">${f.options.map(o => `<option value="${esc(o.v)}"${String(o.v) === String(v) ? ' selected' : ''}>${esc(o.l)}</option>`).join('')}</select>`; break;
    case 'file': input = `<input id="${id}" name="${f.name}" type="file" class="file-in" accept="image/*,application/pdf" multiple>`; break;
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
    else if (f.type === 'file') o[f.name] = [...(form.elements[f.name]?.files || [])];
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
function toast(msg, kind = '', acao) {
  const el = document.createElement('div'); el.className = 'toast ' + kind; el.textContent = msg;
  let t = 0;
  const sair = () => { clearTimeout(t); if (el.classList.contains('out')) return; el.classList.add('out'); setTimeout(() => el.remove(), 300); };
  if (acao) { $$('#toast-root .toast.acao').forEach(o => o._sair?.()); el.classList.add('acao'); el._sair = sair; const b = document.createElement('button'); b.type = 'button'; b.className = 'toast-btn'; b.textContent = acao.label; b.addEventListener('click', () => { sair(); acao.fn(); }); el.append(b); }
  $('#toast-root').appendChild(el);
  t = setTimeout(sair, acao ? 6000 : kind === 'err' ? 4200 : 2400);
  return sair;
}
function needAccount() {
  confirmBox('Você ainda não tem nenhuma conta. Crie uma conta (ex.: conta corrente ou carteira) para registrar movimentações.', () => accountForm(), 'Criar conta', false);
}

/* ===================== Formulários de domínio ===================== */
function txForm(t, type = 'expense', preset = {}) {
  if (t && ['invoice', 'save', 'withdraw', 'adjust'].includes(t.type)) return moveEditForm(t);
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
      { name: 'files', type: 'file', label: `Comprovante / nota fiscal (foto ou PDF)${t.att ? ` · ${t.att} anexado(s)` : ''}` },
    ],
    intro: (linked ? `<div class="preview">Lançamento gerado pela recorrência <b>${esc(linked.desc)}</b> (${mshort(t.occ)}).</div>` : '') + (scheduling ? '<div class="preview">A conta fica <b>pendente</b> até você confirmar o pagamento, e aparece nos vencimentos e nos lembretes.</div>' : ''),
    extraBtns: (!isNew ? attBtn(t) : '') + (!isNew && io ? (t.paid ? `<button type="button" class="btn ghost" data-action="unpayTx" data-id="${t.id}">↩ Desfazer pagamento</button>` : `<button type="button" class="btn ghost" data-action="payTx" data-id="${t.id}">✓ Confirmar pagamento</button>`) : ''),
    onSubmit(v) {
      const n0 = S.tx.length, r = txSubmit(v);
      const ent = isNew ? (S.tx.length > n0 ? S.tx[S.tx.length - 1] : null) : t;
      if (v.files.length && ent && typeof r !== 'string') setTimeout(() => addAttachments(ent, v.files), 0);
      return r;
    },
    onDelete: isNew ? null : () => { S.tx = S.tx.filter(x => x !== t); attPurge(t.id); },
  });
  function txSubmit(v) {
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
  }
}
const attBtn = x => `<button type="button" class="btn ghost" data-action="atts" data-id="${x.id}">📎 ${x.att ? `Anexos (${x.att})` : 'Anexos'}</button>`;
function confirmPayForm(t) {
  const inc = t.type === 'income';
  openForm({
    title: inc ? 'Confirmar recebimento' : 'Confirmar pagamento',
    intro: `<div class="preview"><b>${esc(t.desc)}</b> · ${money(t.amount, 1)}<br>Lançado em ${fdateFull(t.date)} · vencimento ${fdateFull(txDue(t))}</div>`,
    fields: [
      { name: 'payDate', type: 'date', label: inc ? 'Data do recebimento' : 'Data do pagamento', value: today(), required: true, half: true },
      { name: 'accountId', type: 'select', label: 'Conta', options: accOpts(), value: t.accountId, half: true },
      ...(inc ? [] : [fundField(txKey(t), mkey(txDue(t)))]),
      { name: 'files', type: 'file', label: 'Anexar comprovante (opcional)' },
    ],
    submit: inc ? 'Confirmar recebimento' : 'Confirmar pagamento', cancel: 'Não confirmar',
    log: () => ['pay', `${inc ? 'Recebido' : 'Pago'}: ${t.desc}`, t.amount],
    onSubmit(v) { t.paid = true; t.payDate = v.payDate; t.accountId = v.accountId; if (!inc) setFund(txKey(t), v.fund); if (v.files.length) setTimeout(() => addAttachments(t, v.files), 0); return { msg: inc ? 'Recebimento confirmado ✓' : 'Pagamento confirmado ✓' }; },
  });
}
function moveEditForm(t) {
  const labels = { invoice: 'Pagamento de fatura', save: 'Depósito no cofrinho', withdraw: 'Retirada do cofrinho', adjust: 'Ajuste de saldo' };
  const adj = t.type === 'adjust';
  openForm({
    title: labels[t.type],
    intro: adj ? '<div class="preview">Ajuste feito para o saldo do app bater com o saldo real do banco. Não conta como receita nem despesa nos relatórios.</div>' : '',
    fields: [
      ...(adj ? [{ name: 'sign', type: 'seg', label: 'Direção', value: String(t.sign < 0 ? -1 : 1), options: [{ v: '1', l: '+ Somar ao saldo' }, { v: '-1', l: '− Subtrair do saldo' }] }] : []),
      { name: 'amount', type: 'money', label: 'Valor', value: t.amount, required: true, half: true },
      { name: 'date', type: 'date', label: 'Data', value: t.date, required: true, half: true },
      { name: 'accountId', type: 'select', label: 'Conta', value: t.accountId || '', options: [...(['invoice', 'adjust'].includes(t.type) ? [] : [{ v: '', l: 'Fora das contas (rendimento/ajuste)' }]), ...accOpts()] },
      { name: 'desc', label: 'Descrição', value: t.desc || '' },
      { name: 'files', type: 'file', label: `Comprovante (foto ou PDF)${t.att ? ` · ${t.att} anexado(s)` : ''}` },
    ],
    extraBtns: attBtn(t),
    onSubmit(v) {
      Object.assign(t, { amount: v.amount, date: v.date, accountId: v.accountId || null, desc: v.desc || t.desc });
      if (adj) { t.sign = v.sign === '-1' ? -1 : 1; t.payDate = v.date; }
      if (v.files.length) setTimeout(() => addAttachments(t, v.files), 0);
    },
    onDelete: () => { S.tx = S.tx.filter(x => x !== t); attPurge(t.id); },
  });
}
function adjustForm(a) {
  const cur = accBalance(a);
  openForm({
    title: `Ajustar saldo · ${a.name}`,
    intro: `<div class="preview">Saldo no Dinheirado: <b>${money(cur, 1)}</b><br>Digite o saldo que aparece no app do banco. A diferença vira um <b>ajuste de saldo</b> (não entra como receita/despesa).</div>`,
    fields: [
      { name: 'real', type: 'money', label: 'Saldo real hoje (use − se negativo)', value: '', required: false, half: true },
      { name: 'date', type: 'date', label: 'Data', value: today(), required: true, half: true },
      { type: 'html', html: '<div class="preview" id="pv"></div>' },
    ],
    submit: 'Ajustar',
    onInput(v, form) { const pv = $('#pv', form); if (!pv) return; const d = Number.isNaN(v.real) ? null : v.real - cur; pv.innerHTML = d == null ? 'Valor inválido.' : d === 0 ? '✓ Saldo já confere.' : `Ajuste de <b class="${d > 0 ? 'pos' : 'neg'}">${d > 0 ? '+' : '−'} ${money(Math.abs(d), 1)}</b>`; },
    log: v => ['adj', `Saldo ajustado: ${a.name} → ${money(v.real, 1)}`, Math.abs(v.real - cur)],
    onSubmit(v) {
      if (Number.isNaN(v.real)) return 'Valor inválido. Use o formato 1.234,56';
      const d = v.real - cur; if (!d) return 'O saldo já confere — nenhum ajuste necessário.';
      S.tx.push({ id: uid(), type: 'adjust', sign: d > 0 ? 1 : -1, amount: Math.abs(d), date: v.date, payDate: v.date, accountId: a.id, paid: true, desc: 'Ajuste de saldo' });
      return { msg: 'Saldo ajustado ✓' };
    },
  });
}
function anticipateForm(p) {
  const c = card(p.cardId); if (!c) return;
  const open = currentInvoiceKey(c), due = dueInvoice(c).key;
  const targets = [...new Set([due, open, addM(open, 1)])].filter(k => invoice(c, k).status !== 'paga' || k === open);
  const movable = k => Array.from({ length: p.n }, (_, i) => i).filter(i => !p.moves?.[i] && instKey(p, i) > k);
  openForm({
    title: `Antecipar parcelas · ${p.desc}`,
    intro: `<div class="preview">As últimas parcelas são trazidas para a fatura escolhida. Se o banco der desconto pela antecipação, informe o valor total do desconto.</div>`,
    fields: [
      { name: 'target', type: 'select', label: 'Pagar na fatura de', value: open, options: targets.map(k => ({ v: k, l: `${mlabel(k)} (vence ${fdate(invoiceDates(c, k).due)})` })) },
      { name: 'qty', type: 'number', label: 'Quantas parcelas antecipar', value: Math.max(1, movable(open).length), min: 1, max: 72, half: true },
      { name: 'disc', type: 'money', label: 'Desconto total (opcional)', value: '', half: true },
      { type: 'html', html: '<div class="preview" id="pv"></div>' },
    ],
    submit: 'Antecipar',
    onInput(v, form) {
      const pv = $('#pv', form), mv = movable(v.target), q = clamp(v.qty | 0, 0, mv.length), idx = mv.slice(-q);
      const gross = idx.reduce((s, i) => s + instAmount(p, i), 0), disc = Number.isNaN(v.disc) ? 0 : Math.min(v.disc, gross);
      pv.innerHTML = !mv.length ? 'Não há parcelas futuras para antecipar nesta fatura.' : `Disponíveis: <b>${mv.length}</b> parcela(s). Antecipando <b>${q}</b> (${idx.map(i => i + 1).join(', ')}): <b>${money(gross - disc, 1)}</b>${disc ? ` <span class="pos">(economia de ${money(disc, 1)})</span>` : ''} entram na fatura de ${mlabel(v.target)}.`;
    },
    log: v => ['ant', `Parcelas antecipadas: ${p.desc} (${v.qty}x → ${mshort(v.target)})`, null],
    onSubmit(v) {
      const mv = movable(v.target); if (!mv.length) return 'Não há parcelas futuras para antecipar nesta fatura.';
      const q = clamp(v.qty | 0, 1, mv.length), idx = mv.slice(-q);
      const gross = idx.reduce((s, i) => s + instAmount(p, i), 0), disc = Number.isNaN(v.disc) ? 0 : Math.min(v.disc || 0, gross);
      p.moves = { ...(p.moves || {}) }; p.disc = { ...(p.disc || {}) };
      let restD = disc;
      idx.forEach((i, j) => { p.moves[i] = v.target; const d = j === idx.length - 1 ? restD : Math.min(restD, Math.round(disc * instAmount(p, i) / gross)); if (d > 0) p.disc[i] = d; restD -= d; });
      return { msg: `${q} parcela(s) antecipada(s) ✓` };
    },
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
      { name: 'files', type: 'file', label: `Comprovante / nota fiscal${p.att ? ` · ${p.att} anexado(s)` : ''}` },
    ],
    intro: !isNew && hasMoves(p) ? `<div class="preview">⚡ ${Object.keys(p.moves).length} parcela(s) antecipada(s)${Object.values(p.disc || {}).reduce((s, x) => s + x, 0) ? ` · desconto de ${money(Object.values(p.disc).reduce((s, x) => s + x, 0), 1)}` : ''}.</div>` : '',
    extraBtns: isNew ? '' : attBtn(p) + (p.n > 1 && p.total > 0 ? (hasMoves(p) ? `<button type="button" class="btn ghost" data-action="unanticipate" data-id="${p.id}">↩ Desfazer antecipação</button>` : `<button type="button" class="btn ghost" data-action="anticipate" data-id="${p.id}">⚡ Antecipar</button>`) : ''),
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
      if (!isNew && hasMoves(p) && (data.n !== p.n || data.total !== p.total || data.firstKey !== p.firstKey || data.cardId !== p.cardId)) { delete p.moves; delete p.disc; }
      let ent = p;
      if (isNew) S.purchases.push(ent = { id: uid(), created: today(), ...data }); else Object.assign(p, data);
      if (v.files.length) setTimeout(() => addAttachments(ent, v.files), 0);
      return { msg: n > 1 ? `Compra em ${n}x registrada ✓` : 'Compra registrada ✓' };
    },
    onDelete: isNew ? null : () => { S.purchases = S.purchases.filter(x => x !== p); attPurge(p.id); },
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
      S.purchases.filter(p => p.cardId === c.id).forEach(p => attPurge(p.id));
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
    extraBtns: isNew ? '' : `<button type="button" class="btn ghost" data-action="adjust" data-id="${a.id}">⚖️ Ajustar saldo</button>`,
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
      ...(isInc ? [] : [fundField(`o:${r.id}:${m}`, m)]),
    ],
    submit: isInc ? 'Confirmar recebimento' : 'Confirmar pagamento', cancel: 'Não confirmar',
    extraBtns: `<button type="button" class="btn ghost" data-action="skipOcc" data-id="${r.id}" data-m="${m}">Pular este mês</button>`,
    log: v => ['pay', `${isInc ? 'Recebido' : 'Pago'}: ${r.desc} (${mshort(m)})`, v.amount],
    onSubmit(v) {
      S.tx.push({ id: uid(), type: r.type, desc: r.desc, amount: v.amount, date: due, payDate: v.date, accountId: v.accountId, category: r.category, paid: true, recurringId: r.id, occ: m });
      if (!isInc) setFund(`o:${r.id}:${m}`, v.fund);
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
      fundField(`i:${c.id}:${key}`, key),
    ],
    submit: 'Confirmar pagamento', cancel: 'Não confirmar',
    log: v => ['pay', `Fatura paga: ${c.name} (${mshort(key)})`, v.amount],
    onSubmit(v) {
      S.tx.push({ id: uid(), type: 'invoice', cardId: c.id, invoiceKey: key, desc: `Fatura ${c.name} (${mshort(key)})`, amount: v.amount, date: v.date, payDate: v.date, accountId: v.accountId, paid: true });
      setFund(`i:${c.id}:${key}`, v.fund);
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
function wishForm(w, then) {
  const isNew = !w;
  w = w || { priority: 'media', method: S.cards.length ? 'cartao' : 'avista', n: 1, potId: '', discount: 0, interest: 0, category: 'compras' };
  openForm({
    title: isNew ? (then === 'schedule' ? 'Agendar compra' : 'Planejar compra futura') : 'Editar compra planejada',
    intro: then === 'schedule' ? '<div class="preview">1º passo: o que você vai comprar. Em seguida você escolhe a data e a forma de pagamento.</div>' : '',
    fields: [
      { name: 'name', label: 'O que você quer comprar?', value: w.name || '', required: true, placeholder: 'Ex.: Celular novo, geladeira, viagem…' },
      { name: 'price', type: 'money', label: 'Preço (parcelado / cheio)', value: w.price ?? '', required: true, half: true },
      { name: 'target', type: 'date', label: 'Quando quer comprar', value: w.target || '', half: true },
      { name: 'discount', type: 'number', label: 'Desconto à vista (%)', value: w.discount || 0, min: 0, max: 90, half: true },
      { name: 'interest', type: 'number', label: 'Juros do parcelamento (% a.m.)', value: w.interest || 0, min: 0, max: 30, half: true, hint: '0 = sem juros' },
      { name: 'priority', type: 'seg', label: 'Prioridade', value: w.priority, options: [{ v: 'alta', l: 'Alta' }, { v: 'media', l: 'Média' }, { v: 'baixa', l: 'Baixa' }] },
      { name: 'method', type: 'seg', label: 'Forma de pagamento pretendida', value: w.method, options: [{ v: 'avista', l: 'À vista' }, ...(S.cards.length ? [{ v: 'cartao', l: 'Cartão parcelado' }] : [])] },
      ...(S.cards.length ? [
        { name: 'cardId', type: 'select', label: 'Cartão', options: cardOpts(), value: w.cardId, half: true, showIf: 'method=cartao' },
        { name: 'n', type: 'number', label: 'Parcelas', value: w.n, min: 1, max: 72, half: true, showIf: 'method=cartao' },
      ] : []),
      { name: 'category', type: 'select', label: 'Categoria', options: catOpts('expense'), value: w.category || 'compras', half: true },
      { name: 'potId', type: 'select', label: 'Juntar dinheiro no cofrinho', value: w.potId, half: true, options: [{ v: '', l: 'Não vincular' }, { v: '__new', l: '+ Criar cofrinho para esta compra' }, ...S.pots.map(p => ({ v: p.id, l: `${p.icon} ${p.name}` }))] },
      { type: 'html', html: '<div class="preview" id="pv"></div>' },
      { name: 'link', type: 'url', label: 'Link do produto (opcional)', value: w.link || '', placeholder: 'https://…' },
      { name: 'notes', type: 'textarea', label: 'Observações', value: w.notes || '' },
    ],
    onInput(v, form) {
      const pv = $('#pv', form); if (!pv) return;
      const price = Number.isNaN(v.price) ? 0 : v.price; if (!price) { pv.innerHTML = 'Informe o preço para comparar as formas de pagamento.'; return; }
      pv.innerHTML = payCompare({ ...w, price, discount: +v.discount || 0, interest: +v.interest || 0, n: v.n | 0 || w.n || 1, method: v.method });
    },
    onSubmit(v) {
      if (v.link && !/^https?:\/\//i.test(v.link)) return 'O link deve começar com http:// ou https://';
      let potId = v.potId;
      if (potId === '__new') { potId = uid(); S.pots.push({ id: potId, name: v.name, icon: '🎯', color: PALETTE[4], goal: Math.round(v.price * (1 - (+v.discount || 0) / 100)), deadline: v.target, initial: 0, created: today() }); }
      const data = { name: v.name, price: v.price, target: v.target, priority: v.priority, method: v.method || 'avista', cardId: v.cardId || S.cards[0]?.id || '', n: clamp(v.n | 0 || 1, 1, 72), potId, link: v.link, notes: v.notes, discount: clamp(+v.discount || 0, 0, 90), interest: clamp(+v.interest || 0, 0, 30), category: v.category || 'compras' };
      let ent = w;
      if (isNew) S.wishes.push(ent = { id: uid(), created: today(), bought: null, schedule: null, priceHistory: [{ d: today(), v: v.price, note: '' }], ...data });
      else { if (v.price !== w.price) (w.priceHistory ||= []).push({ d: today(), v: v.price, note: 'editado' }); Object.assign(w, data); }
      if (then === 'schedule') setTimeout(() => scheduleWishForm(ent), 0);
      return { msg: then === 'schedule' ? 'Agora escolha a data ⏰' : 'Salvo ✓' };
    },
    onDelete: isNew ? null : () => { S.wishes = S.wishes.filter(x => x !== w); },
  });
}
/* Comparativo à vista × parcelado */
function payCompare(w) {
  const cash = cashPrice(w), n = Math.max(1, w.n || 1), ip = instPlan(w.price, n, w.interest);
  const diff = ip.total - cash;
  const best = diff > 0 ? 'cash' : 'inst';
  return `<div class="cmp"><div class="${best === 'cash' ? 'best' : ''}"><small>À vista${w.discount ? ` (−${w.discount}%)` : ''}</small><b>${money(cash, 1)}</b></div><div class="${best === 'inst' ? 'best' : ''}">${n > 1 ? `<small>${n}x ${w.interest ? `com ${String(w.interest).replace('.', ',')}% a.m.` : 'sem juros'}</small><b>${n}x de ${money(ip.pmt, 1)}</b><small>total ${money(ip.total, 1)}</small>` : `<small>Preço cheio (sem desconto)</small><b>${money(w.price, 1)}</b>`}</div></div>
    <div style="margin-top:6px">${diff > 0 ? `💡 Pagar à vista economiza <b class="pos">${money(diff, 1)}</b>.` : n > 1 ? '💡 Parcelado sem juros e sem desconto à vista: parcelar mantém seu dinheiro rendendo.' : '💡 Mesmo valor nas duas formas.'}</div>`;
}
function priceForm(w) {
  openForm({
    title: `Atualizar preço · ${w.name}`,
    intro: `<div class="preview">Preço atual: <b>${money(w.price, 1)}</b>. Registre o preço que você encontrou para acompanhar se está subindo ou caindo.</div>`,
    fields: [
      { name: 'price', type: 'money', label: 'Novo preço', value: '', required: true, half: true },
      { name: 'd', type: 'date', label: 'Data', value: today(), required: true, half: true },
      { name: 'note', label: 'Loja / observação (opcional)', value: '', maxlength: 60 },
    ],
    log: v => ['wish', `Preço atualizado: ${w.name} → ${money(v.price, 1)}`, v.price],
    onSubmit(v) {
      (w.priceHistory ||= []).push({ d: v.d, v: v.price, note: v.note }); w.priceHistory.sort((a, b) => a.d.localeCompare(b.d));
      if (w.priceHistory.length > 60) w.priceHistory.splice(0, w.priceHistory.length - 60);
      w.price = w.priceHistory[w.priceHistory.length - 1].v;
      return { msg: 'Preço atualizado ✓' };
    },
  });
}
/* Agendar (ou reagendar) a compra: data + forma; entra na projeção, nos vencimentos e nos lembretes */
function scheduleWishForm(w) {
  const s = w.schedule || { date: w.target && w.target >= today() ? w.target : addDays(today(), 7), method: S.cards.length && w.method === 'cartao' && instPlan(w.price, w.n, w.interest).total <= cashPrice(w) ? 'cartao' : 'avista', cardId: w.cardId || S.cards[0]?.id, n: w.n || 1, accountId: S.accounts.find(a => !SAVING_TYPES.includes(a.type))?.id, usePot: !!w.potId };
  const p = w.potId && pot(w.potId);
  const calc = v => v.method === 'cartao' ? instPlan(w.price, v.n | 0 || 1, w.interest).total : cashPrice(w);
  openForm({
    title: `${w.schedule ? 'Reagendar' : 'Agendar'} compra · ${w.name}`,
    fields: [
      { name: 'date', type: 'date', label: 'Data da compra', value: s.date, required: true, half: true },
      { name: 'method', type: 'seg', label: 'Forma', value: s.method, options: [{ v: 'avista', l: 'À vista' }, ...(S.cards.length ? [{ v: 'cartao', l: 'Cartão' }] : [])] },
      ...(S.cards.length ? [
        { name: 'cardId', type: 'select', label: 'Cartão', options: cardOpts(), value: s.cardId, half: true, showIf: 'method=cartao' },
        { name: 'n', type: 'number', label: 'Parcelas', value: s.n, min: 1, max: 72, half: true, showIf: 'method=cartao' },
      ] : []),
      ...(S.accounts.length ? [{ name: 'accountId', type: 'select', label: 'Pagar com a conta', options: accOpts(), value: s.accountId, half: true, showIf: 'method=avista' }] : []),
      ...(p ? [{ name: 'usePot', type: 'checkbox', label: `Usar o dinheiro do cofrinho ${p.icon} ${p.name}`, value: s.usePot, showIf: 'method=avista' }] : []),
      { name: 'amount', type: 'money', label: 'Valor total a pagar', value: '', half: true, hint: 'Em branco = calculado pelo preço, desconto e juros.' },
      { type: 'html', html: '<div class="preview" id="pv"></div>' },
    ],
    submit: w.schedule ? 'Reagendar' : 'Agendar compra',
    extraBtns: w.schedule ? `<button type="button" class="btn ghost danger" data-action="unscheduleWish" data-id="${w.id}">Cancelar agendamento</button>` : '',
    onInput(v, form) {
      const pv = $('#pv', form); if (!pv || !v.date) return;
      const amount = v.amount > 0 ? v.amount : calc(v), sc = { date: v.date, method: v.method || 'avista', cardId: v.cardId, n: clamp(v.n | 0 || 1, 1, 72), amount, usePot: v.usePot };
      const flows = wishFlows({ ...w, bought: null }, sc), cm = thisMonth();
      const last = flows.length ? flows[flows.length - 1].m : cm, months = Math.max(1, monthDiff(cm, last) + 1);
      const pr = projection(months, { exclude: [w.id], extra: flows });
      const low = pr.reduce((a, b) => (b.bal < a.bal ? b : a), pr[0]);
      const lines = [];
      if (sc.method === 'cartao') {
        const c = card(sc.cardId);
        if (c) { const avail = c.limit - cardUsed(c); lines.push(`💳 ${sc.n}x de <b>${money(Math.ceil(amount / sc.n), 1)}</b> · 1ª na fatura de <b>${mlabel(flows[0].m)}</b> (vence ${fdate(invoiceDates(c, flows[0].m).due)})`); lines.push(avail >= amount ? `<span class="ok">✓ Cabe no limite (disponível ${money(avail, 1)})</span>` : `<span class="bad">✗ Limite insuficiente: disponível ${money(avail, 1)}</span>`); }
      } else {
        const use = sc.usePot ? wishPotUse(w, amount) : 0;
        lines.push(`💵 Sai da conta: <b>${money(amount - use, 1)}</b>${use ? ` (+ ${money(use, 1)} do cofrinho)` : ''} em ${fdateFull(v.date)}`);
      }
      lines.push(low.bal >= 0 ? `<span class="ok">✓ Seu saldo previsto continua positivo (menor: ${money(low.bal, 1)} em ${mshort(low.m)})</span>` : `<span class="bad">⚠️ Saldo previsto fica negativo em ${mlabel(low.m)} (${money(low.bal, 1)})</span>`);
      pv.innerHTML = lines.join('<br>');
    },
    log: v => ['wish', `Compra agendada: ${w.name} para ${fdateFull(v.date)}`, v.amount > 0 ? v.amount : calc(v)],
    onSubmit(v) {
      if (v.method === 'cartao' && !card(v.cardId)) return 'Escolha um cartão.';
      if (v.method !== 'cartao' && !v.accountId) return 'Cadastre uma conta para pagar à vista.';
      w.schedule = { date: v.date, method: v.method || 'avista', cardId: v.cardId || '', n: v.method === 'cartao' ? clamp(v.n | 0 || 1, 1, 72) : 1, accountId: v.accountId || '', usePot: !!v.usePot, amount: v.amount > 0 ? v.amount : calc(v) };
      return { msg: `Compra agendada para ${fdateFull(v.date)} ⏰` };
    },
  });
}
/* Dia da compra agendada chegou: confirmar, reagendar ou desistir */
function wishDueBox(w) {
  const s = w.schedule; if (!s) return buyWishForm(w);
  const m = openModal(`<div class="mhead"><h2>🛍️ ${esc(w.name)}</h2><button class="icon-btn" data-action="closeModal" aria-label="Fechar">${icon('x', 18)}</button></div>
    <div class="preview">Compra agendada para <b>${fdateFull(s.date)}</b>${s.date < today() ? ' <span class="neg">(atrasada)</span>' : ''} · ${s.method === 'cartao' ? `💳 ${esc(card(s.cardId)?.name || '')} em ${s.n}x de ${money(Math.ceil(s.amount / s.n), 1)}` : 'à vista'} · <b>${money(s.amount, 1)}</b></div>
    <div class="mfoot"><button class="btn ghost danger" data-x="skip">Não comprar</button><span class="grow"></span><button class="btn" data-x="move">Reagendar</button><button class="btn primary" data-x="buy">✓ Confirmar compra</button></div>`);
  m.addEventListener('click', e => {
    const x = e.target.closest('[data-x]')?.dataset.x; if (!x) return;
    if (x === 'buy') buyWishForm(w);
    else if (x === 'move') scheduleWishForm(w);
    else confirmBox(`Desistir da compra agendada de "${w.name}"? O planejamento continua na lista, só o agendamento é removido.`, () => { w.schedule = null; logAct('wish', `Compra não realizada: ${w.name}`); save(); render(); toast('Agendamento removido'); }, 'Não comprar', false);
  });
}
function buyWishForm(w) {
  const p = w.potId && pot(w.potId), pb = p ? potBalance(p) : 0, s = w.schedule;
  const method = s?.method || w.method;
  if (method !== 'cartao' && !S.accounts.length) return needAccount();
  openForm({
    title: `Comprar: ${w.name}`,
    fields: [
      { name: 'price', type: 'money', label: 'Valor pago (total)', value: s ? s.amount : method === 'cartao' ? instPlan(w.price, w.n, w.interest).total : cashPrice(w), required: true, half: true },
      { name: 'date', type: 'date', label: 'Data', value: today(), required: true, half: true },
      { name: 'method', type: 'seg', label: 'Forma', value: method, options: [{ v: 'avista', l: 'À vista' }, ...(S.cards.length ? [{ v: 'cartao', l: 'Cartão' }] : [])] },
      ...(S.cards.length ? [
        { name: 'cardId', type: 'select', label: 'Cartão', options: cardOpts(), value: s?.cardId || w.cardId, half: true, showIf: 'method=cartao' },
        { name: 'n', type: 'number', label: 'Parcelas', value: s?.n || w.n, min: 1, max: 72, half: true, showIf: 'method=cartao' },
      ] : []),
      ...(S.accounts.length ? [{ name: 'accountId', type: 'select', label: 'Pagar com a conta', options: accOpts(), value: s?.accountId || S.accounts[0].id, showIf: 'method=avista' }] : []),
      ...(p && pb > 0 ? [{ name: 'usePot', type: 'checkbox', label: `Usar o dinheiro do cofrinho ${p.name} (${money(pb, 1)})`, value: s ? s.usePot : true, showIf: 'method=avista' }] : []),
      { name: 'category', type: 'select', label: 'Categoria', options: catOpts('expense'), value: w.category || 'compras' },
      { name: 'files', type: 'file', label: 'Nota fiscal / comprovante (opcional)' },
    ],
    submit: 'Registrar compra',
    log: v => ['wish', `Compra realizada: ${w.name}`, v.price],
    onSubmit(v) {
      let ent;
      if (v.method === 'cartao') {
        const c = card(v.cardId); if (!c) return 'Escolha um cartão.';
        const n = clamp(v.n | 0 || 1, 1, 72);
        S.purchases.push(ent = { id: uid(), created: today(), cardId: c.id, desc: w.name, total: v.price, n, date: v.date, category: v.category, firstKey: invoiceKeyFor(c, v.date) });
      } else {
        if (!v.accountId) return 'Crie uma conta para pagar à vista.';
        if (v.usePot && p) { const amt = Math.min(pb, v.price); S.tx.push({ id: uid(), type: 'withdraw', potId: p.id, amount: amt, date: v.date, accountId: v.accountId, paid: true, desc: `Retirado de ${p.name} para ${w.name}` }); }
        S.tx.push(ent = { id: uid(), type: 'expense', desc: w.name, amount: v.price, date: v.date, accountId: v.accountId, category: v.category, paid: true });
      }
      if (v.files.length) setTimeout(() => addAttachments(ent, v.files), 0);
      w.bought = v.date; w.paid = v.price; w.schedule = null;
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
  if (!crypto?.subtle) return toast('O PIN com criptografia requer conexão segura (HTTPS).', 'err');
  const had = hasPin();
  openForm({
    title: had ? 'Alterar PIN' : 'Criar PIN e criptografar dados',
    intro: '<div class="preview">🔐 Com o PIN, todos os seus dados e anexos ficam <b>criptografados (AES-256)</b> neste aparelho, com uma chave gerada a partir do PIN. <b>Não há como recuperar o PIN</b>: se esquecer, só restaurando um backup.</div>',
    fields: [
      ...(had ? [{ name: 'cur', type: 'password', label: 'PIN atual', required: true }] : []),
      { name: 'pin', type: 'password', label: 'Novo PIN ou senha (4 a 32)', required: true, half: true },
      { name: 'pin2', type: 'password', label: 'Repita', required: true, half: true },
    ],
    submit: had ? 'Alterar PIN' : 'Ativar',
    log: () => ['sys', had ? 'PIN alterado' : 'PIN ativado (dados criptografados)'],
    onSubmit(v) {
      if (v.pin.length < 4 || v.pin.length > 32) return 'O PIN deve ter de 4 a 32 caracteres.';
      if (v.pin !== v.pin2) return 'Os PINs não conferem.';
      (async () => {
        if (had && !(await checkPin(v.cur))) return toast('PIN atual incorreto. Nada foi alterado.', 'err');
        toast('Criptografando…');
        try { await setVaultPin(v.pin); render(); toast(had ? 'PIN alterado 🔒' : 'PIN ativado — dados criptografados 🔐'); }
        catch (e) { console.error(e); toast('Falha ao ativar o PIN.', 'err'); }
      })();
      return { msg: 'Verificando…' };
    },
  });
}
/* Confere o PIN atual (cofre criptografado ou hash legado) */
async function checkPin(pin) {
  if (readBlob()) return !!(await openVault(pin));
  if (S.settings.pin?.hash) return (await hashPin(pin, S.settings.pin.salt)) === S.settings.pin.hash;
  return true;
}
function removePinForm() {
  openForm({
    title: 'Remover PIN',
    intro: '<div class="preview">Sem PIN, os dados voltam a ficar sem criptografia neste aparelho.</div>',
    fields: [{ name: 'cur', type: 'password', label: 'PIN atual', required: true }],
    submit: 'Remover PIN', log: () => ['sys', 'PIN removido'],
    onSubmit(v) {
      (async () => {
        if (!(await checkPin(v.cur))) return toast('PIN incorreto. O PIN foi mantido.', 'err');
        await removeVault(); render(); toast('PIN removido');
      })();
      return { msg: 'Verificando…' };
    },
  });
}
function ratesForm() {
  const num = s => { const n = Number(String(s).replace(',', '.')); return Number.isFinite(n) ? n : NaN; };
  openForm({
    title: 'Juros na projeção',
    intro: '<div class="preview">Informe as taxas mensais do seu banco. Elas são usadas para estimar quanto você pagaria de juros se o saldo ficar negativo (cheque especial) ou se uma fatura vencer sem pagamento (rotativo). Deixe 0 para ignorar.</div>',
    fields: [
      { name: 'chequeRate', label: 'Cheque especial (% ao mês)', value: String(S.settings.chequeRate || 0).replace('.', ','), half: true, placeholder: 'Ex.: 8' },
      { name: 'cardRate', label: 'Rotativo do cartão (% ao mês)', value: String(S.settings.cardRate || 0).replace('.', ','), half: true, placeholder: 'Ex.: 14' },
    ],
    log: () => ['sys', 'Taxas de juros atualizadas'],
    onSubmit(v) {
      const a = num(v.chequeRate || 0), b = num(v.cardRate || 0);
      if (!(a >= 0 && a <= 30) || !(b >= 0 && b <= 30)) return 'Use taxas entre 0 e 30 (% ao mês).';
      S.settings.chequeRate = a; S.settings.cardRate = b;
    },
  });
}
function goalForm() {
  const g = S.settings.savingGoal || { type: 'pct', value: 10 };
  openForm({
    title: 'Meta mensal de economia',
    intro: '<div class="preview">Conta como economia tudo que vai para <b>cofrinhos</b> e para contas de <b>poupança/investimento</b> no mês (menos as retiradas).</div>',
    fields: [
      { name: 'type', type: 'seg', label: 'Tipo de meta', value: g.type, options: [{ v: 'pct', l: '% da renda' }, { v: 'fixed', l: 'Valor fixo' }] },
      { name: 'pct', type: 'number', label: 'Percentual da renda do mês', value: g.type === 'pct' ? g.value : 10, min: 1, max: 100, showIf: 'type=pct' },
      { name: 'fixed', type: 'money', label: 'Valor por mês', value: g.type === 'fixed' ? g.value : '', showIf: 'type=fixed' },
    ],
    extraBtns: S.settings.savingGoal ? '<button type="button" class="btn ghost danger" data-action="clearGoal">Remover meta</button>' : '',
    log: () => ['sys', 'Meta de economia definida'],
    onSubmit(v) {
      if (v.type === 'fixed' && !(v.fixed > 0)) return 'Informe o valor da meta.';
      S.settings.savingGoal = v.type === 'pct' ? { type: 'pct', value: v.pct } : { type: 'fixed', value: v.fixed };
      return { msg: 'Meta definida 🎯' };
    },
  });
}
async function attViewer(ent) {
  let list = [];
  try { list = await attList(ent.id); } catch (e) { return toast('Anexos indisponíveis neste navegador.', 'err'); }
  const urls = [];
  const m = openModal(`<div class="mhead"><h2>📎 Anexos · ${esc(ent.desc || '')}</h2><button class="icon-btn" data-action="closeModal" aria-label="Fechar">${icon('x', 18)}</button></div>
    <div class="att-grid" id="attg">${list.length ? '' : empty('📎', 'Nenhum anexo', 'Adicione a foto do comprovante, recibo ou nota fiscal.')}</div>
    <div class="mfoot"><input type="file" id="attIn" class="file-in" accept="image/*,application/pdf" multiple aria-label="Adicionar anexos"><span class="grow"></span><button class="btn ghost" data-action="closeModal">Fechar</button></div>`, { wide: true });
  const g = $('#attg', m);
  for (const r of list.sort((a, b) => a.created.localeCompare(b.created))) {
    let url = '';
    try { url = URL.createObjectURL(new Blob([await attBytes(r)], { type: r.type })); urls.push(url); } catch { /* chave diferente */ }
    const el = document.createElement('div'); el.className = 'att';
    el.innerHTML = `${r.type.startsWith('image/') && url ? `<a href="${url}" target="_blank" rel="noopener"><img src="${url}" alt="${esc(r.name)}" loading="lazy"></a>` : `<div class="att-pdf">${url ? 'PDF' : '🔒'}</div>`}<div class="att-n" title="${esc(r.name)}">${esc(r.name)}<small>${(r.size / 1024).toFixed(0)} KB</small></div><div class="btns">${url ? `<a class="btn sm" href="${url}" download="${esc(r.name)}">Baixar</a>` : ''}<button class="btn sm ghost danger" data-del="${esc(r.id)}">Excluir</button></div>`;
    g.appendChild(el);
  }
  g.addEventListener('click', e => {
    const b = e.target.closest('[data-del]'); if (!b) return;
    if (!confirm('Excluir este anexo?')) return;
    attDel(b.dataset.del).then(() => { ent.att = Math.max(0, (ent.att || 1) - 1); logAct('del', `Anexo excluído: ${ent.desc || ''}`); save(); b.closest('.att').remove(); render(); });
  });
  $('#attIn', m).addEventListener('change', async e => { const n = await addAttachments(ent, e.target.files); if (n) attViewer(ent); });
  const obs = new MutationObserver(() => { if (!m.isConnected) { urls.forEach(u => URL.revokeObjectURL(u)); obs.disconnect(); } });
  obs.observe($('#modal-root'), { childList: true });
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
    const up = upcoming(30).slice(0, 7), pagas = recentPaid(30), aba = ui.upTab === 'pagas' ? 'pagas' : 'vencer';
    const toPayCards = S.cards.reduce((s, c) => s + dueInvoice(c).remaining, 0);
    const h = new Date().getHours(), hi = h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
    const res = md.totalInc - md.totalExp;
    const budg = Object.entries(S.budgets); const sp = spendByCat(cm);
    return `
    <div class="hero"><div><h2>${hi}${S.settings.name ? ', ' + esc(S.settings.name) : ''} 👋</h2><p>${dayLabel(today())} · resumo de ${MONTHS[+cm.slice(5) - 1]}</p></div>
      <div class="btns hide-sm"><button class="btn" data-action="newTx" data-type="income">${icon('up', 16)} Receita</button><button class="btn" data-action="newTx" data-type="expense">${icon('down', 16)} Despesa</button><button class="btn" data-action="newPurchase">${icon('card', 16)} Compra no cartão</button></div></div>
    ${reminderBanner()}${wishBanner()}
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
        <div class="card-head up-head"><h3>${aba === 'pagas' ? 'Pagas (30 dias)' : 'Próximos vencimentos (30 dias)'}</h3><div class="tabs" role="tablist"><button role="tab" aria-selected="${aba === 'vencer'}" class="${aba === 'vencer' ? 'on' : ''}" data-action="upTab" data-t="vencer">A vencer</button><button role="tab" aria-selected="${aba === 'pagas'}" class="${aba === 'pagas' ? 'on' : ''}" data-action="upTab" data-t="pagas">Pagas <small>${pagas.length}</small></button></div></div>
        ${aba === 'vencer'
          ? (up.length ? `<div class="list">${up.map(u => { const inc = u.type === 'income', cob = inc ? fundUse(u.key) : null; return row({ ic: u.type === 'invoice' ? '💳' : inc ? '💰' : u.type === 'wish' ? '🛍️' : '🧾', color: inc ? '#22c55e' : u.date < today() ? '#ef4444' : '#f59e0b', title: esc(u.desc), sub: `${u.date < today() ? '<span class="neg">Atrasado · </span>' : ''}${dayLabel(u.date)}${inc ? (cob.n ? ` · cobre ${cob.n} conta(s) · ${money(cob.v)}` : '') : fundPill(u.key)}`, amt: signed(u.amount, inc ? '+' : '-'), tone: inc ? 'pos' : '', act: u.act }); }).join('')}</div>` : empty('✅', 'Nada vencendo', 'Nenhuma conta pendente nos próximos 30 dias.')) + '<button class="link" data-action="nav" data-to="pagamentos" style="margin-top:10px">Organizar pagamentos do mês</button>'
          : (pagas.length ? `<div class="list">${pagas.slice(0, 7).map(u => row({ ic: u.type === 'invoice' ? '💳' : '✅', color: '#22c55e', title: esc(u.desc), sub: `Pago ${u.pd === today() ? 'hoje' : u.pd === addDays(today(), -1) ? 'ontem' : 'em ' + fdateFull(u.pd)}${fundPill(u.key)}`, amt: signed(u.amount, '-'), act: u.act })).join('')}</div>${pagas.length > 7 ? `<button class="link" data-action="nav" data-to="historico" style="margin-top:8px">Ver todas no histórico (${pagas.length})</button>` : ''}` : empty('🧾', 'Nenhuma conta paga', 'As contas pagas nos últimos 30 dias aparecem aqui.'))}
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
      ${goalCard(false)}
      ${topCardHome(cm)}
    </div>`;
  },

  lancamentos() {
    const m = ui.month, md = monthData(m), mb = monthBalances(m), res = md.totalInc - md.totalExp;
    const srcOpts = [`<option value="">Todas as contas e cartões</option>`, ...S.accounts.map(a => `<option value="a:${a.id}"${ui.f.src === 'a:' + a.id ? ' selected' : ''}>${esc(a.name)}</option>`), ...S.cards.map(c => `<option value="c:${c.id}"${ui.f.src === 'c:' + c.id ? ' selected' : ''}>💳 ${esc(c.name)}</option>`)].join('');
    const types = [['', 'Todos os tipos'], ['expense', 'Despesas'], ['income', 'Receitas'], ['card', 'Compras no cartão'], ['transfer', 'Transferências'], ['invoice', 'Pagamentos de fatura'], ['pot', 'Guardado / retirado'], ['adjust', 'Ajustes de saldo'], ['pending', 'Pendentes']];
    return `
    <div class="toolbar">${monthNav(m)}<div class="btns"><button class="btn" data-action="newTx" data-type="income">${icon('up', 16)} Receita</button><button class="btn" data-action="newTx" data-type="expense">${icon('down', 16)} Despesa</button><button class="btn hide-sm" data-action="newTx" data-type="transfer">${icon('swap', 16)} Transferir</button><button class="btn" data-action="newPurchase">${icon('card', 16)} Cartão</button><button class="btn ghost" data-action="capture" title="Colar avisos do banco, Pix ou SMS">⚡ Capturar</button><button class="btn ghost" data-action="importStmt" title="Importar extrato PDF, OFX ou CSV">📄 Importar extrato</button></div></div>
    <div class="chips flow">
      <div class="chip"><div class="lbl">Saldo no início</div><div class="val ${mb.start < 0 ? 'neg' : ''}">${money(mb.start)}</div></div>
      <div class="chip"><div class="lbl">Receitas</div><div class="val pos">${money(md.totalInc)}</div></div>
      <div class="chip"><div class="lbl">Despesas (conta)</div><div class="val">${money(md.exp + md.expPend)}</div></div>
      <div class="chip"><div class="lbl">Faturas do mês</div><div class="val">${money(md.cardExp)}</div></div>
      <div class="chip"><div class="lbl">Balanço</div><div class="val ${res >= 0 ? 'pos' : 'neg'}">${money(res)}</div></div>
      <div class="chip strong"><div class="lbl">Saldo no fim ${mb.real ? '' : '<small>(previsto)</small>'}</div><div class="val ${mb.end < 0 ? 'neg' : 'pos'}">${money(mb.end)}</div></div>
    </div>
    <div class="filters">
      <input type="search" id="fq" placeholder="Buscar por descrição…" value="${esc(ui.f.q)}" aria-label="Buscar">
      <select id="ftype" aria-label="Tipo">${types.map(([v, l]) => `<option value="${v}"${ui.f.type === v ? ' selected' : ''}>${l}</option>`).join('')}</select>
      <select id="fsrc" aria-label="Conta ou cartão">${srcOpts}</select>
      <select id="fcat" aria-label="Categoria"><option value="">Todas as categorias</option>${S.categories.map(c => `<option value="${c.id}"${ui.f.cat === c.id ? ' selected' : ''}>${esc(c.icon)} ${esc(c.name)}</option>`).join('')}</select>
    </div>
    <div class="card" id="txlist">${txListHTML()}</div>`;
  },

  pagamentos() {
    if (!S.accounts.length) return `<div class="card">${empty('🗂️', 'Crie uma conta primeiro', 'O saldo das suas contas é o ponto de partida para organizar os pagamentos.', '<button class="btn primary" data-action="newAccount">Criar conta</button>')}</div>`;
    const { m, ativos, removidos, bal, total } = planItems(), after = bal - total, modo = ui.planMode === 'dia' ? 'dia' : 'lista';
    const pagos = recentPaid(+today().slice(8)).filter(p => mkey(p.pd) === m), pagoV = pagos.reduce((s, p) => s + p.amount, 0);
    const remV = removidos.reduce((s, u) => s + u.amount, 0);
    return `
    <div class="card plan-top">
      <div class="plan-l">Saldo agora</div>
      ${odoHTML('bal', bal, 'plan-bal' + (bal < 0 ? ' neg' : ''))}
      <div class="plan-meta"><span>A pagar até ${daysIn(m)}/${m.slice(5)}: <b>${money(total)}</b> · ${ativos.length} conta(s)</span><span>Depois de tudo: ${odoHTML('after', after, 'plan-after ' + (after < 0 ? 'neg' : 'pos'))}</span></div>
      ${progress(pagoV + total ? pagoV / (pagoV + total) * 100 : 0)}
      <div class="plan-prog">Pago em ${MONTHS[+m.slice(5) - 1]}: <b>${money(pagoV)}</b> · ${pagos.length} conta(s)</div>
    </div>
    <div class="toolbar plan-bar"><div class="tabs" role="tablist"><button role="tab" aria-selected="${modo === 'lista'}" class="${modo === 'lista' ? 'on' : ''}" data-action="planMode" data-m="lista">Prioridade</button><button role="tab" aria-selected="${modo === 'dia'}" class="${modo === 'dia' ? 'on' : ''}" data-action="planMode" data-m="dia">Por dia</button></div>${ativos.length ? '<span class="muted plan-dica">Segure ⠿ e arraste para priorizar · deslize para a direita para pagar e para a esquerda para remover</span>' : ''}</div>
    ${!ativos.length ? `<div class="card">${empty('🎉', 'Nada para pagar este mês', removidos.length ? 'As contas que você removeu estão logo abaixo.' : 'Nenhuma conta pendente até o fim do mês.')}</div>` : modo === 'dia' ? planDias(ativos) : `<div class="pl-list">${ativos.map(plRow).join('')}</div>`}
    ${removidos.length ? `<details class="card pl-rem"><summary>Removidas da lista <small>${removidos.length}</small><span class="grow"></span><span class="muted">${money(remV)}</span></summary><p class="muted" style="font-size:12.5px;margin:0 0 6px">Continuam pendentes no app: só saíram deste planejamento.</p><div class="list">${removidos.map(u => row({ ic: '⏸️', color: '#94a3b8', title: esc(u.desc), sub: `vence ${fdateFull(u.date)}`, amt: signed(u.amount, '-'), extra: `<button class="btn sm" data-action="planBack" data-k="${esc(u.key)}">Voltar</button>` })).join('')}</div></details>` : ''}`;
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
    const active = S.purchases.filter(p => p.cardId === c.id && p.n > 1 && p.total > 0).map(p => { const idx = Array.from({ length: p.n }, (_, i) => i).filter(i => instKey(p, i) >= curKey); return { p, idx }; }).filter(x => x.idx.length);
    const openKey = currentInvoiceKey(c), lateJ = iv.status === 'vencida' && S.settings.cardRate ? Math.round(iv.remaining * S.settings.cardRate / 100) : 0;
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
      ${iv.status === 'vencida' ? `<div class="preview" style="margin-bottom:10px">⚠️ Fatura vencida. ${lateJ ? `Juros estimados do rotativo: <b class="neg">${money(lateJ)}/mês</b> (${String(S.settings.cardRate).replace('.', ',')}% a.m.) — já considerados na projeção.` : '<button class="link" data-action="rates">Configure a taxa do rotativo</button> para estimar os juros.'}</div>` : ''}
      ${iv.items.length ? `<div class="list">${iv.items.map(it => { const ct = cat(it.category); return row({ ic: esc(ct.icon), color: ct.color, title: esc(it.desc), sub: `${fdateFull(it.date)} · ${esc(ct.name)}${it.n > 1 ? ` · parcela <b>${it.i}/${it.n}</b>` : it.kind === 'r' ? ' · recorrente' : ''}${it.ant ? ` · <span class="pos">⚡ antecipada${it.disc ? ` (−${money(it.disc)})` : ''}</span>` : ''}${it.settled ? ' · <span class="pos">quitada</span>' : ''}`, amt: it.amount < 0 ? `<span class="pos">${signed(it.amount, '+')}</span>` : money(it.amount), act: it.kind === 'p' ? `data-action="editPurchase" data-id="${it.id}"` : `data-action="editRec" data-id="${it.id}"` }); }).join('')}</div>` : empty('🧾', 'Fatura sem lançamentos', 'Nenhuma compra ou parcela nesta fatura.')}
      ${paymentsOf(c, key).length ? `<div class="day-head">Pagamentos</div><div class="list">${paymentsOf(c, key).map(t => row({ ic: '✅', color: '#22c55e', title: esc(t.desc), sub: `${fdateFull(t.date)} · ${esc(acc(t.accountId)?.name || '—')}`, amt: money(t.amount), tone: 'pos', act: `data-action="editTx" data-id="${t.id}"` })).join('')}</div>` : ''}
    </div>
    <div class="grid g2 section">
      <div class="card"><div class="card-head"><h3>Parcelamentos em andamento</h3></div>
        ${active.length ? `<div class="list">${active.map(({ p, idx }) => { const rest = idx.reduce((s, i) => s + instNet(p, i), 0), lastK = idx.map(i => instKey(p, i)).sort().pop(), canAnt = idx.some(i => !p.moves?.[i] && instKey(p, i) > openKey); return row({ ic: esc(cat(p.category).icon), color: cat(p.category).color, title: esc(p.desc), sub: `${p.n}x de ${money(instAmount(p, 1))} · termina em ${mshort(lastK)}${hasMoves(p) ? ` · <span class="pos">⚡ ${Object.keys(p.moves).length} antecipada(s)</span>` : ''}`, amt: `${money(rest)}<small>faltam ${idx.length} parcela(s)</small>`, act: `data-action="editPurchase" data-id="${p.id}"`, extra: canAnt ? `<button class="btn sm" data-action="anticipate" data-id="${p.id}">⚡ Antecipar</button>` : '' }); }).join('')}</div>` : empty('🎉', 'Sem parcelamentos', 'Nenhuma compra parcelada em aberto.')}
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
      ${ui.planTab === 'compras' ? '<div class="btns"><button class="btn" data-action="scheduleNew">⏰ Agendar compra</button><button class="btn primary" data-action="newWish">+ Planejar compra</button></div>' : ui.planTab === 'proximo' ? monthNav(ui.planMonth, 'planMonth') : ''}</div>${body}`;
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
      ${kpi('Guardado este mês', `<span class="${monthSaved >= 0 ? 'pos' : 'neg'}">${money(monthSaved)}</span>`, 'em cofrinhos')}
    </div>
    <div class="section">${goalCard(true)}</div>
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
    <div class="toolbar"><div></div><div class="btns"><button class="btn" data-action="importStmt">⤓ Importar extrato</button><button class="btn" data-action="newTx" data-type="transfer">${icon('swap', 16)} Transferir</button><button class="btn primary" data-action="newAccount">+ Nova conta</button></div></div>
    <div class="grid g4">${kpi('Saldo disponível', money(avail), '', 'accent')}${kpi('Poupança e investimentos', money(savingAccBalance()))}${kpi('Total em contas', money(avail + savingAccBalance()))}</div>
    <div class="section card">${S.accounts.length ? `<div class="list">${S.accounts.map(a => { const b = accBalance(a); return row({ ic: { corrente: '🏦', carteira: '👛', poupanca: '🐖', investimento: '📈', outro: '💼' }[a.type], color: a.color, title: esc(a.name), sub: ACC_TYPES[a.type], amt: money(b), tone: b < 0 ? 'neg' : '', act: `data-action="editAccount" data-id="${a.id}"`, extra: `<button class="btn sm ghost" data-action="adjust" data-id="${a.id}" title="Conferir com o saldo do banco">⚖️ Ajustar</button>` }); }).join('')}</div>` : empty('👛', 'Nenhuma conta', 'Adicione sua conta corrente, carteira, poupança ou investimentos.', '<button class="btn primary" data-action="newAccount">Adicionar conta</button>')}</div>`;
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
        <div class="kv"><span>Bloqueio por PIN</span><strong>${hasPin() ? '<span class="pos">Ativado</span>' : 'Desativado'}</strong></div>
        <div class="kv"><span>Criptografia dos dados</span><strong>${encKey ? '<span class="pos">🔐 AES-256 ativa</span>' : 'Desativada'}</strong></div>
        <div class="btns" style="margin-top:8px"><button class="btn sm" data-action="setPin">${hasPin() ? 'Alterar PIN' : 'Ativar PIN + criptografia'}</button>${hasPin() ? '<button class="btn sm" data-action="removePin">Remover PIN</button><button class="btn sm" data-action="lockNow">Bloquear agora</button>' : ''}</div>
        <p class="muted" style="font-size:12.5px;margin-bottom:0">Com PIN, dados e anexos são criptografados com uma chave derivada do PIN (PBKDF2 + AES-GCM). Sem o PIN não há recuperação — mantenha backups.</p>
      </div>
      <div class="card pad-lg"><div class="card-head"><h3>Metas e juros</h3></div>
        <div class="kv"><span>Meta mensal de economia</span><strong>${s.savingGoal ? (s.savingGoal.type === 'pct' ? `${s.savingGoal.value}% da renda` : money(s.savingGoal.value)) : '—'}</strong></div>
        <div class="kv"><span>Cheque especial</span><strong>${s.chequeRate ? String(s.chequeRate).replace('.', ',') + '% a.m.' : '—'}</strong></div>
        <div class="kv"><span>Rotativo do cartão</span><strong>${s.cardRate ? String(s.cardRate).replace('.', ',') + '% a.m.' : '—'}</strong></div>
        <div class="btns" style="margin-top:8px"><button class="btn sm" data-action="goal">${s.savingGoal ? 'Alterar meta' : 'Definir meta'}</button><button class="btn sm" data-action="rates">Configurar juros</button></div>
      </div>
      <div class="card pad-lg"><div class="card-head"><h3>🔔 Lembretes de contas</h3></div>
        <div class="kv"><span>Seu WhatsApp</span><strong>${s.phone ? esc(fmtPhone(s.phone)) : '<span class="muted">não cadastrado</span>'}</strong></div>
        <div class="kv"><span>Avisar com antecedência</span><strong>${s.remindDays} dia(s)</strong></div>
        <div class="kv"><span>Notificações no aparelho</span><strong>${s.notify && notifOK() ? '<span class="pos">Ativadas</span>' : 'Desativadas'}</strong></div>
        <div class="btns" style="margin-top:10px"><button class="btn primary sm" data-action="reminders">${s.phone ? 'Alterar número / dias' : 'Cadastrar número'}</button><a class="btn wa sm" href="${esc(waLink(s.phone, dueSoon().length ? reminderText(dueSoon()) : '✅ Dinheirado: lembretes de contas configurados!'))}" target="_blank" rel="noopener noreferrer">${icon('wa', 14)} Enviar lembrete agora</a><button class="btn sm" data-action="toggleNotify">${s.notify && notifOK() ? 'Desativar notificações' : 'Ativar notificações'}</button><button class="btn sm" data-action="exportICS">${icon('cal', 14)} Exportar para calendário</button></div>
        <p class="muted" style="font-size:12.5px;margin-bottom:0">O WhatsApp abre com a mensagem pronta: é só tocar em enviar. As notificações aparecem ao abrir o app. Para alertas automáticos com o app fechado, use <b>Exportar para calendário</b>: cada conta vira um evento com alarme no seu calendário (Google, iPhone, Outlook).</p>
      </div>
      <div class="card pad-lg"><div class="card-head"><h3>Backup e dados</h3></div>
        <p class="muted" style="margin-top:0;font-size:14px">Faça backup regularmente para não perder nada e para levar seus dados para outro aparelho (celular ↔ computador). O arquivo de backup não é criptografado e não inclui as fotos/PDFs anexados — guarde-o em local seguro.</p>
        <div class="btns"><button class="btn primary sm" data-action="exportJSON">Baixar backup</button><button class="btn sm" data-action="importJSON">Restaurar backup</button><button class="btn sm" data-action="exportCSV">Exportar CSV (Excel)</button><button class="btn sm" data-action="importStmt">Importar extrato (PDF, OFX, CSV)</button></div>
        <div class="divider"></div>
        <div class="btns"><button class="btn sm" data-action="demo">Carregar dados de exemplo</button><button class="btn sm danger" data-action="reset">Apagar todos os dados</button></div>
      </div>
      <div class="card pad-lg"><div class="card-head"><h3>Instalar no celular / computador</h3></div>
        <p class="muted" style="margin-top:0;font-size:14px"><b>Android/Chrome/Edge:</b> menu ⋮ → “Instalar app” ou “Adicionar à tela inicial”.<br><b>iPhone (Safari):</b> botão Compartilhar → “Adicionar à Tela de Início”.<br><b>PC:</b> ícone de instalar na barra de endereço.</p>
        <button class="btn sm" data-action="install" ${deferredPrompt ? '' : 'hidden'}>Instalar agora</button>
        <p class="muted" style="font-size:12px;margin-bottom:0">Dinheirado v${APP_VERSION} · funciona offline · atualiza sozinho ${'serviceWorker' in navigator ? '<button class="link" data-action="checkUpdate" style="font-size:12px">Procurar atualização</button>' : ''}</p>
      </div>
    </div>
    <div class="section card">${secHead('Categorias', '<button class="btn sm" data-action="newCat">+ Nova categoria</button>')}
      <div class="grid g3" style="gap:4px 14px">${['expense', 'income'].map(k => `<div><div class="day-head">${k === 'expense' ? 'Despesas' : 'Receitas'}</div><div class="list">${S.categories.filter(c => c.kind === k).map(c => row({ ic: esc(c.icon), color: c.color, title: esc(c.name), sub: S.budgets[c.id] ? `orçamento ${money(S.budgets[c.id])}` : '', amt: '', act: `data-action="editCat" data-id="${c.id}"` })).join('')}</div></div>`).join('')}</div>
    </div>`;
  },
};

/* Sub-views e peças */
function goalCard(full) {
  const gs = goalStats();
  if (!gs) return full ? `<div class="card goal"><div class="card-head"><h3>🎯 Meta mensal de economia</h3></div><p class="muted" style="margin:0 0 10px;font-size:14px">Defina quanto quer guardar todo mês (valor fixo ou % da renda) e acompanhe o progresso e a sequência de meses cumpridos.</p><button class="btn primary sm" data-action="goal">Definir meta</button></div>` : '';
  const { cur, hist, streak, g } = gs, pct = cur.target ? cur.saved / cur.target * 100 : 0;
  return `<div class="card goal"><div class="card-head"><h3>🎯 Meta de economia · ${MONTHS[+cur.m.slice(5) - 1]}</h3><button class="link" data-action="${full ? 'goal' : 'nav'}" data-to="guardado">${full ? 'Alterar meta' : 'Detalhes'}</button></div>
    <div class="kv"><span>Guardado no mês</span><strong class="${cur.saved >= 0 ? '' : 'neg'}">${money(cur.saved)} <span class="muted" style="font-weight:400">/ ${money(cur.target)}${g.type === 'pct' ? ` (${g.value}% da renda)` : ''}</span></strong></div>
    ${progress(pct, '#22c55e', pct >= 100 ? '' : pct < 50 ? 'warn' : '')}
    <div class="muted" style="font-size:12.5px;margin-top:6px">${pct >= 100 ? '<span class="ok">Meta do mês cumprida! 🎉</span>' : `Faltam <b>${money(Math.max(0, cur.target - cur.saved))}</b> · ${pct.toFixed(0)}%`}${streak ? ` · 🔥 ${streak} ${streak > 1 ? 'meses seguidos' : 'mês'} batendo a meta` : ''}</div>
    ${full ? `<div class="section">${bars(hist.map(h => ({ label: mshort(h.m), values: [h.saved, h.target] })), [{ name: 'Guardado', color: 'var(--pos)' }, { name: 'Meta', color: 'var(--line)' }])}</div>` : ''}
  </div>`;
}
function wishBanner() {
  const due = S.wishes.filter(w => w.schedule && !w.bought && w.schedule.date <= today());
  return due.map(w => `<div class="card banner wishb"><span class="bell" aria-hidden="true">🛍️</span><div class="grow"><b>${w.schedule.date < today() ? 'Compra agendada atrasada' : 'Hoje é o dia da compra'}:</b> ${esc(w.name)} · ${money(w.schedule.amount)}${w.schedule.method === 'cartao' ? ` em ${w.schedule.n}x no cartão` : ''}</div><div class="btns"><button class="btn primary sm" data-action="wishDue" data-id="${w.id}">Decidir</button></div></div>`).join('');
}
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
    return row({ ic: esc(c.icon), color: c.color, title: esc(x.desc) + (x.att ? ' <span class="clip" title="Possui anexo">📎</span>' : '') + (hasMoves(x) ? ' <span class="clip" title="Parcelas antecipadas">⚡</span>' : ''), sub: `💳 ${esc(cd?.name || 'Cartão')} · ${esc(c.name)} · ${x.n > 1 ? `${x.n}x de ${money(instAmount(x, 1))}` : 'à vista'} · paga em ${cd ? fdateFull(invoiceDates(cd, x.firstKey).due) : mshort(x.firstKey)} (fatura)`, amt: x.total < 0 ? signed(x.total, '+') : signed(x.total, '-'), tone: x.total < 0 ? 'pos' : '', act: `data-action="editPurchase" data-id="${x.id}"` });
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
    adjust: () => ({ ic: '⚖️', color: '#64748b', sub: `${esc(a)} · ajuste de saldo`, sign: t.sign < 0 ? '-' : '+', tone: t.sign < 0 ? '' : 'pos' }),
  };
  const d = (map[t.type] || map.expense)();
  const occ = t.recurringId ? byId(S.recurring, t.recurringId) : null;
  const tag = occ?.end ? ` · parcela ${monthDiff(occ.start, t.occ) + 1}/${monthDiff(occ.start, occ.end) + 1}` : occ ? ' · fixa' : '';
  const due = txDue(t), late = !t.paid && due < today();
  const dateInfo = ['income', 'expense'].includes(t.type) ? (t.paid ? (due !== t.date ? ` · ${t.type === 'income' ? 'recebido' : 'pago'} em ${fdate(due)}` : '') : ` · <span class="${late ? 'neg' : 'warn'}">${late ? 'atrasado desde' : 'vence'} ${fdate(due)}</span>`) : '';
  return row({ ic: d.ic, color: d.color, title: esc(t.desc) + (t.att ? ' <span class="clip" title="Possui anexo">📎</span>' : ''), sub: d.sub + tag + dateInfo, amt: signed(t.amount, d.sign), tone: t.paid ? d.tone : 'muted', act: `data-action="editTx" data-id="${t.id}"`, extra: t.paid ? '' : `<button class="btn sm" data-action="payTx" data-id="${t.id}">${t.type === 'income' ? 'Receber' : 'Pagar'}</button>` });
}

function planNextMonth() {
  const m = ui.planMonth, cm = thisMonth();
  const invs = S.cards.map(c => ({ c, iv: invoice(c, m) })).filter(x => x.iv.total || x.iv.paid);
  const occ = occurrences(m), pend = S.tx.filter(t => mkey(t.date) === m && !t.paid && (t.type === 'income' || t.type === 'expense'));
  const outOcc = occ.filter(o => o.r.type === 'expense'), inOcc = occ.filter(o => o.r.type === 'income');
  const sum = (arr, f) => arr.reduce((s, x) => s + f(x), 0);
  const wishes = S.wishes.flatMap(w => wishFlows(w).filter(f => f.m === m).map(f => ({ w, f })));
  const toPay = sum(invs, x => x.iv.remaining) + sum(outOcc.filter(o => !o.done), o => o.r.amount) + sum(pend.filter(t => t.type === 'expense'), t => t.amount) + sum(wishes, x => x.f.amount);
  const toRec = sum(inOcc.filter(o => !o.done), o => o.r.amount) + sum(pend.filter(t => t.type === 'income'), t => t.amount);
  const diff = monthDiff(cm, m);
  const proj = diff >= 0 ? projection(diff + 1)[diff] : null;
  const ending = [];
  for (const { c, iv } of invs) for (const it of iv.items) if (it.n > 1 && it.i === it.n) ending.push({ desc: it.desc, amount: it.amount, where: c.name });
  for (const o of outOcc) if (o.n && o.i === o.n) ending.push({ desc: o.r.desc, amount: o.r.amount, where: acc(o.r.accountId)?.name || '' });
  return `
    <div class="grid g4">
      ${kpi('Total a pagar', `<span class="neg">${money(toPay)}</span>`, `faturas + contas + agendados${wishes.length ? ' + compras' : ''}`)}
      ${kpi('A receber', `<span class="pos">${money(toRec)}</span>`)}
      ${kpi('Parcelas de cartão', money(sum(invs, x => x.iv.total)), `${invs.length} fatura(s)`)}
      ${kpi('Saldo previsto ao fim do mês', proj ? `<span class="${proj.bal >= 0 ? 'pos' : 'neg'}">${money(proj.bal)}</span>` : '—', proj ? 'considerando tudo que está registrado' : 'mês passado')}
    </div>
    ${ending.length ? `<div class="section card" style="border-color:color-mix(in srgb,var(--pos) 40%,var(--line))">${secHead('🎉 Parcelas que terminam neste mês', `<span class="pos">libera ${money(sum(ending, e => e.amount))}/mês</span>`)}<div class="list">${ending.map(e => row({ ic: '🏁', color: '#22c55e', title: esc(e.desc), sub: esc(e.where), amt: money(e.amount) })).join('')}</div></div>` : ''}
    ${wishes.length ? `<div class="section card">${secHead('🛍️ Compras agendadas neste mês', `<span class="muted">${money(sum(wishes, x => x.f.amount))}</span>`)}<div class="list">${wishes.map(({ w, f }) => { const s = w.schedule; return row({ ic: '🛍️', color: '#3b82f6', title: esc(w.name), sub: f.card ? `💳 parcela na fatura de ${mshort(f.m)} · ${esc(card(s.cardId)?.name || '')} ${s.n}x` : `à vista em ${fdateFull(s.date)}`, amt: money(f.amount), act: `data-action="scheduleWish" data-id="${w.id}"` }); }).join('')}</div></div>` : ''}
    <div class="section">${secHead(`Faturas de cartão que vencem em ${mlabel(m)}`)}
      ${invs.length ? `<div class="grid g2">${invs.map(({ c, iv }) => { const [st, tone] = STATUS[iv.status]; return `<div class="card"><div class="card-head"><h3><span style="color:${col(c.color)}">●</span> ${esc(c.name)}</h3><div class="ra">${pill(st, tone)}<strong>${money(iv.total)}</strong></div></div><div class="muted" style="font-size:12.5px;margin-bottom:6px">Fecha ${fdate(iv.close)} · vence ${fdate(iv.due)}${iv.paid ? ` · pago ${money(iv.paid)}` : ''}</div><div class="list">${iv.items.map(it => row({ ic: esc(cat(it.category).icon), color: cat(it.category).color, title: esc(it.desc), sub: it.n > 1 ? `parcela <b>${it.i}/${it.n}</b>${it.i === it.n ? ' · <span class="pos">última!</span>' : ''}` : it.kind === 'r' ? 'assinatura' : 'à vista', amt: money(it.amount) })).join('')}</div>${iv.remaining ? `<button class="btn sm primary" style="margin-top:10px" data-action="payInvoice" data-id="${c.id}" data-m="${m}">Pagar fatura</button>` : ''}</div>`; }).join('')}</div>` : `<div class="card">${empty('💳', 'Nenhuma fatura', 'Sem parcelas ou compras de cartão para este mês.')}</div>`}
    </div>
    <div class="grid g2 section">
      <div class="card">${secHead('Contas fixas e parcelamentos', `<span class="muted">${money(sum(outOcc, o => o.r.amount))}</span>`)}${outOcc.length || pend.some(t => t.type === 'expense') ? `<div class="list">${outOcc.map(o => row({ ic: esc(cat(o.r.category).icon), color: cat(o.r.category).color, title: esc(o.r.desc), sub: `${dayLabel(o.date)}${o.n ? ` · parcela ${o.i}/${o.n}` : ''}`, amt: money(o.r.amount), act: `data-action="editRec" data-id="${o.r.id}"`, extra: o.done ? pill('pago', 'pos') : `<button class="btn sm" data-action="payOcc" data-id="${o.r.id}" data-m="${m}">Pagar</button>` })).join('')}${pend.filter(t => t.type === 'expense').map(t => itemRow({ k: 'tx', x: t })).join('')}</div>` : empty('🔁', 'Nada previsto', 'Nenhuma conta fixa para este mês.', '<button class="btn sm" data-action="newRec">Adicionar conta fixa</button>')}</div>
      <div class="card">${secHead('Receitas previstas', `<span class="pos">${money(sum(inOcc, o => o.r.amount))}</span>`)}${inOcc.length || pend.some(t => t.type === 'income') ? `<div class="list">${inOcc.map(o => row({ ic: esc(cat(o.r.category).icon), color: cat(o.r.category).color, title: esc(o.r.desc), sub: dayLabel(o.date), amt: money(o.r.amount), tone: 'pos', act: `data-action="editRec" data-id="${o.r.id}"`, extra: o.done ? pill('recebido', 'pos') : `<button class="btn sm" data-action="payOcc" data-id="${o.r.id}" data-m="${m}">Receber</button>` })).join('')}${pend.filter(t => t.type === 'income').map(t => itemRow({ k: 'tx', x: t })).join('')}</div>` : empty('💼', 'Sem receitas previstas', 'Cadastre seu salário como receita fixa.', '<button class="btn sm" data-action="newRec" data-type="income">Adicionar receita fixa</button>')}</div>
    </div>`;
}
const potNet = (p, m) => S.tx.reduce((s, t) => s + (t.potId === p.id && t.paid && mkey(t.date) === m ? (t.type === 'save' ? t.amount : t.type === 'withdraw' ? -t.amount : 0) : 0), 0);
function spark(vals) {
  if (vals.length < 2) return '';
  const mn = Math.min(...vals), mx = Math.max(...vals), W = 80, H = 22, r = mx - mn || 1;
  const pts = vals.map((v, i) => `${(i / (vals.length - 1) * W).toFixed(1)},${(H - 2 - (v - mn) / r * (H - 4)).toFixed(1)}`).join(' ');
  return `<svg class="spark" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
}
/* Limite que ainda estará comprometido a partir da fatura `key` (parcelas daquela fatura em diante) */
function usedFrom(c, key) { let u = 0; for (const p of S.purchases) if (p.cardId === c.id) for (let i = 0; i < p.n; i++) if (instKey(p, i) >= key) u += instNet(p, i); return Math.max(0, u); }
/* Melhor mês para comprar: o primeiro em que a compra não deixa o saldo previsto negativo */
function bestMonth(w, base) {
  const cm = thisMonth(), c = card(w.cardId), useCard = w.method === 'cartao' && c;
  const amount = useCard ? instPlan(w.price, w.n, w.interest).total : cashPrice(w);
  for (let k = 0; k < 18; k++) {
    const m = addM(cm, k);
    const flows = wishFlows({ ...w, bought: null }, { date: k ? dateIn(m, 10) : today(), method: useCard ? 'cartao' : 'avista', cardId: w.cardId, n: w.n, amount, usePot: !!w.potId });
    const by = {}; for (const f of flows) by[f.m] = (by[f.m] || 0) + f.amount;
    let cum = 0, ok = !useCard || c.limit - usedFrom(c, flows[0].m) >= amount;
    for (const p of base) { cum += by[p.m] || 0; if (cum && p.bal - cum < 0) { ok = false; break; } }
    if (ok) return m;
  }
  return null;
}
function wishPlan(w, pmap, base) {
  const p = w.potId && pot(w.potId), saved = p ? Math.max(0, potBalance(p)) : 0, cash = cashPrice(w);
  const remaining = Math.max(0, cash - saved), cm = thisMonth();
  const months = w.target ? Math.max(1, monthDiff(cm, mkey(w.target))) : null;
  const res = { saved, cash, remaining, months, perMonth: months ? Math.ceil(remaining / months) : null, pct: cash ? saved / cash * 100 : 0, p };
  if (p) {
    res.monthSaved = potNet(p, cm);
    res.pace = Math.round([0, 1, 2].reduce((s, k) => s + potNet(p, addM(cm, -k)), 0) / 3);
    if (remaining > 0 && res.pace > 0) res.eta = addM(cm, Math.ceil(remaining / res.pace));
  }
  if (w.method === 'cartao' && card(w.cardId)) {
    const c = card(w.cardId), date = w.schedule?.date || (w.target && w.target > today() ? w.target : today());
    const first = invoiceKeyFor(c, date), ip = instPlan(w.price, w.n, w.interest), n = ip.n, inst = ip.pmt;
    const avail = c.limit - cardUsed(c);
    const rows = Array.from({ length: Math.min(n, 4) }, (_, i) => { const k = addM(first, i), cur = invoice(c, k).total; return { k, cur, after: cur + inst }; });
    res.sim = { c, first, n, inst, avail, fits: avail >= ip.total, rows, bal: pmap[first] != null ? pmap[first] - (w.schedule ? 0 : inst) : null };
  } else {
    const k = w.schedule ? mkey(w.schedule.date) : w.target ? mkey(w.target) : cm;
    res.cashBal = pmap[k] != null ? pmap[k] - (w.schedule ? 0 : remaining) : null; res.cashKey = k < cm ? cm : k;
  }
  if (!w.bought && !w.schedule && base) res.best = bestMonth(w, base);
  res.status = w.bought ? 'comprada' : w.schedule ? 'agendada' : (w.method === 'cartao' && res.sim ? res.sim.fits && res.best === cm : remaining <= 0) ? 'pronto' : 'juntando';
  return res;
}
const WSTAT = { juntando: ['Juntando', 'warn', '🪙'], pronto: ['Pronta para comprar', 'pos', '✅'], agendada: ['Agendada', 'info', '⏰'], comprada: ['Comprada', '', '🛍️'] };
function wishCard(w, pl) {
  const [pl1, pl2] = PRIO[w.priority] || PRIO.media, [st, stTone, stIc] = WSTAT[pl.status], s = pl.sim, sc = w.schedule, cm = thisMonth();
  const ph = (w.priceHistory || []).map(h => h.v), trend = ph.length > 1 ? (ph[ph.length - 1] - ph[0]) / ph[0] * 100 : 0;
  return `<div class="card wish">
    <div class="wish-head"><div class="grow"><h3>${esc(w.name)}</h3><div class="ra" style="margin-top:6px;flex-wrap:wrap">${pill(`${stIc} ${st}`, stTone)}${pill('Prioridade ' + pl1.toLowerCase(), pl2)}${w.target && !sc ? pill(`${icon('cal', 12)} ${fdateFull(w.target)}`, 'info') : ''}${pill(w.method === 'cartao' ? `💳 ${w.n}x` : 'à vista')}</div></div>
      <div class="r"><div class="big-num">${money(w.method === 'cartao' ? w.price : pl.cash)}</div>${ph.length > 1 ? `<div class="trend ${trend < 0 ? 'pos' : trend > 0 ? 'neg' : 'muted'}" title="Histórico de preço">${spark(ph)} ${trend < 0 ? '↓' : trend > 0 ? '↑' : '='} ${Math.abs(trend).toFixed(0)}%</div>` : ''}</div></div>
    ${sc ? `<div class="sched"><b>⏰ ${fdateFull(sc.date)}</b> · ${sc.method === 'cartao' ? `💳 ${esc(card(sc.cardId)?.name || '')} ${sc.n}x de ${money(Math.ceil(sc.amount / sc.n))}` : `à vista${sc.usePot ? ' com o cofrinho' : ''}`} · ${money(sc.amount)}${sc.date <= today() ? ` <span class="${sc.date < today() ? 'neg' : 'warn'}">· ${sc.date < today() ? 'atrasada' : 'é hoje!'}</span>` : ` · em ${Math.round((new Date(sc.date) - new Date(today())) / 864e5)} dia(s)`}</div>` : ''}
    ${pl.p ? `${progress(pl.pct, pl.p.color)}<div class="muted" style="font-size:12.5px;margin-top:4px">${esc(pl.p.icon)} ${money(pl.saved)} guardados de ${money(pl.cash)} · ${Math.min(100, pl.pct).toFixed(0)}%${pl.monthSaved ? ` · ${pl.monthSaved > 0 ? '+' : ''}${money(pl.monthSaved)} este mês` : ''}</div>` : ''}
    <div class="lines">
      ${pl.remaining > 0 && pl.months && !sc ? `<div>💡 Guarde <b>${money(pl.perMonth)}/mês</b> por ${pl.months} ${pl.months > 1 ? 'meses' : 'mês'} para comprar à vista na data.</div>` : pl.remaining <= 0 ? '<div class="ok">✓ Você já tem o valor à vista guardado!</div>' : !sc ? `<div>Faltam <b>${money(pl.remaining)}</b> para pagar à vista.${w.target ? '' : ' Defina uma data para calcular quanto guardar por mês.'}</div>` : ''}
      ${pl.p && pl.remaining > 0 ? `<div>📈 ${pl.pace > 0 ? `No seu ritmo (${money(pl.pace)}/mês) você junta o valor em <b>${mlabel(pl.eta)}</b>${w.target && pl.eta > mkey(w.target) ? ' <span class="bad">— depois da data desejada</span>' : ''}.` : 'Você ainda não guardou nada nos últimos 3 meses para esta compra.'}</div>` : ''}
      <details class="pays"${sc ? '' : ' open'}><summary>À vista × parcelado</summary>${payCompare(w)}</details>
      ${s ? `<div>No <b>${esc(s.c.name)}</b>: ${s.n}x de <b>${money(s.inst)}</b> a partir da fatura de ${mshort(s.first)}${s.n > 1 ? ` até ${mshort(addM(s.first, s.n - 1))}` : ''}.</div>
        <div>Limite disponível hoje: ${money(s.avail)} — ${s.fits ? '<span class="ok">cabe no limite ✓</span>' : '<span class="bad">limite insuficiente ✗</span>'}</div>
        ${s.bal != null ? `<div>Saldo previsto em ${mshort(s.first)} ${sc ? 'com' : 'após'} a parcela: <span class="${s.bal >= 0 ? 'ok' : 'bad'}">${money(s.bal)}</span></div>` : ''}
        <details class="pays"><summary>Impacto nas faturas</summary><div class="sim"><table>${s.rows.map(r => `<tr><td>${mshort(r.k)}</td><td class="muted">${money(r.cur)} →</td><td><b>${money(r.after)}</b></td></tr>`).join('')}</table></div></details>`
      : pl.cashBal != null ? `<div>Saldo disponível previsto em ${mshort(pl.cashKey)} ${sc ? 'com' : 'após'} a compra: <span class="${pl.cashBal >= 0 ? 'ok' : 'bad'}">${money(pl.cashBal)}</span> ${pl.cashBal >= 0 ? '— cabe no orçamento ✓' : '— ainda não cabe ✗'}</div>` : ''}
      ${!sc && !w.bought ? `<div>🗓️ Melhor mês para comprar: ${pl.best ? `<b>${pl.best === cm ? 'já neste mês' : mlabel(pl.best)}</b> <span class="muted">(sem deixar o saldo previsto negativo${s ? ' e com limite no cartão' : ''})</span>` : '<span class="bad">nenhum nos próximos 18 meses com a projeção atual</span>'}</div>` : ''}
      ${w.link ? `<div><a href="${esc(w.link)}" target="_blank" rel="noopener noreferrer nofollow" class="link">Ver produto ↗</a></div>` : ''}
      ${w.notes ? `<div class="muted">${esc(w.notes)}</div>` : ''}
    </div>
    <div class="btns">${pl.p ? `<button class="btn sm" data-action="potMove" data-id="${pl.p.id}" data-kind="save" ${pl.perMonth ? `data-preset="${pl.perMonth}"` : ''}>${icon('piggy', 14)} Guardar</button>` : ''}<button class="btn sm" data-action="scheduleWish" data-id="${w.id}">⏰ ${sc ? 'Reagendar' : 'Agendar'}</button><button class="btn primary sm" data-action="${sc ? 'wishDue' : 'buyWish'}" data-id="${w.id}">${icon('bag', 14)} Comprar</button><button class="btn ghost sm" data-action="wishPrice" data-id="${w.id}">💲 Preço</button><button class="btn ghost sm" data-action="editWish" data-id="${w.id}">Editar</button></div>
  </div>`;
}
function planWishes() {
  if (!S.wishes.length) return `<div class="card">${empty('🎯', 'Planeje suas próximas compras', 'Cadastre o que você quer comprar e veja quanto guardar por mês, se é melhor pagar à vista ou parcelado, o melhor mês para comprar e o impacto nas faturas. Depois, agende a compra para ela entrar na projeção e nos lembretes.', '<div class="btns" style="justify-content:center"><button class="btn primary" data-action="newWish">Planejar compra</button><button class="btn" data-action="scheduleNew">⏰ Agendar compra</button></div>')}</div>`;
  const base = projection(24), pmap = Object.fromEntries(base.map(x => [x.m, x.bal]));
  const plans = new Map(S.wishes.map(w => [w, wishPlan(w, pmap, base)]));
  const open = S.wishes.filter(w => !w.bought).sort((a, b) => (PRIO[a.priority]?.[2] ?? 1) - (PRIO[b.priority]?.[2] ?? 1) || (a.schedule?.date || a.target || '9').localeCompare(b.schedule?.date || b.target || '9'));
  const bought = S.wishes.filter(w => w.bought).sort((a, b) => b.bought.localeCompare(a.bought));
  const sched = open.filter(w => w.schedule).sort((a, b) => a.schedule.date.localeCompare(b.schedule.date));
  const cnt = k => k === 'todas' ? open.length : k === 'comprada' ? bought.length : open.filter(w => plans.get(w).status === k).length;
  const f = ui.wishF, shown = f === 'todas' ? open : f === 'comprada' ? [] : open.filter(w => plans.get(w).status === f);
  const total = open.reduce((s, w) => s + plans.get(w).cash, 0), perMonth = open.reduce((s, w) => s + (w.schedule ? 0 : plans.get(w).perMonth || 0), 0);
  return `
    <div class="grid g4">${kpi('Compras planejadas', String(open.length), `${cnt('pronto')} pronta(s) para comprar`)}${kpi('Valor total (à vista)', money(total))}${kpi('Guardar por mês', money(perMonth), 'para cumprir as datas')}${kpi('Agendadas', money(sched.reduce((s, w) => s + w.schedule.amount, 0)), `${sched.length} compra(s) na projeção`)}</div>
    ${sched.length ? `<div class="section card">${secHead('⏰ Compras agendadas', '<span class="muted" style="font-size:12.5px">entram na projeção, nos vencimentos e nos lembretes</span>')}<div class="list">${sched.map(w => { const s = w.schedule, late = s.date < today(); return row({ ic: '🛍️', color: late ? '#ef4444' : '#3b82f6', title: esc(w.name), sub: `${late ? '<span class="neg">atrasada · </span>' : ''}${dayLabel(s.date)} · ${s.method === 'cartao' ? `💳 ${esc(card(s.cardId)?.name || '')} ${s.n}x de ${money(Math.ceil(s.amount / s.n))}` : 'à vista'}`, amt: money(s.amount), act: `data-action="scheduleWish" data-id="${w.id}"`, extra: `<button class="btn sm ${s.date <= today() ? 'primary' : ''}" data-action="wishDue" data-id="${w.id}">Comprar</button>` }); }).join('')}</div></div>` : ''}
    <div class="tabs section" role="tablist" style="flex-wrap:wrap">${[['todas', 'Todas'], ['juntando', 'Juntando'], ['pronto', 'Prontas'], ['agendada', 'Agendadas'], ['comprada', 'Compradas']].map(([k, l]) => `<button role="tab" class="${f === k ? 'on' : ''}" data-action="wishF" data-f="${k}">${l} <small>${cnt(k)}</small></button>`).join('')}</div>
    ${f !== 'comprada' ? `<div class="grid g2 section">${shown.map(w => wishCard(w, plans.get(w))).join('') || `<div class="card">${empty('✅', 'Nada aqui', f === 'todas' ? 'Nenhuma compra pendente.' : 'Nenhuma compra neste status.')}</div>`}</div>` : ''}
    ${bought.length && (f === 'todas' || f === 'comprada') ? `<div class="section card">${secHead('Já compradas')}<div class="list">${bought.map(w => row({ ic: '🛍️', color: '#22c55e', title: esc(w.name), sub: `comprado em ${fdateFull(w.bought)}${w.paid && w.paid !== w.price ? ` · planejado ${money(w.price)}` : ''}`, amt: money(w.paid || w.price), act: `data-action="editWish" data-id="${w.id}"` })).join('')}</div></div>` : ''}`;
}
function planProjection() {
  const pr = projection(12), neg = pr.find(p => p.bal < 0);
  const hasW = pr.some(p => p.wish), hasJ = pr.some(p => p.jur), jurT = pr.reduce((s, p) => s + p.jur, 0);
  const st = S.settings;
  return `
    ${neg ? `<div class="card" style="border-color:color-mix(in srgb,var(--neg) 45%,var(--line));margin-bottom:14px">⚠️ <b>Atenção:</b> pelo que está registrado, seu saldo fica negativo em <b>${mlabel(neg.m)}</b> (${money(neg.bal)}). Reveja gastos, parcelamentos ou compras agendadas.${jurT ? ` Juros estimados no período: <b class="neg">${money(jurT)}</b>.` : ''}</div>` : `<div class="card" style="border-color:color-mix(in srgb,var(--pos) 40%,var(--line));margin-bottom:14px">✅ Seu saldo previsto se mantém positivo nos próximos 12 meses.</div>`}
    <div class="card">${secHead('Saldo disponível previsto')}${bars(pr.map(p => ({ label: mshort(p.m), values: [p.bal] })), [{ name: 'Saldo', color: 'sign' }])}</div>
    <div class="card section"><div class="table-wrap"><table class="t"><thead><tr><th>Mês</th><th class="r">Saldo no início</th><th class="r">Entradas</th><th class="r">Contas e despesas</th><th class="r">Faturas</th>${hasW ? '<th class="r">Compras agendadas</th>' : ''}${hasJ ? '<th class="r">Juros est.</th>' : ''}<th class="r">Saldo no fim</th></tr></thead><tbody>
      ${pr.map(p => `<tr><td style="text-transform:capitalize">${mlabel(p.m)}</td><td class="r muted">${money(p.start)}</td><td class="r pos">${money(p.inn)}</td><td class="r">${money(p.out)}</td><td class="r">${money(p.inv)}</td>${hasW ? `<td class="r">${p.wish ? money(p.wish) : '—'}</td>` : ''}${hasJ ? `<td class="r neg">${p.jur ? money(p.jur) : '—'}</td>` : ''}<td class="r"><b class="${p.bal >= 0 ? 'pos' : 'neg'}">${money(p.bal)}</b></td></tr>`).join('')}
    </tbody></table></div><p class="muted" style="font-size:12.5px;margin-bottom:0">A projeção parte do saldo disponível atual e considera receitas e contas fixas, parcelamentos, lançamentos agendados, compras agendadas, contas informais com data e faturas de cartão ainda não pagas. ${st.chequeRate || st.cardRate ? `Juros estimados com cheque especial de ${String(st.chequeRate).replace('.', ',')}% a.m. e rotativo de ${String(st.cardRate).replace('.', ',')}% a.m.` : 'Configure as taxas do seu banco para estimar juros de cheque especial e de fatura atrasada.'} <button class="link" data-action="rates">Configurar juros</button></p></div>`;
}

/* ===================== Render / navegação ===================== */
const ROUTES = [
  ['inicio', 'Início', 'home'], ['pagamentos', 'Organizar pagamentos', 'check'], ['lancamentos', 'Lançamentos', 'list'], ['cartoes', 'Cartões', 'card'], ['planejamento', 'Planejamento', 'target'],
  ['guardado', 'Guardado', 'piggy'], ['fixas', 'Fixas e parcelas', 'repeat'], ['informais', 'Informais', 'users'], ['orcamentos', 'Orçamentos', 'pie'],
  ['contas', 'Contas', 'wallet'], ['historico', 'Histórico', 'clock'], ['relatorios', 'Relatórios', 'chart'], ['ajustes', 'Ajustes', 'gear'],
];
const BOTTOM = ['inicio', 'pagamentos', 'lancamentos', 'cartoes'];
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
  if (changed) window.scrollTo(0, 0);
  view.innerHTML = VIEWS[ui.route]();
  if (ui.route === 'pagamentos') initPlan(view);
  if (sharePend) setTimeout(abrirShare, 60);
  if (changed) {
    view.classList.remove('enter'); void view.offsetWidth; view.classList.add('enter');
    if (first) countUp(view); // contagem só na abertura: ao trocar de tela os valores já entram certos
    const o = ui.ccRect; ui.ccRect = null;
    if (o && ui.route === 'cartao') { const big = $('.cc.big', view); if (big) expandir(big, o, true); }
  }
  $('#sidenav').innerHTML = ROUTES.map(([id, t, ic]) => `<a href="#/${id}" class="${navRoute === id ? 'on' : ''}"${navRoute === id ? ' aria-current="page"' : ''}>${icon(ic)}${t}</a>`).join('');
  $('#bottomnav').innerHTML = BOTTOM.map(id => { const [, t, ic] = ROUTES.find(x => x[0] === id); return `<a href="#/${id}" class="${navRoute === id ? 'on' : ''}">${icon(ic, 22)}<span>${t === 'Planejamento' ? 'Planejar' : t === 'Organizar pagamentos' ? 'Pagar' : t}</span></a>`; }).join('') + `<button data-action="more" class="${BOTTOM.includes(navRoute) ? '' : 'on'}">${icon('more', 22)}<span>Mais</span></button>`;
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
      ['newTx', 'expense', '🧾', 'Despesa', 'Gasto pago com conta/dinheiro'], ['newTx', 'income', '💰', 'Receita', 'Salário, extra, rendimento'], ['capture', '', '⚡', 'Capturar do banco', 'Colar aviso, Pix ou SMS'],
      ['newPurchase', '', '💳', 'Compra no cartão', 'À vista ou parcelada'], ['newTx', 'transfer', '⇄', 'Transferência', 'Entre suas contas'],
      ['newRec', '', '🔁', 'Conta fixa / parcelada', 'Aluguel, financiamento, carnê'], ['quickSave', '', '🐷', 'Guardar dinheiro', 'Depositar em um cofrinho'],
      ['scheduleBill', '', '⏰', 'Agendar conta', 'A pagar, com vencimento e lembrete'], ['newInformal', '', '🤝', 'Conta informal', 'Emprestei / devo a alguém'],
      ['newWish', '', '🎯', 'Compra futura', 'Planejar e simular'], ['scheduleNew', '', '🛍️', 'Agendar compra', 'Data, cartão/à vista e lembrete'],
      ['quickInvoice', '', '✅', 'Pagar fatura', 'Registrar pagamento do cartão'], ['importStmt', '', '📄', 'Importar extrato', 'PDF, OFX ou CSV do banco'],
    ];
    const uso = S.settings.quickUse, chave = o => o[0] + (o[1] ? ':' + o[1] : '');
    const top = opts.map((o, i) => [o, i]).sort((a, b) => (uso[chave(b[0])] || 0) - (uso[chave(a[0])] || 0) || a[1] - b[1]).slice(0, 4).map(x => x[0]);
    const resto = opts.filter(o => !top.includes(o));
    const bt = o => `<button data-action="${o[0]}" data-type="${o[1]}" data-uso="${chave(o)}"><span style="font-size:22px">${o[2]}</span>${o[3]}<small>${o[4]}</small></button>`;
    openModal(`<div class="mhead"><h2>Novo lançamento</h2><button class="icon-btn" data-action="closeModal" aria-label="Fechar">${icon('x', 18)}</button></div><div class="sheet-grid top">${top.map(bt).join('')}</div><details class="mais"><summary>Mais opções <small>${resto.length}</small></summary><div class="sheet-grid">${resto.map(bt).join('')}</div></details>`);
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
  wishF: d => { ui.wishF = d.f; render(); },
  wishPrice: d => { const w = byId(S.wishes, d.id); w && priceForm(w); },
  scheduleWish: d => { const w = byId(S.wishes, d.id); w && scheduleWishForm(w); },
  wishDue: d => { const w = byId(S.wishes, d.id); w && wishDueBox(w); },
  unscheduleWish: d => { const w = byId(S.wishes, d.id); if (!w) return; confirmBox(`Cancelar o agendamento de "${w.name}"? A compra continua planejada.`, () => { w.schedule = null; logAct('wish', `Agendamento cancelado: ${w.name}`); save(); render(); toast('Agendamento cancelado'); }, 'Cancelar agendamento', false); },
  scheduleNew() {
    const open = S.wishes.filter(w => !w.bought && !w.schedule);
    if (!open.length) return wishForm(null, 'schedule');
    openModal(`<div class="mhead"><h2>Agendar qual compra?</h2><button class="icon-btn" data-action="closeModal" aria-label="Fechar">${icon('x', 18)}</button></div><div class="list">${open.map(w => row({ ic: '🎯', color: '#3b82f6', title: esc(w.name), sub: w.target ? `planejada para ${fdateFull(w.target)}` : 'sem data', amt: money(w.price), act: `data-action="scheduleWish" data-id="${w.id}"` })).join('')}${row({ ic: '➕', color: '#22c55e', title: 'Nova compra', sub: 'Cadastrar e agendar', amt: '', act: 'data-action="newSchedWish"' })}</div>`);
  },
  newSchedWish: () => wishForm(null, 'schedule'),
  atts: d => { const x = byId(S.tx, d.id) || byId(S.purchases, d.id); x && attViewer(x); },
  adjust: d => { const a = acc(d.id); a && adjustForm(a); },
  anticipate: d => { const p = byId(S.purchases, d.id); p && anticipateForm(p); },
  unanticipate: d => { const p = byId(S.purchases, d.id); if (!p) return; confirmBox(`Desfazer a antecipação de "${p.desc}"? As parcelas voltam para as faturas originais.`, () => { delete p.moves; delete p.disc; logAct('ant', `Antecipação desfeita: ${p.desc}`); save(); render(); toast('Antecipação desfeita ↩'); }, 'Desfazer', false); },
  goal: () => goalForm(),
  clearGoal: () => { S.settings.savingGoal = null; logAct('sys', 'Meta de economia removida'); save(); closeModal(); render(); toast('Meta removida'); },
  rates: () => ratesForm(),
  importStmt: () => importStatement(),
  capture: () => openCapture(),
  buyWish: d => { const w = byId(S.wishes, d.id); w && buyWishForm(w); },
  goPlan: d => { ui.planTab = d.tab || 'proximo'; ui.planMonth = addM(thisMonth(), 1); location.hash = '#/planejamento'; render(); },
  planTab: d => { ui.planTab = d.tab; render(); },
  planMonth: d => { ui.planMonth = addM(ui.planMonth, +d.d); render(); },
  month: d => { ui.month = addM(ui.month, +d.d); render(); },
  budgets: () => budgetForm(),
  newCat: () => catForm(), editCat: d => catForm(byId(S.categories, d.id)),
  profile: () => profileForm(),
  planMode: d => { ui.planMode = d.m === 'dia' ? 'dia' : 'lista'; render(); },
  planDaySel(d, el) {
    const car = el.closest('.pl-car');
    if (!car || Math.abs(el.offsetLeft + el.offsetWidth / 2 - (car.scrollLeft + car.clientWidth / 2)) < 12) { ui.planDay = d.day; render(); return; }
    car.scrollTo({ left: el.offsetLeft + el.offsetWidth / 2 - car.clientWidth / 2, behavior: calmo() ? 'auto' : 'smooth' });
  },
  planPay(d, el) { if (!BK_RE.test(d.k)) return; if ($('#modal-root .modal-back')) closeModal(); el?.closest?.('.pl-row')?.querySelector('.pl-pay')?.blur(); planPagar(d.k); },
  planDel: d => { if (!BK_RE.test(d.k)) return; closeModal(); planRemover(d.k); },
  planBack: d => { const P = planOf(thisMonth()); P.x = P.x.filter(k => k !== d.k); save(); render(); toast('De volta à lista ✓'); },
  planMenu(d) {
    const u = planItems().ativos.find(x => x.key === d.k); if (!u) return;
    const abrir = u.act.replace('data-action=', 'data-action="planOpen" data-orig=');
    openModal(`<div class="mhead"><h2>${esc(u.desc)}</h2><button class="icon-btn" data-action="closeModal" aria-label="Fechar">${icon('x', 18)}</button></div>
      <div class="preview" style="display:block">${signed(u.amount, '-')} · vence ${fdateFull(u.date)}${u.late ? ' · <span class="neg">atrasada</span>' : ''}${u.debit ? ` · depois dela ${u.fica < 0 ? 'faltam' : 'ficam'} <b>${money(Math.abs(u.fica))}</b>` : ''}</div>
      <div class="sheet-grid">
        <button data-action="planPay" data-k="${esc(u.key)}"><span style="font-size:22px">✅</span>Pagar agora<small>Debita do saldo hoje</small></button>
        <button data-action="planDayEdit" data-k="${esc(u.key)}"><span style="font-size:22px">📅</span>Pagar em outro dia<small>Hoje: ${u.day === today() ? 'hoje' : fdateFull(u.day)}</small></button>
        <button ${abrir}><span style="font-size:22px">🧾</span>Pagar com detalhes<small>Escolher conta, data e receita</small></button>
        <button data-action="planDel" data-k="${esc(u.key)}"><span style="font-size:22px">⏸️</span>Remover da lista<small>Não vou pagar este mês</small></button>
      </div>`);
  },
  planOpen(d) { const fn = A[d.orig]; if (!fn || d.orig === 'planOpen') return; closeModal(); fn(d); },
  planDayEdit(d) {
    const u = planItems().ativos.find(x => x.key === d.k); if (!u) return;
    const m = thisMonth(), P = planOf(m);
    openForm({
      title: 'Pagar em qual dia?', intro: `<div class="preview"><b>${esc(u.desc)}</b> · ${money(u.amount)} · vence ${fdateFull(u.date)}</div>`,
      fields: [{ name: 'day', type: 'date', label: 'Dia do pagamento', value: u.day, required: true }],
      extraBtns: P.d[u.key] ? `<button type="button" class="btn ghost" data-action="planDayReset" data-k="${esc(u.key)}">Usar o vencimento</button>` : '',
      onSubmit(v) {
        if (v.day < today()) return 'Escolha hoje ou um dia mais à frente.';
        if (mkey(v.day) !== m) return `Escolha um dia de ${MONTHS[+m.slice(5) - 1]}.`;
        P.d[u.key] = v.day; ui.planDay = v.day;
        return { msg: `Vai pagar ${v.day === today() ? 'hoje' : 'em ' + fdateFull(v.day)} ✓` };
      },
    });
  },
  planDayReset: d => { delete planOf(thisMonth()).d[d.k]; save(); closeModal(); render(); },
  upTab: d => { ui.upTab = d.t === 'pagas' ? 'pagas' : 'vencer'; render(); },
  fundPick(d) {
    const b = billInfo(d.k); if (!b) return;
    const cur = fundOf(d.k), list = fundChoices(mkey(b.date));
    const opt = x => {
      const u = fundUse(x.k, d.k), sobra = x.amount - u.v - b.amount;
      return `<button type="button" class="row fund-opt${x.k === cur ? ' on' : ''}" data-action="fundSet" data-k="${esc(d.k)}" data-f="${esc(x.k)}"><div class="ic" style="--c:#22c55e">💰</div><div class="grow"><div class="t">${esc(x.desc)}${x.k === cur ? ' <span class="pill pos">atual</span>' : ''}</div><div class="s">${x.ok ? 'recebida' : 'prevista'} ${fdateFull(x.date)} · ${money(x.amount)}${u.n ? ` · já cobre ${u.n} conta(s): ${money(u.v)}` : ''}</div></div><div class="amt ${sobra < 0 ? 'neg' : 'pos'}">${sobra < 0 ? 'faltam ' + money(-sobra) : 'sobram ' + money(sobra)}<small>com esta conta</small></div></button>`;
    };
    openModal(`<div class="mhead"><h2>Pagar com qual receita?</h2><button class="icon-btn" data-action="closeModal" aria-label="Fechar">${icon('x', 18)}</button></div>
      <div class="preview" style="display:block"><b>${esc(b.desc)}</b> · ${money(b.amount)} · vence ${fdateFull(b.date)}</div>
      ${list.length ? `<div class="list" style="margin-top:10px">${list.map(opt).join('')}</div>` : empty('💰', 'Nenhuma receita por perto', `Cadastre uma receita entre ${mlabel(addM(mkey(b.date), -1))} e ${mlabel(addM(mkey(b.date), 1))}, como o salário, para vincular esta conta.`, '<button class="btn primary" data-action="newTx" data-type="income">+ Receita</button>')}
      <div class="mfoot">${cur ? `<button class="btn ghost danger" data-action="fundSet" data-k="${esc(d.k)}" data-f="">Remover vínculo</button>` : ''}<span class="grow"></span><button class="btn ghost" data-action="closeModal">Fechar</button></div>`);
  },
  fundSet(d) {
    const b = billInfo(d.k), f = d.f ? fundInfo(d.f) : null; if (!b) return;
    setFund(d.k, d.f); save(); closeModal(); render();
    toast(f ? `${b.desc} → ${f.desc} ✓` : 'Vínculo removido');
  },
  toggleHide() {
    S.settings.hide = !S.settings.hide; save(); render();
    if (!S.settings.hide && !calmo()) { const v = $('#view'); v.classList.remove('revela'); void v.offsetWidth; v.classList.add('revela'); setTimeout(() => v.classList.remove('revela'), 650); }
  },
  toggleTheme(d, el) {
    const troca = () => { S.settings.theme = S.settings.theme === 'light' ? 'dark' : 'light'; save(); applyTheme(); render(); };
    if (!temVT() || !el) return troca();
    const r = el.getBoundingClientRect(), h = document.documentElement;
    h.style.setProperty('--vx', `${r.left + r.width / 2}px`); h.style.setProperty('--vy', `${r.top + r.height / 2}px`);
    h.classList.add('tema');
    transicao(troca, () => h.classList.remove('tema'));
  },
  setPin: () => pinForm(),
  removePin: () => removePinForm(),
  lockNow: () => lockApp(),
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
        confirmBox(`Restaurar este backup? Os dados atuais serão substituídos (${data.tx.length} lançamentos, ${data.cards.length} cartões).`, () => { data.settings.pin = encKey ? { v: 2 } : data.settings.pin?.hash ? data.settings.pin : S.settings.pin?.hash ? S.settings.pin : null; S = data; logAct('sys', 'Backup restaurado'); save(); applyTheme(); render(); attGC(); toast('Backup restaurado ✓'); }, 'Restaurar', false);
      };
      rd.readAsText(f);
    };
    inp.click();
  },
  exportCSV() {
    const rows = [['Data', 'Pagamento/vencimento', 'Tipo', 'Descrição', 'Categoria', 'Conta/Cartão', 'Parcela', 'Valor', 'Status']];
    const T = { income: 'Receita', expense: 'Despesa', transfer: 'Transferência', invoice: 'Pagamento de fatura', save: 'Guardado', withdraw: 'Retirada', adjust: 'Ajuste de saldo' };
    const num = c => (c / 100).toFixed(2).replace('.', ',');
    for (const t of [...S.tx].sort((a, b) => a.date.localeCompare(b.date))) rows.push([fdateFull(t.date), fdateFull(txDue(t)), T[t.type] || t.type, t.desc, t.category ? cat(t.category).name : '', t.type === 'transfer' ? `${acc(t.accountId)?.name || ''} → ${acc(t.toAccountId)?.name || ''}` : acc(t.accountId)?.name || (t.potId ? pot(t.potId)?.name : '') || '', '', num(['income', 'withdraw'].includes(t.type) || (t.type === 'adjust' && t.sign > 0) ? t.amount : -t.amount), t.paid ? 'Efetivado' : 'Pendente']);
    for (const i0 of S.informal) for (const x of i0.payments) rows.push([fdateFull(i0.date), fdateFull(x.date), i0.kind === 'receber' ? 'Informal (recebido)' : 'Informal (pago)', `${i0.person}: ${i0.desc}`, '', acc(x.accountId)?.name || 'fora das contas', '', num(i0.kind === 'receber' ? x.amount : -x.amount), 'Efetivado']);
    for (const p of S.purchases) for (let i = 0; i < p.n; i++) { const c = card(p.cardId); const k = instKey(p, i); rows.push([fdateFull(p.date), fdateFull(c ? invoiceDates(c, k).due : k + '-01'), 'Cartão', p.desc, cat(p.category).name, c?.name || '', p.n > 1 ? `${i + 1}/${p.n}` : '', num(-instNet(p, i)), `Fatura ${mshort(k)}${p.moves?.[i] ? ' (antecipada)' : ''}`]); }
    const csv = '﻿' + rows.map(r => r.map(v => { v = String(v ?? ''); if (/^[=+\-@\t\r]/.test(v) && !/^-?\d/.test(v)) v = "'" + v; return `"${v.replace(/"/g, '""')}"`; }).join(';')).join('\r\n');
    download(`dinheirado-${today()}.csv`, csv, 'text/csv;charset=utf-8'); toast('CSV exportado ✓');
  },
  demo() {
    const go = () => { const keep = { ...S.settings }; S = demoData(); S.settings = { ...S.settings, theme: keep.theme, pin: keep.pin, phone: keep.phone, remindDays: keep.remindDays, notify: keep.notify }; save(); location.hash = '#/inicio'; render(); attGC(); toast('Dados de exemplo carregados'); };
    (S.tx.length || S.accounts.length) ? confirmBox('Substituir seus dados atuais pelos dados de exemplo? Faça um backup antes se quiser mantê-los.', go, 'Substituir') : go();
  },
  reset() { confirmBox('Apagar TODOS os dados deste aparelho? Recomendamos baixar um backup antes.', () => { const theme = S.settings.theme; S = blank(); S.settings.theme = theme; if (encKey) S.settings.pin = { v: 2 }; save(); attClear(); location.hash = '#/inicio'; render(); toast('Dados apagados'); }, 'Apagar tudo'); },
};
/* ===================== Importar extrato (OFX / CSV) ===================== */
function parseNum(s) {
  s = String(s ?? '').trim(); if (!s) return NaN;
  let neg = /^\(.*\)$/.test(s) || /-/.test(s) || /\sD$/i.test(s);
  s = s.replace(/[^\d.,]/g, '');
  const lc = s.lastIndexOf(','), ld = s.lastIndexOf('.');
  if (lc > -1 && ld > -1) s = lc > ld ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '');
  else if (lc > -1) s = /,\d{1,2}$/.test(s) ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '');
  else if (ld > -1 && !/\.\d{1,2}$/.test(s)) s = s.replace(/\./g, '');
  const n = Number(s); return Number.isFinite(n) && s ? Math.round(n * 100) * (neg ? -1 : 1) : NaN;
}
function parseDateBR(s) {
  s = String(s ?? '').trim(); let m;
  if ((m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s))) return `${m[1]}-${m[2]}-${m[3]}`;
  if ((m = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})/.exec(s))) { const y = m[3].length === 2 ? '20' + m[3] : m[3]; if (+m[2] >= 1 && +m[2] <= 12 && +m[1] >= 1 && +m[1] <= 31) return `${y}-${pad(m[2])}-${pad(m[1])}`; }
  if ((m = /^(\d{4})(\d{2})(\d{2})/.exec(s))) return `${m[1]}-${m[2]}-${m[3]}`;
  return '';
}
function parseOFX(txt) {
  const out = [];
  for (const blk of txt.split(/<STMTTRN>/i).slice(1)) {
    const b = blk.split(/<\/STMTTRN>/i)[0];
    const tag = t => { const m = new RegExp(`<${t}>([^<\\r\\n]*)`, 'i').exec(b); return m ? m[1].trim() : ''; };
    const date = parseDateBR(tag('DTPOSTED')), amount = parseNum(tag('TRNAMT'));
    const desc = (tag('MEMO') || tag('NAME') || tag('PAYEE') || 'Lançamento').replace(/&amp;/g, '&').replace(/\s+/g, ' ');
    if (date && Number.isFinite(amount) && amount) out.push({ date, amount, desc, fitid: tag('FITID') });
  }
  return out;
}
function splitCSV(line, d) {
  const out = []; let cur = '', q = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (q) { if (ch === '"') { if (line[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += ch; }
    else if (ch === '"') q = true; else if (ch === d) { out.push(cur.trim()); cur = ''; } else cur += ch;
  }
  out.push(cur.trim()); return out;
}
function parseCSV(txt) {
  const lines = txt.split(/\r?\n/).filter(l => l.trim());
  if (!lines.length) return [];
  const d = [';', '\t', ','].map(x => [x, splitCSV(lines[0], x).length]).sort((a, b) => b[1] - a[1])[0][0];
  const rows = lines.map(l => splitCSV(l, d));
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  let hi = rows.findIndex(r => r.some(c => /^(data|date)/.test(norm(c))));
  let ci = { date: -1, desc: -1, amount: -1, cred: -1, deb: -1 };
  if (hi > -1 && hi < 15) {
    rows[hi].forEach((c, i) => { const h = norm(c);
      if (ci.date < 0 && /^(data|date)/.test(h)) ci.date = i;
      else if (ci.desc < 0 && /(descri|histor|memo|lancamento|title|titulo|estabelec|detalhe)/.test(h)) ci.desc = i;
      else if (ci.amount < 0 && /^(valor|amount|quantia|montante)/.test(h)) ci.amount = i;
      else if (ci.cred < 0 && /(credito|entrada)/.test(h)) ci.cred = i;
      else if (ci.deb < 0 && /(debito|saida)/.test(h)) ci.deb = i; });
  } else hi = -1;
  const body = rows.slice(hi + 1);
  if (ci.date < 0) { const s = body.find(r => r.some(c => parseDateBR(c))); if (!s) return []; ci.date = s.findIndex(c => parseDateBR(c)); }
  if (ci.amount < 0 && ci.cred < 0) { const s = body[0] || []; for (let i = s.length - 1; i >= 0; i--) if (i !== ci.date && Number.isFinite(parseNum(s[i])) && /\d[.,]\d{2}\s*$/.test(s[i])) { ci.amount = i; break; } }
  if (ci.desc < 0) { const s = body[0] || []; let best = -1, len = 0; s.forEach((c, i) => { if (i !== ci.date && i !== ci.amount && c.length > len && !Number.isFinite(parseNum(c))) { best = i; len = c.length; } }); ci.desc = best; }
  const out = [];
  for (const r of body) {
    const date = parseDateBR(r[ci.date]);
    let amount = ci.amount > -1 ? parseNum(r[ci.amount]) : NaN;
    if (!Number.isFinite(amount)) { const c = parseNum(r[ci.cred]), db = parseNum(r[ci.deb]); amount = (Number.isFinite(c) ? Math.abs(c) : 0) - (Number.isFinite(db) ? Math.abs(db) : 0); }
    const desc = (r[ci.desc] || 'Lançamento').replace(/\s+/g, ' ').slice(0, 80);
    if (date && Number.isFinite(amount) && amount && !/^saldo/i.test(norm(desc))) out.push({ date, amount, desc, fitid: '' });
  }
  return out;
}
const CAT_RULES = [
  ['mercado', /mercad|supermerc|atacad|carrefour|assai|hortifruti|sacolao|acougue|emporio/], ['alimentacao', /ifood|restaur|lanch|padaria|panific|salgad|sorvet|espetar|churrasc|burger|pizza|cafe|rappi|mcdonald|bk |sabor/],
  ['transporte', /uber|\b99\b|posto|combust|shell|ipiranga|estacion|metro|onibus|pedagio|sem parar|veloe/], ['saude', /farm|drog|hospital|clinic|laborat|medic|odonto|unimed/],
  ['assinaturas', /netflix|spotify|prime video|amazon prime|disney|youtube|hbo|globoplay|deezer|apple\.com|google one|icloud/], ['contas', /energia|enel|cemig|light|copel|sabesp|saneam|agua|internet|vivo|claro|\btim\b|\boi\b|telefon/],
  ['moradia', /aluguel|condomin|iptu|imobili/], ['educacao', /escola|faculd|univers|curso|udemy|alura|livrar/], ['lazer', /cinema|ingresso|show|steam|playstation|xbox|bar /],
  ['impostos', /\biof\b|tarifa|anuidade|imposto|darf|ipva|juros|encargo/], ['compras', /\bloja|lingerie|americanas|magazine|shein|shopee|mercado livre|mercadolivre|tiktok shop|aliexpress|renner|riachuelo|\bveste/], ['salario', /salario|folha|pagto sal|proventos/], ['rendimentos', /rendimento|juros|dividend|remuneracao/],
];
function guessCat(desc, inc) {
  const n = desc.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const prev = [...S.tx].reverse().find(t => t.category && (t.type === (inc ? 'income' : 'expense')) && t.desc.toLowerCase() === desc.toLowerCase());
  if (prev) return prev.category;
  for (const [id, re] of CAT_RULES) if (re.test(n) && byId(S.categories, id)?.kind === (inc ? 'income' : 'expense')) return id;
  return inc ? 'outras_receitas' : 'outros';
}
function importStatement() {
  if (!S.accounts.length) return needAccount();
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.pdf,.ofx,.qfx,.csv,.txt,application/pdf,text/csv,application/x-ofx';
  inp.onchange = () => inp.files[0] && importarArquivo(inp.files[0]);
  inp.click();
}
/* Lê o arquivo do extrato (PDF, OFX ou CSV) aqui no aparelho e abre a revisão */
async function importarArquivo(f) {
  if (!S.accounts.length) return needAccount();
  if (f.size > 15 * 1024 * 1024) return toast('Arquivo muito grande (máx. 15 MB).', 'err');
  const nome = String(f.name || 'extrato').slice(0, 80), buf = await f.arrayBuffer();
  if (/\.pdf$/i.test(nome) || f.type === 'application/pdf' || new TextDecoder().decode(buf.slice(0, 5)) === '%PDF-') return importarPDF(buf, nome);
  if (/^image\//.test(f.type)) return toast('Foto/print ainda não é lido. Use o PDF ou o OFX do extrato.', 'err');
  let txt = new TextDecoder('utf-8').decode(buf);
  if (txt.includes('�')) txt = new TextDecoder('windows-1252').decode(buf);
  const isOFX = /<OFX>|<STMTTRN>/i.test(txt);
  if (!isOFX && !/[;,\t]/.test(txt.split('\n')[0] || '') && parseAvisos(txt).length) return openCapture(txt); // .txt com avisos copiados
  let rows = isOFX ? parseOFX(txt) : parseCSV(txt);
  if (!rows.length) return toast('Nenhum lançamento reconhecido no arquivo. Use o PDF, OFX ou CSV do extrato.', 'err');
  const cartao = isOFX ? /<CREDITCARDMSGSRSV1>|<CCSTMTRS>/i.test(txt) : /^\s*date\s*[,;]\s*title\s*[,;]\s*amount/i.test(txt);
  const banco = isOFX ? (/<ORG>([^<\r\n]+)/i.exec(txt) || [])[1] || '' : '';
  if (rows.length > 500) { toast('Mostrando os 500 lançamentos mais recentes.'); rows = rows.sort((a, b) => b.date.localeCompare(a.date)).slice(0, 500); }
  const lb = isOFX && !cartao && /<LEDGERBAL>[\s\S]*?<BALAMT>\s*([-+]?[\d.,]+)[\s\S]*?<DTASOF>\s*(\d{8})/i.exec(txt);
  const saldo = lb && Number.isFinite(parseNum(lb[1])) ? { date: `${lb[2].slice(0, 4)}-${lb[2].slice(4, 6)}-${lb[2].slice(6, 8)}`, v: parseNum(lb[1]), ok: true } : null;
  importPreview(rows.sort((a, b) => a.date.localeCompare(b.date)), nome, isOFX ? 'OFX' : 'CSV', { saldo, cartao, inverter: !isOFX && cartao, banco: banco + ' ' + nome });
}
/* ---------- PDF: tabelas de extrato (Itaú, Bradesco, Caixa, Santander, Inter, BB…) e Nubank ---------- */
const JS_BASE = document.currentScript?.src || location.href;
let pdfLib = null;
async function pdfjs() {
  if (!pdfLib) { pdfLib = await import('./vendor/pdf.min.mjs'); pdfLib.GlobalWorkerOptions.workerSrc = new URL('vendor/pdf.worker.min.mjs', JS_BASE).href; }
  return pdfLib;
}
const RE_DINHEIRO = /^[-+]?\s*(?:R\$\s*)?[-+]?\d{1,3}(?:\.\d{3})*,\d{2}\s*[-+DC]?$/i;
async function pdfLinhas(buf, senha) { // devolve, por página, linhas com segmentos posicionados {x, r, s}
  const lib = await pdfjs();
  const doc = await lib.getDocument({ data: new Uint8Array(buf.slice(0)), password: senha, isEvalSupported: false, disableFontFace: true, useSystemFonts: false, stopAtErrors: false }).promise;
  const pags = [];
  for (let n = 1; n <= Math.min(doc.numPages, 60); n++) {
    const its = (await (await doc.getPage(n)).getTextContent()).items.filter(it => it.str && it.str.trim()).map(it => ({ x: it.transform[4], y: it.transform[5], r: it.transform[4] + (it.width || 0), s: it.str, h: Math.abs(it.transform[3]) || 8 }));
    its.sort((a, b) => b.y - a.y || a.x - b.x);
    const linhas = [];
    for (const it of its) { const l = linhas.find(L => Math.abs(L.y - it.y) <= Math.max(2.5, it.h * .35)); if (l) l.its.push(it); else linhas.push({ y: it.y, its: [it] }); }
    for (const l of linhas) {
      l.its.sort((a, b) => a.x - b.x); l.segs = [];
      for (const it of l.its) { const u = l.segs.at(-1), gap = u ? it.x - u.r : 99; if (u && gap < 6) { u.s += (gap >= 1.5 && !u.s.endsWith(' ') ? ' ' : '') + it.s; u.r = Math.max(u.r, it.r); } else l.segs.push({ x: it.x, r: it.r, s: it.s }); }
      l.segs = l.segs.map(g => ({ ...g, s: g.s.replace(/\s+/g, ' ').trim() })).filter(g => g.s);
      l.txt = l.segs.map(g => g.s).join(' ');
    }
    pags.push(linhas.filter(l => l.segs.length).sort((a, b) => b.y - a.y));
  }
  await doc.destroy();
  return pags;
}
function pdfTabela(pags) { // extratos em tabela com cabeçalho "Data | Lançamento/Histórico/Descrição | Valor (ou Crédito/Débito) | Saldo"
  const rows = [], saldos = []; let achou = false;
  const tipoCol = h => /^data\b|^dt\b/.test(h) ? 'data' : /saldo/.test(h) ? 'saldo' : /^(valor|quantia|montante)/.test(h) ? 'valor' : /(credito|entrada)/.test(h) ? 'cred' : /(debito|saida)/.test(h) ? 'deb' : /(lancamento|historico|movimenta|transac)/.test(h) ? 'tipo' : /(descri|detalhe|complemento|favorecido|estabelec)/.test(h) ? 'desc' : /(documento|doc\b|n[º°o]\.? ?doc|ag[eê]ncia|origem)/.test(h) ? 'doc' : '';
  for (const linhas of pags) {
    let cols = null, cur = null, yAnt = 0, ultData = '';
    for (const l of linhas) {
      const nomes = l.segs.map(g => tipoCol(semAcento(g.s)));
      if (nomes.includes('data') && nomes.some(n => ['valor', 'cred', 'deb'].includes(n)) && l.segs.length <= 8) { cols = l.segs.map((g, i) => ({ ...g, t: nomes[i] || 'desc' })); achou = true; cur = null; continue; }
      if (!cols) continue;
      const cel = {};
      for (const g of l.segs) {
        let c;
        if (RE_DINHEIRO.test(g.s)) { const num = cols.filter(k => ['valor', 'cred', 'deb', 'saldo'].includes(k.t)); c = num.sort((a, b) => Math.abs(a.r - g.r) - Math.abs(b.r - g.r))[0]; }
        if (!c) c = [...cols].reverse().find(k => k.x - 12 <= g.x) || cols[0];
        (cel[c.t] ||= []).push(g.s);
      }
      const dt = cel.data && parseDateBR(cel.data.join(' ')), val = cel.valor ? parseNum(cel.valor.join('')) : NaN;
      const cr = cel.cred ? Math.abs(parseNum(cel.cred.join(''))) : NaN, db = cel.deb ? Math.abs(parseNum(cel.deb.join(''))) : NaN;
      const amount = Number.isFinite(val) ? val : Number.isFinite(cr) && cr ? cr : Number.isFinite(db) && db ? -db : NaN;
      const texto = k => (cel[k] || []).filter(x => !RE_DINHEIRO.test(x)).join(' ');
      if (dt) ultData = dt;
      const sv = cel.saldo ? parseNum(cel.saldo.join('')) : NaN; if (Number.isFinite(sv) && (dt || (ultData && Number.isFinite(amount)))) saldos.push({ date: dt || ultData, v: sv });
      if (Number.isFinite(amount) && amount && (dt || ultData)) { cur = { date: dt || ultData, amount, tipo: texto('tipo'), desc: texto('desc'), fitid: '' }; if (!cur.tipo && !cur.desc) cur.desc = texto('doc'); rows.push(cur); yAnt = l.y; continue; }
      if (dt || /^(saldo|total|posi[cç][aã]o|resumo)/i.test(semAcento(l.txt))) { cur = null; continue; }
      if (cur && yAnt - l.y < 22 && !Object.keys(cel).some(k => ['valor', 'cred', 'deb', 'saldo', 'data'].includes(k))) { // continuação da célula (nome quebrado em 2 linhas)
        if (cel.tipo) cur.tipo = (cur.tipo + ' ' + texto('tipo')).trim();
        if (cel.desc) cur.desc = (cur.desc + ' ' + texto('desc')).trim();
        yAnt = l.y;
      } else cur = null;
    }
  }
  if (achou) rows.saldos = saldos;
  return achou ? rows : null;
}
function pdfLivre(pags) { // sem cabeçalho: linhas "data … valor" e o formato do Nubank (dia em título, entradas/saídas)
  const rows = [], MES = { jan: 1, fev: 2, mar: 3, abr: 4, mai: 5, jun: 6, jul: 7, ago: 8, set: 9, out: 10, nov: 11, dez: 12 };
  let dia = '', sinal = 0;
  for (const l of pags.flat()) {
    const n = semAcento(l.txt), md = /^(\d{1,2}) (jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)[a-z]* (\d{4})/.exec(n);
    if (md) { dia = `${md[3]}-${pad(MES[md[2]])}-${pad(md[1])}`; }
    if (/total de entradas/.test(n)) { sinal = 1; continue; }
    if (/total de saidas/.test(n)) { sinal = -1; continue; }
    if (/^(saldo|rendimento liquido|total)/.test(n)) continue;
    const din = l.segs.filter(g => RE_DINHEIRO.test(g.s)); if (!din.length) continue;
    const ld = /^(\d{2}\/\d{2}(?:\/\d{2,4})?)/.exec(l.txt), date = ld ? parseDateBR(ld[1].length === 5 ? `${ld[1]}/${dia.slice(0, 4) || today().slice(0, 4)}` : ld[1]) : dia;
    if (!date) continue;
    let v = parseNum(din[0].s); if (!Number.isFinite(v) || !v) continue;
    if (!/[-+]|\s[DC]$/i.test(din[0].s) && sinal) v = Math.abs(v) * sinal;
    const desc = l.segs.filter(g => !RE_DINHEIRO.test(g.s)).map(g => g.s).join(' ').replace(/^\d{2}\/\d{2}(?:\/\d{2,4})?\s*/, '').replace(/^\d{1,2} (jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)[a-z]* \d{4}\s*/i, '');
    if (desc) rows.push({ date, amount: v, tipo: '', desc, fitid: '' });
  }
  return rows;
}
async function importarPDF(buf, nome, senha) {
  const lendo = toast('Lendo o PDF…');
  let pags;
  try { pags = await pdfLinhas(buf, senha); lendo(); }
  catch (e) {
    lendo();
    if (e?.name === 'PasswordException') return openForm({ title: 'PDF protegido por senha', intro: `<div class="preview">${esc(nome)}: o banco protegeu o arquivo. Muitos usam parte do CPF como senha. A senha é usada só aqui para abrir o arquivo e não é guardada.</div>`, fields: [{ name: 'pw', type: 'password', label: 'Senha do PDF', required: true }], submit: 'Abrir', onSubmit(v) { setTimeout(() => importarPDF(buf, nome, v.pw), 0); return { msg: 'Abrindo…' }; } });
    console.warn('PDF:', e); return toast('Não consegui ler este PDF. Tente o OFX do banco.', 'err');
  }
  const todo = semAcento(pags.flat().map(l => l.txt).join('\n'));
  let rows = pdfTabela(pags); if (!rows || !rows.length) rows = pdfLivre(pags);
  const saldos = rows.saldos;
  rows = rows.filter(r => r.date && Number.isFinite(r.amount) && r.amount && !/^saldo\b/i.test(semAcento(r.tipo || r.desc)));
  if (!rows.length) return toast(/\w/.test(todo) ? 'Não achei lançamentos neste PDF. Tente o OFX ou CSV do banco.' : 'Este PDF é uma imagem (sem texto). Baixe o extrato em PDF pelo app ou use o OFX.', 'err');
  const cartao = /(resumo da fatura|total da fatura|fatura do cartao|lancamentos do cartao|pagamento minimo)/.test(todo) && !/extrato (de )?conta/.test(todo);
  if (rows.length > 500) rows = rows.sort((a, b) => b.date.localeCompare(a.date)).slice(0, 500);
  const l0 = (pags[0] || []).slice(0, 4).map(l => l.txt).find(t => /^[A-ZÀ-Ú][A-ZÀ-Ú' ]{5,60}$/.test(t) && t.trim().split(/\s+/).length >= 2 && !/EXTRATO|BANCO|FATURA|CONTA/.test(t));
  importPreview(rows.sort((a, b) => a.date.localeCompare(b.date) || 0), nome, 'PDF', { titular: l0 || '', saldo: cartao ? null : saldoDoExtrato(rows, saldos, pags), cartao, inverter: cartao && rows.filter(r => r.amount > 0).length > rows.length / 2, banco: todo.slice(0, 1500) + ' ' + nome });
}
/* ---------- Entende cada linha do extrato: Pix com cartão, cofrinho, fatura, devolução, parcelas ---------- */
const tituloNome = v => { v = String(v || '').replace(/\s+/g, ' ').trim(); if (!v || v !== v.toUpperCase() || !/[A-ZÀ-Ú]/.test(v)) return v; return v.toLowerCase().replace(/(^|[\s/(.-])(\p{L})/gu, (a, b, c) => b + c.toUpperCase()).replace(/\b(De|Da|Do|Das|Dos|E|Em)\b/g, w => w.toLowerCase()).replace(/^./, c => c.toUpperCase()); };
const BANCOS = [['nubank', /nubank|nu pagamentos|\bnu\b/], ['itau', /itau|itaú|click/], ['inter', /banco inter|\binter\b/], ['bradesco', /bradesco/], ['santander', /santander/], ['caixa', /caixa|cef\b/], ['brasil', /banco do brasil|\bbb\b|ourocard/], ['c6', /\bc6\b/], ['picpay', /picpay/], ['mercadopago', /mercado ?pago/], ['neon', /neon/], ['next', /\bnext\b/], ['will', /will ?bank/], ['pan', /banco pan|\bpan\b/]];
function porBanco(lista, pista) { // conta ou cartão cujo nome combina com o banco do arquivo
  const t = semAcento(pista || ''); if (!t.trim()) return null;
  for (const [k, re] of BANCOS) if (re.test(t)) { const x = lista.find(o => re.test(semAcento(o.name)) || semAcento(o.name).includes(k)); if (x) return x; }
  return lista.find(o => semAcento(o.name).split(/\s+/).some(w => w.length >= 4 && t.includes(w))) || null;
}
function faturaDaData(c, date, valor) { // qual fatura um pagamento feito nesta data quitou
  const cand = [-2, -1, 0, 1, 2].map(k => { const key = addM(mkey(date), k); return { key, iv: invoice(c, key) }; });
  const igual = valor && cand.find(x => x.iv.remaining && Math.abs(x.iv.remaining - valor) <= 1 && diasEntre(x.iv.due, date) <= 40);
  if (igual) return igual.key;
  const fechadas = cand.filter(x => x.iv.close <= date); // paga-se a fatura que fechou por último
  return fechadas.length ? fechadas[fechadas.length - 1].key : cand[2].key;
}
function acertarFaturas() { // pagamento importado maior que as compras no app: completa com "compras não detalhadas" (some quando as compras chegam)
  const pares = new Map();
  for (const t of S.tx) if (t.type === 'invoice' && t.imported && card(t.cardId)) pares.set(t.cardId + '|' + t.invoiceKey, [t.cardId, t.invoiceKey]);
  for (const p of S.purchases) if (p.ajuste) pares.set(p.cardId + '|' + p.firstKey, [p.cardId, p.firstKey]);
  for (const [cid, key] of pares.values()) {
    const c = card(cid); if (!c) continue;
    const aj = S.purchases.find(p => p.ajuste && p.cardId === cid && p.firstKey === key), iv = invoice(c, key);
    const falta = iv.paid - (iv.total - (aj ? aj.total : 0));
    if (falta > 0) { if (aj) aj.total = falta; else S.purchases.push({ id: uid(), created: key + '-01', cardId: cid, desc: 'Compras da fatura não detalhadas', total: falta, n: 1, date: addDays(iv.close, -1), category: 'outros', firstKey: key, imported: true, ajuste: true }); }
    else if (aj) S.purchases.splice(S.purchases.indexOf(aj), 1);
  }
}
function saldoDoExtrato(rows, saldos, pags) { // saldo final do PDF, conferido com a soma dos lançamentos
  saldos = saldos || [];
  const dMax = rows.reduce((m, r) => r.date > m ? r.date : m, ''); let fim = null;
  for (const l of (pags || []).flat()) { // resumo: "(=) saldo total disponível R$ -286,50", "saldo final", "saldo atual"
    const t = semAcento(l.txt), g = l.segs[l.segs.length - 1];
    if (!g || l.segs.length > 3 || !/\bsaldo\b/.test(t) || /\d{2}\/\d{2}/.test(t) || /anterior|bloque|limite|aplica|previst|futur|cheque/.test(t) || !RE_DINHEIRO.test(g.s)) continue;
    const pri = /total disponivel/.test(t) ? 0 : /saldo (final|atual)/.test(t) ? 1 : /saldo disponivel/.test(t) ? 2 : 3;
    if (!fim || pri < fim.pri) fim = { pri, v: parseNum(g.s) };
  }
  if (fim && dMax) { // confere com o último "saldo do dia" (alguns bancos tiram o sinal dele)
    const dl = saldos.map(x => x.date).filter(d => d <= dMax).sort().pop(), s = rows.filter(r => r.date > dl).reduce((a, r) => a + r.amount, 0);
    return { date: dMax, v: fim.v, ok: !!dl && saldos.some(x => x.date === dl && Math.abs(Math.abs(fim.v - s) - Math.abs(x.v)) <= 1) };
  }
  if (!saldos.length) return null;
  const ds = saldos.map(x => x.date).sort(), d0 = ds[0], d1 = ds[ds.length - 1];
  const ini = saldos.filter(x => x.date === d0), ult = saldos.filter(x => x.date === d1);
  const soma = rows.filter(r => r.date > d0 && r.date <= d1).reduce((s, r) => s + r.amount, 0);
  for (const f of [ult[ult.length - 1], ult[0]]) for (const i of [ini[0], ini[ini.length - 1]]) if (d1 > d0 && Math.abs(i.v + soma - f.v) <= 1) return { date: d1, v: f.v, ok: true };
  return { date: d1, v: ult[ult.length - 1].v, ok: false };
}
function classificar(rows, cartaoStmt, titular) {
  const eu = semAcento(titular || '').trim(), N = r => semAcento(`${r.tipo || ''} ${r.desc || ''}`), usado = new Set();
  const parcela = d => { const x = /parcela\s*(\d{1,2})\s*(?:\/|de)\s*(\d{1,2})/i.exec(d) || /\s(\d{1,2})\/(\d{1,2})\s*$/.exec(d); return x && +x[2] > 1 && +x[1] >= 1 && +x[1] <= +x[2] ? [+x[1], +x[2]] : null; };
  rows.forEach((r, i) => {
    const n = N(r), tipo = semAcento(r.tipo || ''), quem = tituloNome(r.desc || r.tipo || 'Lançamento');
    r.pc = parcela(`${r.tipo || ''} ${r.desc || ''}`.trim());
    r.acao = 'g'; r.info = ''; r.pista = '';
    r.nome = /pix (enviado|transferido)|transferencia enviada|pix - enviado/.test(n) && !/com cartao/.test(tipo) ? `Pix para ${quem}`
      : /pix recebido|transferencia recebida|pix - recebido/.test(n) ? `Pix de ${quem}`
      : /pix no credito/.test(n) ? `Pix no crédito: ${tituloNome(String(r.desc).replace(/^pix no cr[eé]dito\s*-\s*/i, '').replace(/\s*-\s*\d{1,2}\/\d{1,2}\s*$/, ''))}`
      : /salario|folha|proventos/.test(tipo) ? `Salário · ${quem}`
      : quem;
    if (cartaoStmt) {
      if (r.amount > 0 && /(pagamento recebido|pagamento de fatura|pgto|pagamento efetuado|credito de pagamento)/.test(n)) { r.acao = 'x'; r.info = 'pagamento da fatura'; }
      else if (r.pc && r.pc[0] > 1) r.info = `parcela ${r.pc[0]}/${r.pc[1]} · cria a compra em ${r.pc[1]}x`;
      return;
    }
    if (r.amount < 0 && /(com cartao|pix no credito|pix credito|pix parcelado)/.test(n)) { // Pix pago com o cartão: o banco credita e debita na conta
      const j = rows.findIndex((o, k) => !usado.has(k) && k !== i && o.amount === -r.amount && o.date === r.date && /(credito liberado|credito para pix|liberado para pix|limite liberado)/.test(N(o)));
      if (j > -1) { usado.add(j); const o = rows[j]; o.par = i; r.par = j; r.acao = 'cartao'; r.pista = `${o.tipo || ''} ${o.desc || ''}`; r.info = 'Pix no cartão de crédito'; r.nome = `Pix no cartão: ${quem}`; }
    }
    if (eu && eu.split(' ').length >= 2 && semAcento(r.desc || '').trim().startsWith(eu.split(' ').slice(0, 2).join(' ')) && /pix|transfer|ted|doc/.test(n)) { r.acao = 'proprio'; r.info = r.amount < 0 ? 'para outra conta sua' : 'de outra conta sua'; }
    if (r.acao === 'g' && /(aplicacao|aplic\b|cofrinho|caixinha|poupanca|investimento|\bcdb\b|\brdb\b|tesouro|resgate|guardad)/.test(n) && !/salario/.test(n)) { r.acao = 'transf'; r.info = r.amount < 0 ? 'guardado no cofrinho' : 'resgate do cofrinho'; r.nome = r.amount < 0 ? `Guardar: ${quem}` : `Resgate: ${quem}`; }
    if (r.acao === 'g' && r.amount < 0 && /(pagamento de fatura|fatura paga|pagto fatura|pag fatura|pagamento cartao|pagamento do cartao)/.test(n)) { r.acao = 'fatura'; r.pista = n; r.info = 'pagamento de fatura'; }
    if (r.acao === 'g' && r.amount < 0) for (const c of S.cards) { const key = faturaDaData(c, r.date, -r.amount), iv = invoice(c, key); if (iv.remaining && Math.abs(iv.remaining - -r.amount) <= 1 && diasEntre(iv.due, r.date) <= 25) { r.acao = 'fatura'; r.pista = c.name; r.info = `pagamento da fatura ${c.name}?`; break; } }
    if (r.acao === 'g' && r.amount < 0 && /nu pagamentos/.test(n) && S.cards.some(c => /nu/i.test(c.name))) { r.acao = 'fatura'; r.pista = 'nubank'; r.info = 'pagamento da fatura Nubank?'; }
  });
  rows.forEach((r, i) => { // Pix devolvido: a ida e a volta se anulam
    if (r.acao !== 'g' || r.amount <= 0 || !/(devolvid|devolucao|estorno)/.test(N(r))) return;
    const w = semAcento(r.desc || '').split(/\s+/)[0] || '#';
    const j = rows.findIndex((o, k) => k !== i && o.acao === 'g' && o.amount === -r.amount && diasEntre(o.date, r.date) <= 3 && semAcento(o.desc || '').includes(w));
    if (j > -1) { r.acao = rows[j].acao = 'x'; r.info = rows[j].info = 'devolvido · se anulam'; }
  });
  rows.forEach(r => { if (r.par != null && rows[r.par].acao === 'g' && rows[r.par].amount > 0) { rows[r.par].acao = 'x'; rows[r.par].info = 'crédito do Pix no cartão'; } });
  return rows;
}
function importPreview(rows, fname, fmt, opt = {}) {
  const norm = s => s.toLowerCase().replace(/\s+/g, ' ').trim();
  const cartaoBanco = opt.cartao && (porBanco(S.cards, opt.banco) || S.cards[0]), contaBanco = porBanco(S.accounts, opt.banco);
  const dest0 = cartaoBanco ? 'c:' + cartaoBanco.id : 'a:' + (contaBanco?.id || contaPadrao() || S.accounts[0].id);
  const m = openModal(`<form class="form" novalidate><div class="mhead"><h2>Importar extrato</h2><button type="button" class="icon-btn" data-action="closeModal" aria-label="Fechar">${icon('x', 18)}</button></div>
    <div class="preview">${esc(fname)} · ${fmt} · <b>${rows.length}</b> lançamento(s). O que já está no app (inclusive o que você capturou dos avisos) fica <b>desmarcado</b>. Confira e toque em Importar.</div>
    <div class="field half"><label for="impAcc">Extrato de</label><select id="impAcc">${destOpts('expense', true, dest0)}</select></div>
    <div class="field half"><label class="lbl-vazio">&nbsp;</label><label class="check"><input type="checkbox" id="impInv"${opt.inverter ? ' checked' : ''}><span>Inverter sinais (fatura de cartão)</span></label></div>
    <div class="imp-dica" id="impDica" hidden></div>
    ${opt.saldo ? `<label class="check imp-saldo" id="impSaldoBox"><input type="checkbox" id="impSaldo"${opt.saldo.ok ? ' checked' : ''}><span>Deixar o saldo da conta igual ao do banco: <b>${money(opt.saldo.v)}</b> em ${fdateFull(opt.saldo.date)}${opt.saldo.ok ? ' <span class="pill">confere com o extrato ✓</span>' : ''}<small class="muted">Os lançamentos antigos do extrato não bagunçam o saldo que você já tinha.</small></span></label>` : ''}
    <div class="imp-bar"><label class="check"><input type="checkbox" id="impAll" checked><span>Marcar todos</span></label><span class="grow"></span><span id="impSum" class="muted"></span></div>
    <div class="imp-wrap" id="impList"></div>
    <div class="mfoot"><span class="grow"></span><button type="button" class="btn ghost" data-action="closeModal">Cancelar</button><button class="btn primary" type="submit" id="impOk">Importar</button></div></form>`, { wide: true });
  const form = $('form', m), list = $('#impList', m), sel = new Map();
  let base = [];
  const preparar = () => { const inv = $('#impInv', m).checked, cartao = $('#impAcc', m).value[0] === 'c'; base = classificar(rows.map(r => ({ ...r, amount: inv ? -r.amount : r.amount })), cartao, opt.titular || (String(S.settings.name || '').trim().includes(' ') ? S.settings.name : '')); };
  const cartaoPor = pista => porBanco(S.cards, pista) || (S.cards.length === 1 ? S.cards[0] : null);
  const contaGuardar = destId => S.accounts.find(a => a.id !== destId && SAVING_TYPES.includes(a.type) && /cofr|caixinh|guard|poup|reserva/i.test(a.name)) || S.accounts.find(a => a.id !== destId && SAVING_TYPES.includes(a.type));
  const comoPadrao = (r, destId) => {
    if (r.acao === 'cartao') { const c = cartaoPor(r.pista); return c ? ['c:' + c.id, true] : ['g', true]; }
    if (r.acao === 'fatura') { const c = cartaoPor(r.pista); return c ? ['f:' + c.id, true] : ['g', false]; }
    if (r.acao === 'transf') { const a = contaGuardar(destId); return a ? ['t:' + a.id, true] : ['g', false]; }
    if (r.acao === 'proprio') { const outras = S.accounts.filter(a => a.id !== destId && !SAVING_TYPES.includes(a.type)); return outras.length === 1 ? ['t:' + outras[0].id, true] : ['g', true]; }
    return ['g', r.acao !== 'x'];
  };
  const motivo = (r, como, dest) => { // por que já parece estar no app (vazio = novo)
    const id = dest.slice(2), abs = Math.abs(r.amount);
    if (dest[0] === 'c' || como[0] === 'c') {
      const cid = dest[0] === 'c' ? id : como.slice(2), pc = r.pc;
      if (pc) return S.purchases.some(p => p.cardId === cid && p.n === pc[1] && Math.abs(Math.abs(p.total) - abs * pc[1]) <= pc[1] && diasEntre(p.date, r.date) <= 31 * pc[1] + 5) ? 'já no app' : '';
      return S.purchases.some(p => p.cardId === cid && Math.abs(p.total) === abs && diasEntre(p.date, r.date) <= 2) ? 'já lançado' : '';
    }
    if (como[0] === 'f') return S.tx.some(t => t.type === 'invoice' && t.cardId === como.slice(2) && t.amount === abs && diasEntre(t.date, r.date) <= 3) ? 'já lançado' : '';
    if (como[0] === 't') return S.tx.some(t => t.type === 'transfer' && t.amount === abs && diasEntre(t.date, r.date) <= 1 && [t.accountId, t.toAccountId].includes(id)) ? 'já lançado' : '';
    if (S.tx.some(t => t.accountId === id && ((r.fitid && t.fitid === r.fitid) || (t.date === r.date && t.amount === abs && norm(t.desc) === norm(r.nome))))) return 'duplicado';
    return S.tx.some(t => t.accountId === id && (t.capId || t.imported) && t.type === (r.amount > 0 ? 'income' : 'expense') && t.amount === abs && diasEntre(t.date, r.date) <= 2) ? 'já no app' : '';
  };
  const comoOpts = (r, como, destId) => {
    const o = [['g', r.amount > 0 ? 'Receita na conta' : 'Despesa na conta']];
    if (r.amount < 0) { for (const c of S.cards) o.push(['c:' + c.id, `💳 Compra no ${c.name}`]); for (const c of S.cards) o.push(['f:' + c.id, `✅ Pagou a fatura ${c.name}`]); }
    for (const a of S.accounts) if (a.id !== destId) o.push(['t:' + a.id, `⇄ ${r.amount < 0 ? 'Foi para' : 'Veio de'} ${a.name}`]);
    return o.map(([v, l]) => `<option value="${v}"${v === como ? ' selected' : ''}>${esc(l)}</option>`).join('');
  };
  const draw = () => {
    const dest = $('#impAcc', m).value, destId = dest.slice(2), noCartao = dest[0] === 'c';
    list.innerHTML = base.map((r, i) => {
      const inc = r.amount > 0;
      if (!sel.has(i)) { const [como, on] = noCartao ? ['g', r.acao !== 'x'] : comoPadrao(r, destId); sel.set(i, { como, on, cat: null }); }
      const st = sel.get(i), dup = motivo(r, st.como, dest);
      if (dup && st.auto !== false && st.on && st.dupChecked !== dup) { st.on = false; st.dupChecked = dup; }
      const kind = st.como === 'g' && inc && !noCartao ? 'income' : 'expense', semCat = st.como[0] === 'f' || st.como[0] === 't';
      if (!st.cat || (byId(S.categories, st.cat)?.kind === 'income') !== (kind === 'income')) { const ki = kind === 'income', g = guessCat(r.nome, ki); st.cat = ['outros', 'outras_receitas'].includes(g) ? guessCat(`${r.tipo || ''} ${r.desc || ''}`.trim() || r.nome, ki) : g; }
      const pcTag = noCartao && r.pc && r.pc[0] === 1 ? ` <span class="pill">${r.pc[1]}x</span>` : '';
      return `<div class="imp-row${dup || !st.on ? ' dup' : ''}"><input type="checkbox" data-i="${i}" ${st.on ? 'checked' : ''} aria-label="Importar"><div class="grow imp-info"><div class="t">${esc(r.nome)}${pcTag}${r.info ? ` <span class="pill">${esc(r.info)}</span>` : ''}${dup ? ` <span class="pill warn">${dup}</span>` : ''}</div><div class="s">${fdateFull(r.date)}${r.tipo ? ' · ' + esc(tituloNome(r.tipo)) : ''}</div></div><div class="amt ${inc ? 'pos' : ''}">${signed(Math.abs(r.amount), inc ? '+' : '-')}</div>${noCartao ? '' : `<select data-como="${i}" aria-label="Lançar como">${comoOpts(r, st.como, destId)}</select>`}<select data-c="${i}" aria-label="Categoria"${semCat ? ' hidden' : ''}>${catOpts(kind).map(o => `<option value="${o.v}"${o.v === st.cat ? ' selected' : ''}>${esc(o.l)}</option>`).join('')}</select></div>`;
    }).join('');
    const sb = $('#impSaldoBox', m); if (sb) sb.hidden = noCartao;
    const pixSem = !noCartao && !S.cards.length && base.some(r => r.acao === 'cartao'), cofSem = !noCartao && base.some(r => r.acao === 'transf') && !contaGuardar(destId);
    const dica = $('#impDica', m); dica.hidden = !(pixSem || cofSem);
    dica.innerHTML = [pixSem && '💳 Tem <b>Pix pago com cartão de crédito</b>. Cadastre o cartão para lançar esses Pix nele: assim o saldo da conta bate e o gasto vai para a fatura.', cofSem && '🐷 Tem dinheiro indo e voltando do <b>cofrinho</b>. Crie uma conta do tipo guardado (poupança/cofrinho) para registrar essas transferências.'].filter(Boolean).join('<br>');
    sum();
  };
  const sum = () => { const on = [...sel.values()].filter(x => x.on).length; $('#impSum', m).textContent = `${on} de ${base.length} selecionado(s)`; $('#impOk', m).textContent = on ? `Importar ${on}` : $('#impSaldo', m)?.checked && !$('#impSaldoBox', m).hidden ? 'Acertar saldo' : 'Importar'; };
  const refazer = () => { sel.clear(); preparar(); draw(); };
  $('#impAcc', m).addEventListener('change', refazer);
  $('#impSaldo', m)?.addEventListener('change', () => sum());
  $('#impInv', m).addEventListener('change', refazer);
  $('#impAll', m).addEventListener('change', e => { for (const v of sel.values()) { v.on = e.target.checked; v.auto = false; } draw(); });
  list.addEventListener('change', e => {
    const d = e.target.dataset, k = d.i ?? d.c ?? d.como; if (k == null) return; const st = sel.get(+k); if (!st) return;
    if (d.i != null) { st.on = e.target.checked; st.auto = false; sum(); e.target.closest('.imp-row').classList.toggle('dup', !st.on); }
    else if (d.c != null) st.cat = e.target.value;
    else { st.como = e.target.value; st.auto = true; st.on = true; st.dupChecked = null; draw(); }
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const dest = $('#impAcc', m).value, id = dest.slice(2), c0 = dest[0] === 'c' ? card(id) : null; let n = 0;
    if (dest[0] === 'c' ? !c0 : !acc(id)) return toast('Escolha a conta ou o cartão do extrato.', 'err');
    const acertar = !c0 && opt.saldo && $('#impSaldo', m)?.checked;
    if (!acertar && ![...sel.values()].some(x => x.on)) return toast('Nenhum lançamento selecionado.', 'err');
    const antes = JSON.stringify({ tx: S.tx, purchases: S.purchases, accounts: S.accounts }); // para desfazer
    base.forEach((r, i) => {
      const st = sel.get(i); if (!st?.on) return;
      const abs = Math.abs(r.amount), desc = String(r.nome).slice(0, 80), cat = byId(S.categories, st.cat) ? st.cat : 'outros';
      const comoC = c0 ? 'c:' + c0.id : st.como;
      if (comoC[0] === 'c') {
        const c = card(comoC.slice(2)); if (!c) return;
        const np = c0 && r.amount < 0 && r.pc ? r.pc[1] : 1, volta = np > 1 ? r.pc[0] - 1 : 0; // parcela 3/7: a compra começou 2 faturas atrás
        const dt = volta ? (() => { const d = new Date(r.date + 'T12:00:00'), dia = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() - volta); d.setDate(Math.min(dia, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); return d.toISOString().slice(0, 10); })() : r.date;
        S.purchases.push({ id: uid(), created: today(), cardId: c.id, desc: np > 1 ? desc.replace(/\s*[-–]?\s*parcela\s*\d+\s*(?:\/|de)\s*\d+/i, '').replace(/\s*-\s*\d{1,2}\/\d{1,2}\s*$/, '').trim() || desc : desc, total: r.amount < 0 ? abs * np : -abs, n: np, date: dt, category: cat, firstKey: addM(invoiceKeyFor(c, r.date), -volta), imported: true });
      } else if (comoC[0] === 'f') {
        const c = card(comoC.slice(2)); if (!c) return; const key = faturaDaData(c, r.date, abs);
        S.tx.push({ id: uid(), type: 'invoice', cardId: c.id, invoiceKey: key, desc: `Fatura ${c.name} (${mshort(key)})`, amount: abs, date: r.date, payDate: r.date, accountId: id, paid: true, imported: true });
      } else if (comoC[0] === 't') {
        const o = comoC.slice(2); if (!acc(o)) return;
        S.tx.push({ id: uid(), type: 'transfer', desc, amount: abs, date: r.date, payDate: r.date, accountId: r.amount < 0 ? id : o, toAccountId: r.amount < 0 ? o : id, paid: true, imported: true });
      } else S.tx.push({ id: uid(), type: r.amount > 0 ? 'income' : 'expense', desc, amount: abs, date: r.date, payDate: r.date, accountId: id, category: cat, paid: true, ...(r.fitid ? { fitid: String(r.fitid).slice(0, 64) } : {}), imported: true });
      n++;
    });
    acertarFaturas();
    let ajuste = 0;
    if (acertar) { const a = acc(id); ajuste = opt.saldo.v - accBalance(a, addDays(opt.saldo.date, 1)); a.initial = (a.initial || 0) + ajuste; }
    logAct('import', `Extrato importado (${fmt}): ${n} lançamento(s) em ${c0 ? c0.name : acc(id)?.name || ''}${ajuste ? ` · saldo acertado com o do banco (${money(opt.saldo.v)})` : ''}`);
    save(); closeModal(); render();
    toast(n ? `${n} lançamento(s) importado(s)${acertar ? ' · saldo igual ao do banco' : ''} ✓` : 'Saldo acertado com o do banco ✓', 'ok', { label: 'Desfazer', fn: () => { Object.assign(S, JSON.parse(antes)); save(); render(); toast('Importação desfeita'); } });
  });
  preparar(); draw();
}

/* ===================== Capturar gastos: avisos do banco, Pix, SMS e comprovantes ===================== */
/* Tudo é lido aqui no aparelho: o texto colado ou compartilhado nunca sai dele. */
const semAcento = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const MES3 = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const RE_VAL = /(?:R\$|\bRS\b|\bBRL\b|\$)\s*(-?\s*\d{1,3}(?:\.\d{3})*,\d{2}|-?\s*\d+,\d{2})/gi;
const VIA_NOME = { pix: 'Pix', cartao: 'Cartão', debito: 'Débito', boleto: 'Boleto', transf: 'Transferência', outro: '' };
function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); }
function capVia(n) { // n: texto sem acento
  if (/\bpix\b/.test(n)) return 'pix';
  if (/\bdebito\b/.test(n) && !/debito automatico/.test(n)) return 'debito';
  if (/\bboleto\b/.test(n)) return 'boleto';
  if (/(cartao|credito|final \d{4}|\bcompra\b|parcel|\d{1,2} ?x\b)/.test(n)) return 'cartao';
  if (/\b(ted|doc)\b|transferencia/.test(n)) return 'transf';
  return 'outro';
}
function capValor(t) { // ignora saldo, limite e tarifa que vêm no mesmo aviso
  const lab = /valor(?:\s+(?:total|pago|da transa\S*|da transfer\S*|do pix|enviado|recebido|da compra))?\s*:?\s*(?:R\$|RS|BRL)?\s*(\d{1,3}(?:\.\d{3})*,\d{2}|\d+,\d{2})/i.exec(t);
  if (lab && parseNum(lab[1])) return Math.abs(parseNum(lab[1]));
  for (const m of t.matchAll(RE_VAL)) { const antes = semAcento(t.slice(Math.max(0, m.index - 32), m.index)); if (/(saldo|limite|disponivel|tarifa|taxa)/.test(antes)) continue; const v = Math.abs(parseNum(m[1])); if (v) return v; }
  return NaN;
}
function capData(t) {
  const hoje = today(), n = semAcento(t).replace(/parcela\s*\d+\s*(?:\/|de)\s*\d+/g, ''), ok = d => { const x = new Date(d + 'T12:00:00'); return !isNaN(x) && x.toISOString().slice(0, 10) === d ? d : ''; };
  let m, d = '';
  if ((m = /\b(\d{2})\/(\d{2})(?:\/(\d{4}|\d{2}))?\b/.exec(n))) { const semAno = !m[3], y = m[3] ? (m[3].length === 2 ? '20' + m[3] : m[3]) : hoje.slice(0, 4); d = ok(`${y}-${m[2]}-${m[1]}`); if (d && semAno && d > hoje) d = ok(`${+y - 1}${d.slice(4)}`); }
  if (!d && (m = /\b(\d{1,2})\s*(?:de\s+)?(jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)[a-z]*\.?(?:\s*(?:de\s+)?(\d{4}))?/.exec(n))) { const y = m[3] || hoje.slice(0, 4); d = ok(`${y}-${pad(MES3.indexOf(m[2]) + 1)}-${pad(m[1])}`); if (d && !m[3] && d > hoje) d = ok(`${+y - 1}${d.slice(4)}`); }
  if (!d && (m = /\b(\d{4})-(\d{2})-(\d{2})\b/.exec(n))) d = ok(m[0]);
  if (!d && /\bontem\b/.test(n)) d = addDays(hoje, -1);
  return d || hoje;
}
function capNomeLimpo(v) {
  v = String(v || '').replace(/\s+/g, ' ').replace(/^[\s:–\-*]+|[\s.:–\-]+$/g, '').slice(0, 60);
  if (!v || /^(pix|um pix|uma? transfer\S*|pagamento|voce|sua conta|o cartao|seu cartao)$/i.test(semAcento(v))) return '';
  return v === v.toUpperCase() && /[A-Z]/.test(v) ? v.toLowerCase().replace(/(^|[\s/-])(\p{L})/gu, (a, b, c) => b + c.toUpperCase()) : v;
}
function capRotulo(t, labels) { // "Para: João" ou "Destino" + linha seguinte
  const ls = t.split('\n').map(x => x.trim()).filter(Boolean), re = new RegExp(`^(?:${labels})\\b\\s*:?\\s*(.*)$`, 'i');
  for (let i = 0; i < ls.length; i++) {
    const m = re.exec(semAcento(ls[i])); if (!m) continue;
    let v = ls[i].slice(ls[i].length - m[1].length), j = i + 1;
    while ((!v || /^nome\s*:?$/i.test(v)) && j < ls.length) v = ls[j++];
    v = v.replace(/^nome\s*:?\s*/i, '');
    if (v && !/R\$|\d{2}\/\d{2}|^[\d.\-/ *]+$/.test(v)) return v;
  }
  return '';
}
function capNome(t, tipo, via) {
  const l = t.replace(/\n+/g, ' '), fim = String.raw`(?=\s+(?:para o|para a|para sua|no (?:seu )?cart\S*|com (?:o )?cart\S*|no valor|valor|de R\$|em \d{2}\/|dia \d|as \d|às \d|\d{1,2}h|\d{2}:\d{2}|via|pel[oa]|foi|com sucesso|chave)(?![A-Za-zÀ-ú])|[,;]|\.(?:\s|$)|$)`;
  const tenta = (...res) => { for (const r of res) { const m = r.exec(l); const v = m && capNomeLimpo(m[1]); if (v) return v; } return ''; };
  if (t.split('\n').filter(x => x.trim()).length >= 3) {
    const v = capNomeLimpo(capRotulo(t, tipo === 'income' ? 'de|origem|pagador|nome do pagador|quem pagou|remetente|enviado por' : 'para|destino|destinatario|recebedor|nome do recebedor|quem recebeu|favorecido|beneficiario|estabelecimento|loja'));
    if (v) return v;
  }
  if (tipo === 'income' && !/(estorno|reembolso|devolu)/i.test(l)) return tenta(new RegExp(String.raw`\b(?:de|do|da)\s+(?!R\$|\d)([A-Za-zÀ-ú][^,;\n]{1,50}?)` + fim, 'i'));
  if (via === 'pix' || via === 'transf') return tenta(new RegExp(String.raw`\b(?:para|p\/)\s+(?!o cart|a conta|sua conta|voce)([A-Za-zÀ-ú0-9][^,;\n]{1,50}?)` + fim, 'i'));
  return tenta(/final\s*\d{4}\s*[-–]\s*(.{2,50}?)\s+(?:valor|R\$|RS)\b/i,
    /aprovad[ao]\s*[:-]\s*([^\n,;]{2,50}?)\s+(?:R\$|RS|valor)/i,
    new RegExp(String.raw`\bem\s+(?!\d{1,2}\s*x\b)(?!\d{2}\/)(?!R\$)([A-Za-zÀ-ú0-9*][^,;\n]{1,50}?)` + fim, 'i'),
    /valor de\s*(?:R?\$|RS)\s*[\d.]+,\d{2}\.?\s*(?:em\s+)?([A-Za-z][^,;\n.]{2,50})/i,
    /(?:R\$|RS)\s*[\d.]+,\d{2}\s+(?!aprovad|em\b|no\b|na\b|para\b|de\b|foi\b|com\b|às\b|as\b)([A-Za-z][^,;\n.]{2,50})/i);
}
function capBlocos(txt) { // separa vários avisos colados juntos; comprovante fica inteiro
  const t = String(txt || '').replace(/\r/g, '').replace(/\u00a0/g, ' ').slice(0, 20000), conta = x => (x.match(RE_VAL) || []).length;
  if (conta(t) <= 1 || (/(comprovante|recibo|autenticac|id da transac|end ?to ?end|e2e)/.test(semAcento(t)) && conta(t) <= 3)) return t.trim() ? [t] : [];
  const out = [];
  for (const b of t.split(/\n\s*\n/)) {
    if (conta(b) <= 1) { if (b.trim()) out.push(b); continue; }
    let ctx = [];
    for (const ln of b.split('\n')) { if (!ln.trim()) continue; if (conta(ln)) { out.push([...ctx.slice(-2), ln].join('\n')); ctx = []; } else ctx.push(ln); }
  }
  return out;
}
const CAP_IGNORA = /(negad|recusad|nao aprovad|nao autorizad|cancelad|codigo de (?:verificacao|seguranca|acesso)|nao compartilhe|\bfatura\b|agendad|programad)/;
function parseAvisos(txt) {
  const out = [], vistos = new Set();
  for (const b of capBlocos(txt)) {
    const n = semAcento(b); if (CAP_IGNORA.test(n)) continue;
    const amount = capValor(b); if (!amount || amount > 1e11) continue;
    const via = capVia(n), estorno = /(estorno|estornad|reembolso|devolu|cashback)/.test(n);
    const tipo = estorno || /(voce recebeu|recebeu um|recebeu uma|pix recebido|recebimento|transferencia recebida|credito em conta|creditad|deposito|recebido de|chegou um pix|caiu na conta)/.test(n) ? 'income' : 'expense';
    const date = capData(b), last4 = (/(?:final|terminad[oa] em)\s*:?\s*(\d{4})\b/.exec(n) || /\*{2,}\s?(\d{4})\b/.exec(n) || [])[1] || '';
    const pm = /(?:em\s+)?(\d{1,2})\s*x\b|em (\d{1,2}) parcelas/.exec(n), parc = via === 'cartao' && tipo === 'expense' && pm ? clamp(+(pm[1] || pm[2]), 1, 72) : 1;
    const nome = capNome(b, tipo, via);
    const desc = (estorno ? `Estorno${nome ? ': ' + nome : ''}`
      : tipo === 'income' ? (via === 'pix' ? `Pix de ${nome || 'alguém'}` : nome ? `Recebido de ${nome}` : 'Recebimento')
      : via === 'pix' ? (nome ? `Pix para ${nome}` : 'Pix enviado')
      : via === 'boleto' ? (nome ? `Boleto ${nome}` : 'Pagamento de boleto')
      : via === 'transf' ? (nome ? `Transferência para ${nome}` : 'Transferência enviada')
      : nome || (via === 'debito' ? 'Compra no débito' : 'Compra no cartão')).slice(0, 80);
    const id = 'cap:' + hashStr(`${tipo}|${amount}|${date}|${semAcento(desc)}`);
    if (vistos.has(id)) continue; vistos.add(id);
    out.push({ id, tipo, via, estorno, amount, date, desc, last4, n: parc });
  }
  return out;
}
const capDestOk = (d, tipo, estorno) => !!d && (d[0] === 'a' ? !!acc(d.slice(2)) : d[0] === 'c' && !!card(d.slice(2)) && (tipo === 'expense' || estorno));
function capDestino(it) {
  const mp = S.settings.capMap || {};
  const cartao = (it.via === 'cartao' && it.tipo === 'expense') || (it.estorno && it.via === 'cartao');
  if (cartao && S.cards.length) {
    if (it.last4 && capDestOk(mp[it.last4], it.tipo, it.estorno)) return mp[it.last4];
    const nome = it.last4 && S.cards.find(c => c.name.includes(it.last4)); if (nome) return 'c:' + nome.id;
    if (capDestOk(mp.cartao, it.tipo, it.estorno)) return mp.cartao;
    return 'c:' + S.cards[0].id;
  }
  for (const k of [it.last4, it.via, 'conta']) if (k && mp[k]?.[0] === 'a' && capDestOk(mp[k], it.tipo)) return mp[k];
  return 'a:' + (contaPadrao() || S.accounts[0].id);
}
const diasEntre = (a, b) => Math.abs(Math.round((new Date(a + 'T12:00:00') - new Date(b + 'T12:00:00')) / 864e5));
function capDup(it, dest) {
  if (S.tx.some(t => t.capId === it.id) || S.purchases.some(p => p.capId === it.id)) return 'já lançado';
  const id = dest.slice(2);
  if (dest[0] === 'c') return S.purchases.some(p => p.cardId === id && Math.abs(p.total) === it.amount && diasEntre(p.date, it.date) <= 1) ? 'parecido já lançado' : '';
  return S.tx.some(t => t.accountId === id && t.type === it.tipo && t.amount === it.amount && diasEntre(t.date, it.date) <= 1) ? 'parecido já lançado' : '';
}
const destOpts = (tipo, estorno, v) => `<optgroup label="Contas">${S.accounts.map(a => `<option value="a:${a.id}"${v === 'a:' + a.id ? ' selected' : ''}>${esc(a.name)}</option>`).join('')}</optgroup>${S.cards.length && (tipo === 'expense' || estorno) ? `<optgroup label="Cartões de crédito">${S.cards.map(c => `<option value="c:${c.id}"${v === 'c:' + c.id ? ' selected' : ''}>💳 ${esc(c.name)}</option>`).join('')}</optgroup>` : ''}`;
function capLancar(it, st) { // cria o lançamento de verdade: despesa/receita na conta ou compra no cartão
  const [k, id] = [st.dest[0], st.dest.slice(2)], desc = String(st.desc || it.desc).trim().slice(0, 80) || it.desc;
  if (k === 'c') { const c = card(id); if (!c) return false; S.purchases.push({ id: uid(), created: today(), cardId: c.id, desc, total: it.tipo === 'income' ? -it.amount : it.amount, n: it.tipo === 'income' ? 1 : it.n, date: it.date, category: st.cat, firstKey: invoiceKeyFor(c, it.date), capId: it.id }); return true; }
  if (!acc(id)) return false;
  S.tx.push({ id: uid(), type: it.tipo, desc, amount: it.amount, date: it.date, payDate: it.date, accountId: id, category: st.cat, paid: true, capId: it.id });
  return true;
}
function capAprender(it, dest) {
  const mp = S.settings.capMap ||= {};
  if (dest[0] === 'c') { if (it.last4) mp[it.last4] = dest; mp.cartao = dest; }
  else { if (it.last4) mp[it.last4] = dest; if (it.via !== 'outro') mp[it.via] = dest; mp.conta = dest; }
}
function openCapture(texto = '') {
  if (!S.accounts.length) return needAccount();
  const cola = !!navigator.clipboard?.readText;
  const m = openModal(`<form class="form cap" novalidate><div class="mhead"><h2>Capturar gastos</h2><button type="button" class="icon-btn" data-action="closeModal" aria-label="Fechar">${icon('x', 18)}</button></div>
    <button type="button" class="cap-arq" data-action="importStmt"><span>📄</span><b>Abrir o extrato do banco</b><small>PDF, OFX ou CSV · o app lê tudo e você só confere</small></button>
    <p class="muted cap-intro">Ou cole os avisos do banco: notificação, SMS, e-mail ou comprovante do Pix. O texto é lido só neste aparelho.</p>
    <div class="cap-in"><textarea id="capTxt" rows="4" maxlength="20000" aria-label="Avisos do banco" placeholder="Ex.: Compra de R$ 45,90 APROVADA em PADARIA PÃO BOM para o cartão com final 1234">${esc(texto)}</textarea>${cola ? `<button type="button" class="btn sm" id="capCola">📋 Colar</button>` : ''}</div>
    <div class="imp-bar"><span id="capSum" class="muted"></span></div>
    <div class="imp-wrap" id="capList" hidden></div>
    <details class="cap-ajuda"><summary>Mandar direto do app do banco</summary><p class="muted">No Android, com o Dinheirado instalado: abra o comprovante ou a notificação no app do banco, toque em <b>Compartilhar</b> e escolha <b>Dinheirado</b>. Serve para o PDF do extrato, o OFX e o texto do aviso.<br>No iPhone: copie o texto do aviso e toque em <b>Colar</b>.<br>Para o mês inteiro, use o <b>extrato em PDF ou OFX</b>: o app não duplica o que você já lançou.</p></details>
    <div class="mfoot"><button type="button" class="btn" data-action="importStmt">📄 Abrir extrato (PDF, OFX, CSV)</button><span class="grow"></span><button type="button" class="btn ghost" data-action="closeModal">Cancelar</button><button class="btn primary" type="submit" id="capOk" disabled>Lançar</button></div></form>`, { wide: true });
  const form = $('form', m), ta = $('#capTxt', m), list = $('#capList', m), sel = new Map();
  let itens = [];
  const desenhar = () => {
    itens = parseAvisos(ta.value);
    for (const it of itens) if (!sel.has(it.id)) { const dest = capDestino(it), dup = capDup(it, dest); sel.set(it.id, { on: !dup, dest, cat: guessCat(it.desc.replace(/^(Pix|Recebido|Transferência|Boleto|Estorno)\s*(para|de|:)?\s*/i, '') || it.desc, it.tipo === 'income'), desc: it.desc }); }
    list.hidden = !itens.length;
    list.innerHTML = itens.map(it => {
      const st = sel.get(it.id), dup = capDup(it, st.dest), inc = it.tipo === 'income';
      return `<div class="imp-row cap-row${dup ? ' dup' : ''}"><input type="checkbox" data-i="${it.id}" ${st.on ? 'checked' : ''} aria-label="Lançar"><div class="grow cap-info"><input class="cap-desc" data-d="${it.id}" value="${esc(st.desc)}" maxlength="80" aria-label="Descrição"><div class="s">${fdateFull(it.date)}${VIA_NOME[it.via] ? ` · <span class="pill">${VIA_NOME[it.via]}</span>` : ''}${it.last4 ? ` · final ${it.last4}` : ''}${it.n > 1 ? ` · ${it.n}x` : ''}${dup ? ` · <span class="pill warn">${dup}</span>` : ''}</div></div><div class="amt ${inc ? 'pos' : ''}">${signed(it.amount, inc ? '+' : '-')}</div><select data-dest="${it.id}" aria-label="Lançar em">${destOpts(it.tipo, it.estorno, st.dest)}</select><select data-c="${it.id}" aria-label="Categoria">${catOpts(inc && st.dest[0] !== 'c' ? 'income' : 'expense').map(o => `<option value="${o.v}"${o.v === st.cat ? ' selected' : ''}>${esc(o.l)}</option>`).join('')}</select></div>`;
    }).join('');
    soma();
  };
  const soma = () => {
    const on = itens.filter(it => sel.get(it.id)?.on), tot = on.reduce((s, it) => s + (it.tipo === 'income' ? it.amount : -it.amount), 0);
    $('#capSum', m).innerHTML = !ta.value.trim() ? '' : itens.length ? `<b>${itens.length}</b> reconhecido(s) · ${on.length} para lançar${on.length ? ` · ${signed(Math.abs(tot), tot >= 0 ? '+' : '-')}` : ''}` : 'Nenhum valor reconhecido. Confira se o texto tem o valor (ex.: R$ 45,90).';
    const b = $('#capOk', m); b.disabled = !on.length; b.textContent = on.length ? `Lançar ${on.length}` : 'Lançar';
  };
  let tmr = 0;
  ta.addEventListener('input', () => { clearTimeout(tmr); tmr = setTimeout(desenhar, 220); });
  $('#capCola', m)?.addEventListener('click', async () => {
    try { const t = (await navigator.clipboard.readText()).slice(0, 20000); if (!t.trim()) return toast('A área de transferência está vazia.', 'err'); ta.value = ta.value.trim() ? `${ta.value.trim()}\n\n${t}` : t; desenhar(); }
    catch { toast('Sem acesso à área de transferência. Toque e segure no campo e escolha Colar.', 'err'); ta.focus(); }
  });
  list.addEventListener('change', e => {
    const d = e.target.dataset, k = d.i || d.dest || d.c; if (!k) return; const st = sel.get(k); if (!st) return;
    if (d.i) st.on = e.target.checked;
    else if (d.c) st.cat = e.target.value;
    else { st.dest = e.target.value; const it = itens.find(x => x.id === k); if (it && it.tipo === 'income' && st.dest[0] === 'c') st.cat = 'outros'; st.on = !capDup(it, st.dest); desenhar(); return; }
    soma();
  });
  list.addEventListener('input', e => { const k = e.target.dataset.d; if (k && sel.has(k)) sel.get(k).desc = e.target.value; });
  form.addEventListener('submit', e => {
    e.preventDefault();
    let n = 0;
    for (const it of itens) { const st = sel.get(it.id); if (!st?.on || !capDestOk(st.dest, it.tipo, it.estorno)) continue; if (!byId(S.categories, st.cat)) st.cat = it.tipo === 'income' && st.dest[0] === 'a' ? 'outras_receitas' : 'outros'; if (capLancar(it, st)) { capAprender(it, st.dest); n++; } }
    if (!n) return toast('Nenhum lançamento selecionado.', 'err');
    logAct('import', `Capturado do banco: ${n} lançamento(s)`);
    save(); closeModal(); render(); toast(`${n} lançamento(s) capturado(s) ✓`);
  });
  if (texto) desenhar(); else setTimeout(() => ta.focus(), 50);
}
let sharePend = null; // { txt, files } vindo do botão Compartilhar do Android
function abrirShare() {
  if (!sharePend || locked || document.body.classList.contains('locked')) return;
  const { txt, files } = sharePend; sharePend = null;
  if (files?.length) importarArquivo(files[0]); else if (txt) openCapture(txt);
}
async function lerShareArquivo() { // o service worker guardou o que foi compartilhado (POST) num cache temporário
  try {
    const c = await caches.open('dinheirado-share'), base = location.origin + location.pathname, mr = await c.match(new URL('__share/meta', base).href);
    if (!mr) return;
    const meta = await mr.json(), files = [];
    for (let i = 0; i < (meta.files || []).length; i++) { const r = await c.match(new URL('__share/' + i, base).href); if (r) files.push(new File([await r.blob()], meta.files[i].name || 'extrato', { type: meta.files[i].type || '' })); }
    await caches.delete('dinheirado-share');
    if (Date.now() - (meta.at || 0) > 10 * 60000) return;
    sharePend = { txt: String(meta.txt || '').slice(0, 20000), files }; abrirShare();
  } catch (e) { console.warn('Compartilhar:', e); }
}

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
  d.wishes.push({ id: uid(), name: 'Celular novo', price: 420000, target: addDays(t, 120), priority: 'alta', method: 'cartao', cardId: roxo.id, n: 10, potId: '', link: '', notes: 'Esperar a promoção de fim de ano', created: t, bought: null, discount: 5, interest: 0, category: 'compras', priceHistory: [{ d: dd(-40), v: 449900, note: 'loja A' }, { d: dd(-15), v: 435000, note: '' }, { d: t, v: 420000, note: 'loja B' }], schedule: null });
  const bikePot = { id: uid(), name: 'Bicicleta', icon: '🚲', color: '#f97316', goal: 180000, deadline: addDays(t, 150), initial: 45000, created: t };
  d.pots.push(bikePot);
  d.wishes.push({ id: uid(), name: 'Bicicleta', price: 180000, target: addDays(t, 150), priority: 'media', method: 'avista', cardId: roxo.id, n: 1, potId: bikePot.id, link: '', notes: '', created: t, bought: null, discount: 10, interest: 0, category: 'lazer', priceHistory: [{ d: t, v: 180000, note: '' }], schedule: null });
  d.wishes.push({ id: uid(), name: 'Fone Bluetooth', price: 39900, target: addDays(t, 12), priority: 'baixa', method: 'cartao', cardId: roxo.id, n: 3, potId: '', link: '', notes: '', created: t, bought: null, discount: 0, interest: 0, category: 'compras', priceHistory: [{ d: t, v: 39900, note: '' }], schedule: { date: addDays(t, 12), method: 'cartao', cardId: roxo.id, n: 3, accountId: '', usePot: false, amount: 39900 } });
  d.settings.savingGoal = { type: 'pct', value: 10 };
  d.informal.push({ id: uid(), kind: 'receber', person: 'Carlos', phone: '', desc: 'Empréstimo para o conserto do carro', amount: 60000, date: dd(-25), dueDate: dd(5), notes: '', created: t, payments: [{ id: uid(), amount: 20000, date: dd(-10), accountId: null }] });
  d.informal.push({ id: uid(), kind: 'pagar', person: 'Mãe', phone: '', desc: 'Parte do presente da vó', amount: 15000, date: dd(-3), dueDate: dd(2), notes: '', created: t, payments: [] });
  d.tx.push({ id: uid(), type: 'expense', desc: 'Conta de água', amount: 8540, date: dd(-5), payDate: dd(2), accountId: conta.id, category: 'contas', paid: false });
  d.log.unshift({ id: uid(), at: new Date().toISOString(), kind: 'sys', text: 'Dados de exemplo carregados', amount: null });
  d.budgets = { alimentacao: 90000, mercado: 120000, transporte: 50000, lazer: 60000, compras: 80000 };
  return d;
}

/* ===================== PIN / bloqueio ===================== */
async function hashPin(pin, salt) { // legado v1.1 (apenas para migrar)
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${salt}:${pin}`));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}
let fails = 0, blockedUntil = 0;
async function lockApp() {
  if (!hasPin()) return;
  if (encKey) {
    locked = true; closeModal(); $('#view').innerHTML = '';
    await saveChain;
    const theme = S.settings.theme; encKey = null; encSalt = null; S = blank(); S.settings.theme = theme;
  }
  showLock();
}
function showLock() {
  if (!hasPin()) return;
  closeModal();
  const l = $('#lock'); document.body.classList.add('locked'); l.hidden = false;
  l.innerHTML = `<form class="lockbox"><img src="icons/icon.svg" alt=""><h2>Dinheirado</h2><p class="muted" style="margin:0">Digite seu PIN ou senha para continuar</p><input type="password" autocomplete="current-password" maxlength="32" aria-label="PIN" required><button class="btn primary block">Desbloquear</button><p class="err" style="min-height:20px;margin:0" role="alert"></p><button type="button" class="link" data-forgot style="font-size:12.5px">Esqueci o PIN</button></form>`;
  const f = $('form', l), inp = $('input', f), err = $('.err', f), btn = $('button.primary', f);
  setTimeout(() => inp.focus(), 50);
  $('[data-forgot]', f).addEventListener('click', () => {
    if (!confirm('Sem o PIN não é possível recuperar os dados: eles estão criptografados. Deseja APAGAR todos os dados deste aparelho e começar de novo?')) return;
    if (prompt('Para confirmar, digite APAGAR') !== 'APAGAR') return;
    localStorage.removeItem(KEY); attClear().finally(() => location.reload());
  });
  f.addEventListener('submit', async e => {
    e.preventDefault();
    if (Date.now() < blockedUntil) { err.textContent = `Muitas tentativas. Aguarde ${Math.ceil((blockedUntil - Date.now()) / 1000)}s.`; return; }
    btn.disabled = true; err.textContent = 'Verificando…';
    let ok = false;
    try {
      const blob = readBlob();
      if (blob) {
        const v = await openVault(inp.value, blob);
        if (v) { S = normalize(v.data); encKey = v.key; encSalt = v.salt; locked = false; ok = true; }
      } else if (S.settings.pin?.hash) {
        if ((await hashPin(inp.value, S.settings.pin.salt)) === S.settings.pin.hash) { ok = true; await setVaultPin(inp.value); logAct('sys', 'Dados migrados para armazenamento criptografado'); save(); toast('Seus dados agora estão criptografados 🔐'); }
      } else ok = true;
    } catch (x) { console.error(x); }
    btn.disabled = false;
    if (ok) { fails = 0; l.hidden = true; l.innerHTML = ''; document.body.classList.remove('locked'); applyTheme(); ui.lastRoute = null; render(); setTimeout(() => checkReminders(), 800); }
    else { fails++; inp.value = ''; if (fails >= 5) { blockedUntil = Date.now() + 30000; fails = 0; } err.textContent = 'PIN incorreto.'; }
  });
}
let hiddenAt = 0;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) hiddenAt = Date.now();
  else if (hasPin() && hiddenAt && Date.now() - hiddenAt > 60000 && $('#lock').hidden) lockApp();
});

/* ===================== Inicialização ===================== */
const APP_VERSION = '1.7.1';
let deferredPrompt = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredPrompt = e; render(); });
window.addEventListener('appinstalled', () => { deferredPrompt = null; render(); toast('Dinheirado instalado ✓'); });

document.addEventListener('click', e => {
  const el = e.target.closest('[data-action]');
  if (!el || el.closest('#lock')) return;
  const link = e.target.closest('a[href]');
  if (link && link !== el && el.contains(link)) return;
  const fn = A[el.dataset.action];
  if (!fn) return;
  e.preventDefault(); e.stopPropagation();
  if (el.matches('.cc[data-to]')) ui.ccRect = el.getBoundingClientRect();
  const k = el.dataset.uso;
  if (k && /^[a-zA-Z]{2,20}(:[a-z]{2,12})?$/.test(k)) { S.settings.quickUse[k] = Math.min(9999, (S.settings.quickUse[k] || 0) + 1); save(); }
  origem = el;
  try { fn(el.dataset, el); } finally { origem = null; }
  if (el.matches('.icon-btn, .tb-actions button, [data-pulse]')) pulsar(el);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && $('#modal-root').firstChild) { closeModal(); return; }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-action][tabindex]')) { e.preventDefault(); e.target.click(); }
  if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && e.target.matches('.pl-grip')) {
    e.preventDefault();
    const row = e.target.closest('.pl-row'), keys = $$(':scope > .pl-row', row.parentElement).map(r => r.dataset.k), i = keys.indexOf(row.dataset.k), j = i + (e.key === 'ArrowUp' ? -1 : 1);
    if (j < 0 || j >= keys.length) return;
    keys.splice(j, 0, keys.splice(i, 1)[0]); planReordenar(keys); render();
    plRowEl(row.dataset.k)?.querySelector('.pl-grip')?.focus();
  }
});
document.addEventListener('input', e => {
  if (e.target.id === 'fq') { ui.f.q = e.target.value; refreshTxList(); }
});
document.addEventListener('change', e => {
  if (e.target.matches('.seg input, .swatches input')) pulsar(e.target.nextElementSibling);
  else if (e.target.matches('input[type=checkbox]')) pulsar(e.target);
  const map = { ftype: 'type', fsrc: 'src', fcat: 'cat' };
  if (map[e.target.id]) { ui.f[map[e.target.id]] = e.target.value; refreshTxList(); }
});
window.addEventListener('hashchange', () => { closeModal(); render(); });
window.addEventListener('storage', async e => {
  if (e.key !== KEY || locked) return;
  const blob = readBlob();
  if (!blob) { if (encKey) { encKey = null; encSalt = null; } S = load(); applyTheme(); render(); return; }
  if (!encKey) { const th = S.settings.theme; S = blank(); S.settings.theme = th; locked = true; return showLock(); }
  try { S = normalize(JSON.parse(td.decode(await decBytes(encKey, unb64(blob.iv), unb64(blob.ct))))); render(); }
  catch { lockApp(); } // PIN alterado em outra aba
});

try { // Web Share Target (Android): ./?title=…&text=…
  const q = new URLSearchParams(location.search);
  if (q.has('text') || q.has('title')) { sharePend = { txt: [q.get('title'), q.get('text'), q.get('url')].filter(Boolean).join('\n').slice(0, 20000) }; history.replaceState(null, '', location.pathname + '#/lancamentos'); }
  else if (q.has('compartilhado')) { history.replaceState(null, '', location.pathname + '#/lancamentos'); if ('caches' in window) lerShareArquivo(); }
} catch { /* ignore */ }
applyTheme();
render();
if (hasPin()) showLock();
{
  const sp = $('#splash');
  if (sp) requestAnimationFrame(() => { sp.classList.add('done'); setTimeout(() => sp.remove(), 300); });
}
setTimeout(() => checkReminders(), 1500);
setInterval(() => checkReminders(), 30 * 60 * 1000);
if (navigator.storage?.persist) navigator.storage.persist().catch(() => {});
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
  /* Atualização automática: procura versão nova ao abrir, ao voltar para o app e a cada 30 min.
     Quando chega, recarrega só num momento seguro (app em segundo plano, ou logo na abertura),
     sempre depois de terminar de salvar; com uma janela aberta (ex.: Capturar gastos), não recarrega. */
  const sw = navigator.serviceWorker, t0 = Date.now();
  let temCtrl = !!sw.controller, pronto = false, recarregando = false, ultimaBusca = 0;
  const ocupado = () => !!$('#modal-root').firstChild || !!$('.pl-list.arrastando, .pl-row.deslizando, .pl-row.saindo');
  const recarregar = async () => { if (recarregando) return; recarregando = true; try { await saveChain; } catch { /* já salvo localmente */ } location.reload(); };
  const tentar = () => { if (!pronto || recarregando || ocupado()) return; if (document.hidden || Date.now() - t0 < 5000) recarregar(); }; // com janela aberta, nunca
  const buscar = async (forcar) => { if (!forcar && Date.now() - ultimaBusca < 60000) return null; ultimaBusca = Date.now(); const reg = await sw.getRegistration(); if (!reg) return null; await reg.update().catch(() => {}); return reg; };
  sw.addEventListener('controllerchange', () => {
    if (!temCtrl) { temCtrl = true; return; } // 1ª instalação: nada a atualizar
    if (pronto) return; pronto = true; tentar();
    if (!recarregando) toast('Nova versão do Dinheirado pronta', '', { label: 'Atualizar', fn: () => { if (ocupado()) closeModal(); recarregar(); } });
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) tentar(); else buscar(); });
  setInterval(() => { if (!document.hidden) buscar(); }, 30 * 60000);
  window.addEventListener('load', () => sw.register('sw.js').catch(err => console.warn('SW:', err)));
  A.checkUpdate = async () => {
    if (!navigator.onLine) return toast('Sem internet agora. O app procura de novo quando a conexão voltar.', 'err');
    const reg = await buscar(true);
    if (pronto) return recarregar();
    toast(reg?.installing || reg?.waiting ? 'Baixando a nova versão… o app atualiza em seguida' : `Você já está na versão mais recente (v${APP_VERSION}) ✓`);
  };
  window.addEventListener('online', () => buscar());
}
try { const v = localStorage.getItem('dinheirado:ver'); if (v && v !== APP_VERSION) setTimeout(() => toast(`Dinheirado atualizado para a v${APP_VERSION} ✓`), 900); localStorage.setItem('dinheirado:ver', APP_VERSION); } catch { /* ignore */ }
