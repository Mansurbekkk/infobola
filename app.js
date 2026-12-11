// InfoBola 3.0 — bosh sahifa, roʻyxatdan oʻtish, oʻquvchi va ustoz kabinetlari
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.floor(Math.random() * a.length)];
const st = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} }
};

/* ---------- Telegram Mini App ---------- */
const TG = window.Telegram && window.Telegram.WebApp;
const inTG = !!(TG && TG.initData);
if (inTG) { try { TG.ready(); TG.expand(); } catch (e) {} }
const tgUser = inTG && TG.initDataUnsafe ? TG.initDataUnsafe.user : null;
const qs0 = new URLSearchParams(location.search);
const startParam = (inTG && TG.initDataUnsafe && TG.initDataUnsafe.start_param) || qs0.get('startapp') || '';
const startCls = ((/(?:class|sinf)[-_]?([A-Za-z0-9]{6})/.exec(startParam) || [])[1] || qs0.get('cls') || '').toUpperCase();

/* ---------- kontent ---------- */
const MAV = Object.fromEntries(D.mavzular.map(m => [m.id, m]));
const BOL = Object.fromEntries(D.bolimlar.map(b => [b.id, b]));
BOL.ustoz = { id: 'ustoz', nom: 'Ustoz darslari', ic: '🧑‍🏫', c1: '#0f766e', c2: '#22c55e', mavzular: [] };
let LESSONS = [], TASKS = [];
function applyLessons(list) {
  LESSONS = list || [];
  Object.keys(MAV).filter(k => MAV[k].ustoz).forEach(k => delete MAV[k]);
  BOL.ustoz.mavzular = LESSONS.map(l => { const id = 'L' + l.id; MAV[id] = { id, lid: l.id, ustoz: true, bolim: 'ustoz', nom: l.title, ic: l.ic || '📘', xulosa: l.matn || [], test: l.test || [], yt: l.video || '', sub: l.bolim }; return id; });
}
const topics = () => BOL.ustoz.mavzular.map(id => MAV[id]).concat(D.mavzular);
const bolims = () => (BOL.ustoz.mavzular.length ? [BOL.ustoz] : []).concat(D.bolimlar);
const allQ = () => topics().flatMap(m => m.test.map(q => ({ ...q, t: m.id, b: m.bolim })));

/* ---------- sessiya va progress ---------- */
let AUTH = st.get('ib3-auth', null);      // {token, role, user, clsNom}
const PDEF = { coin: 0, xp: 0, days: [], best: {}, prog: {}, badges: [], hist: [], wins: 0, speed: 0, last: null, daily: null, aiUsed: false };
let S = Object.assign({}, PDEF);
const pkey = () => 'ib3-p:' + (AUTH && AUTH.user ? AUTH.user.uid : 'guest');
function loadP() { S = Object.assign({}, PDEF, st.get(pkey(), {})); }
function save() { st.set(pkey(), S); syncSoon(); }
loadP();
let DB = null;
const ready = fetch('/api/db', { cache: 'no-store' }).then(r => r.json()).then(j => { DB = !!(j && j.db); }).catch(() => { DB = false; });
async function api(action, data = {}) {
  const r = await fetch('/api/db', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ action, token: AUTH ? AUTH.token : '' }, data)) });
  const j = await r.json().catch(() => ({}));
  if (j.relogin) { logoutLocal(); toast('Sessiya tugadi — qayta kiring'); throw new Error(j.error); }
  if (!r.ok || !j.ok) throw new Error(j.error || ('Server xatosi (HTTP ' + r.status + ')'));
  return j;
}
function syncSoon() {
  if (!AUTH || AUTH.role !== 'st') return;
  clearTimeout(syncSoon.t);
  syncSoon.t = setTimeout(() => { const p = Object.assign({}, S, { hist: S.hist.slice(0, 25) }); api('sync', { progress: p }).catch(() => {}); }, 1500);
}
function setAuth(j) { AUTH = { token: j.token, role: j.user.role, user: j.user, clsNom: j.clsNom || '' }; st.set('ib3-auth', AUTH); loadP(); }
function logoutLocal() { AUTH = null; st.del('ib3-auth'); TASKS = []; TD = null; applyLessons([]); loadP(); location.hash = ''; route(); }
async function bootStudent() {
  const j = await api('boot');
  AUTH.user = j.user; AUTH.clsNom = j.clsNom; st.set('ib3-auth', AUTH);
  applyLessons(j.lessons); TASKS = j.tasks || [];
  if (j.progress && (j.progress.xp || 0) >= (S.xp || 0)) { S = Object.assign({}, PDEF, j.progress); st.set(pkey(), S); }
  return j;
}

/* ---------- umumiy yordamchilar ---------- */
const dkey = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const nowStr = () => { const d = new Date(); return String(d.getDate()).padStart(2, '0') + '.' + String(d.getMonth() + 1).padStart(2, '0') + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
const fmtDue = d => { if (!d) return 'muddatsiz'; const [y, m, dd] = d.split('-'); return dd + '.' + m + '.' + y; };
function streak() { let n = 0; const d = new Date(); while (S.days.includes(dkey(d))) { n++; d.setDate(d.getDate() - 1); } return n; }
function active() { const k = dkey(); if (!S.days.includes(k)) { S.days.push(k); S.days = S.days.slice(-90); } }
const level = () => Math.floor(S.xp / 200) + 1;
const prog = id => (S.prog[id] = S.prog[id] || {});
function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('show'), 2400); }
function hud() { if (!AUTH || AUTH.role !== 'st') return; const a = $('#hCoin'), b = $('#hXp'), c = $('#hFire'); if (a) { a.textContent = S.coin; b.textContent = S.xp; c.textContent = streak(); } }
function reward(coin, xp, why, quiet) {
  active(); S.coin += coin; S.xp += xp;
  if (coin || xp) { S.hist.unshift({ d: nowStr(), coin, xp, why }); S.hist = S.hist.slice(0, 60); }
  save(); hud();
  if (!quiet && (coin || xp)) toast((coin ? '+' + coin + ' 🪙  ' : '') + (xp ? '+' + xp + ' ⭐  ' : '') + why);
  checkBadges();
}
function once(id, key, coin, xp, why) { const p = prog(id); if (p[key]) return false; p[key] = true; reward(coin, xp, why); return true; }
const BADGES = [
  ['first', '🎯', 'Birinchi qadam', 'Birinchi testni yakunlang', () => Object.keys(S.best).length > 0],
  ['alo', '🏅', 'Aʼlochi', 'Biror testni 100% ishlang', () => Object.values(S.best).some(v => v >= 100)],
  ['wheel', '🎡', 'Baraban ustasi', 'Barabanda 3 marta yuting', () => S.wins >= 3],
  ['speed', '⚡', 'Chaqmoq', 'Tezkor raundda 8 va undan koʻp ball', () => S.speed >= 8],
  ['ai', '🤖', 'AI doʻsti', 'AI-yordamchiga savol bering', () => !!S.aiUsed],
  ['streak3', '🔥', '3 kunlik seriya', '3 kun ketma-ket kiring', () => streak() >= 3],
  ['coin100', '💰', 'Tanga yigʻuvchi', '100 tanga toʻplang', () => S.coin >= 100],
  ['task', '📋', 'Masʼuliyatli', 'Ustoz vazifasini bajaring', () => TASKS.some(t => t.my)],
  ...D.bolimlar.map(b => ['cert-' + b.id, '📜', b.nom, 'Boʻlimdagi barcha testlarni 80%+ ishlang', () => b.mavzular.every(id => (S.best[id] || 0) >= 80)])
];
function checkBadges() {
  if (!AUTH || AUTH.role !== 'st') return;
  let d = 0;
  BADGES.forEach(([id, ic, t, , f]) => { if (!S.badges.includes(id) && f()) { S.badges.push(id); save(); const msg = (id.startsWith('cert') ? '📜 Sertifikat: ' : ic + ' Yangi nishon: ') + t; setTimeout(() => toast(msg), 2400 + d); d += 2400; } });
}
const DAILY = [['test', '1 ta testni yakunlang', '#viktorina'], ['wheel', 'Omad barabanini aylantiring', '#baraban'], ['speed', 'Tezkor raundda qatnashing', '#tezkor'], ['game', '1 ta topshiriq-oʻyinni bajaring', '#kutubxona']];
function daily() { const k = dkey(); const i = (+k.replace(/-/g, '')) % DAILY.length; if (!S.daily || S.daily.d !== k) S.daily = { d: k, done: false }; return { kind: DAILY[i][0], t: DAILY[i][1], go: DAILY[i][2], done: S.daily.done }; }
function dailyHit(kind) { const t = daily(); if (!t.done && t.kind === kind) { S.daily.done = true; reward(20, 20, 'Kunlik vazifa bajarildi!'); } }

/* ---------- oyna ---------- */
function openSheet(title, html, after) { $('#sheetT').textContent = title; $('#sheetB').innerHTML = html; $('#sheet').hidden = false; after && after($('#sheetB')); }
function closeSheet() { $('#sheet').hidden = true; $('#sheetB').innerHTML = ''; }
$('#sheetX').onclick = closeSheet;
$('#sheet').addEventListener('click', e => { if (e.target.id === 'sheet') closeSheet(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#sheet').hidden) closeSheet(); });

/* ---------- sarlavha va menyu ---------- */
const ICON = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
  book: '<path d="M12 6c-2-1.5-5-2-8-1.5v14c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-14c-3-.5-6 0-8 1.5zM12 6v14"/>',
  task: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 3v2h6V3M9 11l2 2 4-4M9 17h6"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  cup: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c.8-4 4-6 8-6s7.2 2 8 6"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.5-3.5 3.2-5.5 6.5-5.5s6 2 6.5 5.5"/><circle cx="17" cy="9" r="2.6"/><path d="M16.5 14.6c2.6.2 4.6 2 5 5"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  crown: '<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/>'
};
const NAV = {
  st: [['#asosiy', 'grid', 'Asosiy'], ['#kutubxona', 'book', 'Kutubxona'], ['#vazifalar', 'task', 'Vazifalar'], ['#viktorina', 'bolt', 'Viktorina'], ['#reyting', 'cup', 'Reyting'], ['#profil', 'user', 'Profil']],
  te: [['#t-bosh', 'grid', 'Boshqaruv'], ['#t-darslar', 'book', 'Darslar'], ['#t-vazifalar', 'task', 'Vazifalar'], ['#t-sinflar', 'users', 'Sinflar'], ['#t-stat', 'chart', 'Statistika'], ['#t-muallif', 'crown', 'Muallif'], ['#t-profil', 'user', 'Profil']]
};
function renderShell() {
  const top = $('#top'), nav = $('#tabs');
  if (!AUTH) {
    top.innerHTML = `<button class="brand" data-go="#"><span class="logo">IB</span><b>InfoBola</b></button>
     <div class="toplinks"><a href="#" data-go="#" data-sc="imk">Imkoniyatlar</a><a href="#" data-go="#" data-sc="qanday">Qanday ishlaydi</a><a href="#" data-go="#" data-sc="ustoz">Ustozlar uchun</a></div>
     <div class="pills"><button class="btn ghost sm" data-go="#kirish">Kirish</button><button class="btn sm" data-go="#royxat">Roʻyxatdan oʻtish</button></div>`;
    nav.innerHTML = ''; return;
  }
  if (AUTH.role === 'st') top.innerHTML = `<button class="brand" data-go="#asosiy"><span class="logo">IB</span><b>InfoBola</b></button>
   <div class="pills"><button class="pill coin" data-go="#profil" title="Tangalar">🪙 <span id="hCoin">0</span></button><button class="pill xp" data-go="#reyting" title="Tajriba ballari">⭐ <span id="hXp">0</span></button><button class="pill fire" data-go="#nishonlar" title="Kunlik seriya">🔥 <span id="hFire">0</span></button></div>`;
  else top.innerHTML = `<button class="brand" data-go="#t-bosh"><span class="logo">IB</span><b>InfoBola</b> <span class="chip acc" style="margin-left:4px">Admin</span></button>
   <div class="pills"><button class="btn sm" data-go="#t-dars/new">+ Dars</button><button class="btn ora sm" data-go="#t-vazifa/new">+ Vazifa</button></div>`;
  nav.innerHTML = NAV[AUTH.role].map(n => `<button data-go="${n[0]}"><svg viewBox="0 0 24 24">${ICON[n[1]]}</svg><span>${n[2]}</span>${n[0] === '#vazifalar' ? '<i class="dot" id="tdot" hidden></i>' : ''}</button>`).join('');
  hud(); taskDot();
}
function taskDot() { const d = $('#tdot'); if (d) { const n = TASKS.filter(t => !t.my).length; d.hidden = !n; d.textContent = n; } }

/* ---------- marshrutlash ---------- */
const PUB = {}, RS = {}, RT = {};
let timers = [];
const stopTimers = () => { timers.forEach(clearInterval); timers = []; };
const V = html => { $('#view').innerHTML = html + (AUTH ? '<footer class="ft">InfoBola · 5-sinf informatika</footer>' : ''); };
const TABOF = { bolim: 'kutubxona', mavzu: 'kutubxona', vazifa: 'vazifalar', quiz: 'viktorina', baraban: 'viktorina', tezkor: 'viktorina', fikr: 'profil', nishonlar: 'profil', 't-dars': 't-darslar', 't-vazifa': 't-vazifalar' };
let shellFor;
function route() {
  closeSheet(); stopTimers(); $('#view').onclick = null;
  const key = AUTH ? AUTH.role : 'pub';
  if (shellFor !== key) { shellFor = key; renderShell(); }
  $('#app').classList.toggle('pub', !AUTH);
  $('#app').classList.toggle('te', !!AUTH && AUTH.role === 'te');
  const [v, ...rest] = location.hash.slice(1).split('/');
  const arg = rest.length ? decodeURIComponent(rest.join('/')) : '';
  let tab;
  if (!AUTH) { (PUB[v] || PUB.home)(arg); scrollTo(0, 0); return; }
  if (AUTH.role === 'te') { (RT[v] || RT['t-bosh'])(arg); tab = TABOF[v] || (RT[v] ? v : 't-bosh'); }
  else { (RS[v] || RS.asosiy)(arg); tab = TABOF[v] || (RS[v] ? v : 'asosiy'); }
  $$('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.go === '#' + tab));
  scrollTo(0, 0); hud();
}
addEventListener('hashchange', route);
document.addEventListener('click', e => {
  const g = e.target.closest('[data-go]');
  if (g) {
    e.preventDefault(); const h = g.dataset.go;
    if (g.dataset.sc) { const jump = () => { const x = document.getElementById(g.dataset.sc); x && x.scrollIntoView({ behavior: 'smooth' }); }; if (location.hash && location.hash !== '#') { location.hash = ''; setTimeout(jump, 80); } else jump(); return; }
    if (location.hash === h || (h === '#' && !location.hash)) route(); else location.hash = h; return;
  }
  const s = e.target.closest('[data-story]');
  if (s) { const k = s.dataset.story; if (k === 'news') newsSheet(); else if (k === 'ai') aiSheet(); }
});

/* =====================================================================
   OCHIQ QISM: bosh sahifa, kirish, roʻyxatdan oʻtish
   ===================================================================== */
PUB.home = () => {
  const nT = D.mavzular.length, nQ = D.mavzular.reduce((a, m) => a + m.test.length, 0);
  V(`<section class="land-hero">
   <div class="lh-text">
    <span class="chip acc">5-sinf informatika · bepul</span>
    <h1>Informatikani <span class="grad">oʻyin orqali</span> oʻrganing</h1>
    <p class="lead">Videodarslar, AI xulosa, mavzulashtirilgan testlar, omad barabani va AI-yordamchi — barchasi bitta platformada. Ustoz dars qoʻshadi, vazifa beradi va natijani koʻradi.</p>
    <div class="lh-btns"><button class="btn" data-go="#royxat">Roʻyxatdan oʻtish — bepul</button><button class="btn ghost" data-go="#kirish">Tizimga kirish</button></div>
    <div class="lh-stats"><div><b>${nT}</b><span>mavzu</span></div><div><b>${nQ}+</b><span>test savoli</span></div><div><b>${D.bolimlar.length}</b><span>boʻlim</span></div><div><b>🤖</b><span>AI-yordamchi</span></div></div>
   </div>
   <div class="lh-art" aria-hidden="true">
    <div class="mock"><div class="mock-h"><span class="logo">IB</span><b>InfoBola</b><span class="pill coin">🪙 120</span></div>
     <div class="mock-q"><small>Algoritmlar · test</small><b>Blok-sxemada shart qanday shaklda chiziladi?</b><div class="opt good"><i>A</i>Romb</div><div class="opt"><i>B</i>Doira</div><div class="opt"><i>C</i>Uchburchak</div></div>
     <div class="mock-f"><span>🔥 5 kun</span><span>🏆 2-oʻrin</span><span>⭐ 640 XP</span></div></div>
   </div>
  </section>
  <section class="land-sec" id="imk"><h2>Platforma imkoniyatlari</h2><p class="mut">Oʻquvchi uchun qiziqarli, ustoz uchun qulay</p>
   <div class="feat">${[
    ['📚', 'Kutubxona', 'Boʻlim va mavzular: multfilm-videodars, AI xulosa, topshiriq-oʻyinlar va test.'],
    ['📝', 'Testlar va nazorat', 'Har bir mavzu boʻyicha test, boʻlim nazorati, xato javobdan keyin maslahat.'],
    ['🎡', 'Omad barabani', 'Barabanni aylantiring — tasodifiy savolga javob bering va tanga yuting.'],
    ['⚡', 'Tezkor raund', '60 soniyada imkon qadar koʻp savolga javob bering, rekordni yangilang.'],
    ['🤖', 'AI-yordamchi Bola', 'Tayyor javob bermaydi — yoʻnaltiruvchi savollar bilan oʻylashga oʻrgatadi.'],
    ['🏆', 'Reyting va nishonlar', 'Tanga, XP, kunlik seriya, nishonlar va boʻlim sertifikatlari.']
   ].map(f => `<div class="fcard"><span>${f[0]}</span><b>${f[1]}</b><p>${f[2]}</p></div>`).join('')}</div>
  </section>
  <section class="land-sec"><h2>Oʻquv dasturi</h2><p class="mut">5-sinf informatika fani boʻyicha</p>
   <div class="bstrip">${D.bolimlar.map(b => `<div class="bitem" style="background:linear-gradient(135deg,${b.c1},${b.c2})"><span>${b.ic}</span><b>${esc(b.nom)}</b><small>${b.mavzular.length} mavzu</small></div>`).join('')}</div>
  </section>
  <section class="land-sec" id="qanday"><h2>Qanday ishlaydi?</h2>
   <div class="steps3">${[['1', 'Roʻyxatdan oʻting', 'Ism, login va parol oʻylab toping, sinfingizni roʻyxatdan tanlang.'], ['2', 'Oʻrganing va bajaring', 'Darslarni koʻring, ustoz bergan vazifa va nazoratlarni bajaring.'], ['3', 'Yuting va oʻsing', 'Tanga va XP toʻplang, reytingda koʻtariling, sertifikat oling.']].map(s => `<div class="step3"><i>${s[0]}</i><b>${s[1]}</b><p>${s[2]}</p></div>`).join('')}</div>
  </section>
  <section class="land-sec" id="ustoz"><div class="tband"><div><h2>Ustozlar uchun</h2><p>Oʻz darslaringizni qoʻshing (video, matn, test), sinfga vazifa va nazorat ishi bering, har bir oʻquvchining natijasini va sinf statistikasini kuzating.</p><p class="small">Ustoz hisobi (login va parol) administrator tomonidan beriladi.</p><div class="acard" id="lauth"></div></div><button class="btn" data-go="#kirish">Ustoz sifatida kirish</button></div></section>
  <footer class="lfoot"><span class="logo">IB</span><span>InfoBola — 5-sinf informatika interaktiv oʻquv platformasi · © ${new Date().getFullYear()}</span></footer>`);
  api('author').then(j => { const a = j.author, el = $('#lauth'); if (!el || !a) return; el.innerHTML = '<b>👑 Platforma muallifi va administratori</b><span>👤 ' + esc(a.name) + '</span>' + (a.school ? '<span>🏫 ' + esc(a.school) + '</span>' : '') + (a.phone ? '<span>📞 <a href="tel:' + esc(a.phone.replace(/[^+\d]/g, '')) + '">' + esc(a.phone) + '</a></span>' : '') + (a.email ? '<span>✉️ <a href="mailto:' + esc(a.email) + '">' + esc(a.email) + '</a></span>' : ''); }).catch(() => {});
};
function dbNotice() { return DB === false ? '<div class="fb show bad">Server maʼlumotlar bazasiga ulanmagan. Administrator Vercel’da bazani ulashi kerak.</div>' : ''; }
PUB.kirish = () => {
  V(`<section class="auth"><button class="back" data-go="#">‹ Bosh sahifa</button>
   <form class="card stack" id="lf"><div style="text-align:center"><span class="logo big">IB</span><h1>Tizimga kirish</h1><p class="mut" style="margin:0">Oʻquvchi va ustozlar uchun</p></div>
    <label>Login<input id="lLogin" autocomplete="username" autocapitalize="off" spellcheck="false" required></label>
    <label>Parol<input id="lPass" type="password" autocomplete="current-password" required></label>
    <button class="btn wide" type="submit">Kirish</button><div class="fb" id="lMsg"></div>${dbNotice()}
    <p class="mut small" style="text-align:center;margin:0">Hisobingiz yoʻqmi? <a href="#royxat" data-go="#royxat">Roʻyxatdan oʻting</a></p>
   </form></section>`);
  $('#lf').onsubmit = async e => {
    e.preventDefault(); const m = $('#lMsg'), b = $('#lf button'); b.disabled = true; m.className = 'fb';
    try { await ready; const j = await api('login', { login: $('#lLogin').value.trim(), password: $('#lPass').value }); setAuth(j); if (j.user.role === 'st') await bootStudent().catch(() => {}); else await tload().catch(() => {}); location.hash = j.user.role === 'te' ? '#t-bosh' : '#asosiy'; route(); toast('Xush kelibsiz, ' + j.user.name + '!'); }
    catch (err) { m.className = 'fb show bad'; m.textContent = err.message; } finally { b.disabled = false; }
  };
};
PUB.royxat = () => {
  V(`<section class="auth"><button class="back" data-go="#">‹ Bosh sahifa</button>
   <form class="card stack" id="rf"><div style="text-align:center"><span class="logo big">IB</span><h1>Roʻyxatdan oʻtish</h1><p class="mut" style="margin:0">Oʻquvchilar uchun · 1 daqiqa</p></div>
    <label>Ism-familiya<input id="rName" maxlength="40" required autocomplete="name" value="${esc(tgUser ? [tgUser.first_name, tgUser.last_name].filter(Boolean).join(' ') : '')}"></label>
    <label>Sinfingiz<select id="rCls" required><option value="">Yuklanmoqda…</option></select></label>
    <label>Login <span class="mut small">(lotin harflari, raqam, _)</span><input id="rLogin" maxlength="20" required autocomplete="username" autocapitalize="off" spellcheck="false" placeholder="masalan: sardor_5a"></label>
    <label>Parol <span class="mut small">(kamida 6 belgi)</span><input id="rPass" type="password" minlength="6" required autocomplete="new-password"></label>
    <label>Parolni takrorlang<input id="rPass2" type="password" minlength="6" required autocomplete="new-password"></label>
    <button class="btn wide" type="submit">Roʻyxatdan oʻtish</button><div class="fb" id="rMsg"></div>${dbNotice()}
    <p class="mut small" style="text-align:center;margin:0">Hisobingiz bormi? <a href="#kirish" data-go="#kirish">Kirish</a> · Ustozlar roʻyxatdan oʻtmaydi — login administrator tomonidan beriladi.</p>
   </form></section>`);
  ready.then(() => api('classlist')).then(j => { const s = $('#rCls'); if (!s) return; s.innerHTML = '<option value="">— Sinfni tanlang —</option>' + j.list.map(c => `<option value="${c.code}" ${c.code === startCls ? 'selected' : ''}>${esc(c.nom)}</option>`).join(''); }).catch(() => { const s = $('#rCls'); if (s) s.innerHTML = '<option value="">Sinflar yuklanmadi</option>'; });
  $('#rLogin').oninput = e => { e.target.value = e.target.value.toLowerCase().replace(/[^a-z0-9_.]/g, ''); };
  $('#rf').onsubmit = async e => {
    e.preventDefault(); const m = $('#rMsg'), b = $('#rf button');
    if ($('#rPass').value !== $('#rPass2').value) { m.className = 'fb show bad'; m.textContent = 'Parollar bir xil emas.'; return; }
    if (!$('#rCls').value) { m.className = 'fb show bad'; m.textContent = 'Sinfingizni tanlang.'; return; }
    b.disabled = true; m.className = 'fb';
    try { const j = await api('register', { name: $('#rName').value.trim(), login: $('#rLogin').value.trim(), password: $('#rPass').value, cls: $('#rCls').value }); setAuth(j); await bootStudent().catch(() => {}); location.hash = '#asosiy'; route(); toast('Xush kelibsiz, ' + j.user.name + '! Login: ' + j.user.login); }
    catch (err) { m.className = 'fb show bad'; m.textContent = err.message; } finally { b.disabled = false; }
  };
};

/* =====================================================================
   OʻQUVCHI KABINETI
   ===================================================================== */
const grad = b => `linear-gradient(135deg,${b.c1},${b.c2})`;
const hasGame = m => !!(m.sort || m.match || m.order);
function topicPct(m) { const p = S.prog[m.id] || {}; const parts = ['video', 'xulosa'].concat(m.test.length ? ['test'] : []).concat(hasGame(m) ? ['oyin'] : []); return Math.round(parts.filter(k => p[k]).length / parts.length * 100); }
function cover(m) { const b = BOL[m.bolim]; return `<button class="cover" data-go="#mavzu/${m.id}"><div class="img" style="background:${grad(b)}"><span>${m.ic}</span><b>${esc(m.nom)}</b></div><div class="cap"><i style="background:${b.c1}"></i><span class="bn">${esc(m.ustoz ? (m.sub || b.nom) : b.nom)}</span><em>${m.ustoz ? 'ustoz' : '5-sinf'}</em></div></button>`; }
function topicRow(m) { const best = S.best[m.id]; return `<button class="row" data-go="#mavzu/${m.id}"><span class="ic">${m.ic}</span><span class="tx"><b>${esc(m.nom)}</b><small>${m.test.length ? (best != null ? 'Test: ' + best + '%' : 'Test hali ishlanmagan') : 'Test yoʻq'} · ${topicPct(m)}% bajarildi</small><div class="bar" style="margin-top:6px"><i style="width:${topicPct(m)}%"></i></div></span><span class="go">›</span></button>`; }
function newsSheet() { openSheet('Yangiliklar', D.yangiliklar.map(n => `<div class="row"><span class="ic">${n[0]}</span><span class="tx"><b>${esc(n[1])}</b><small>${esc(n[2])}</small></span></div>`).join('')); }
function aiSheet() { openSheet('AI-yordamchi Bola', '<div id="aiBox"></div>', b => aiBox($('#aiBox', b), null)); }
const taskSrcName = src => { const [k, v] = String(src).split(':'); if (k === 'L') { const l = LESSONS.find(x => x.id === v) || (TD && TD.lessons.find(x => x.id === v)); return l ? l.title : 'Ustoz darsi'; } if (k === 'T') return MAV[v] ? MAV[v].nom : v; if (k === 'B') return (BOL[v] ? BOL[v].nom : v) + ' — boʻlim nazorati'; return src; };
const KIND = { dars: ['📖', 'Darsni oʻrganish'], test: ['📝', 'Test'], nazorat: ['🧪', 'Nazorat ishi'] };
const overdue = t => t.due && t.due < dkey();

RS.asosiy = () => {
  const t = daily(), pend = TASKS.filter(x => !x.my), last = S.last && MAV[S.last];
  const stories = [['📰', 'Yangiliklar', 'data-story="news"'], ['📚', 'Kutubxona', 'data-go="#kutubxona"'], ['🎡', 'Baraban', 'data-go="#baraban"'], ['⚡', 'Tezkor raund', 'data-go="#tezkor"'], ['🤖', 'AI-yordamchi', 'data-story="ai"']];
  const ust = BOL.ustoz.mavzular.map(id => MAV[id]);
  V(`<section class="stories">${stories.map(s => `<button class="story" ${s[2]}><span class="ring"><i>${s[0]}</i></span><small>${s[1]}</small></button>`).join('')}</section>
  <button class="banner${t.done ? ' done' : ''}" data-go="${t.go}"><span class="bi">${t.done ? '✅' : '🎁'}</span><span><b>Kunlik vazifa: ${esc(t.t)}</b><small>${t.done ? 'Bajarildi! Ertaga yangi vazifa' : '+20 tanga · +20 XP · bugun tugaydi'}</small></span><span class="ar">→</span></button>
  <h2 class="sec">Salom, ${esc(AUTH.user.name.split(' ')[0])}! <span class="chip acc">${esc(AUTH.clsNom || '')} sinf</span></h2>
  <div class="grid2"><button class="tile" data-go="#vazifalar"><span style="font-size:24px">📋</span>Vazifalar<small>${pend.length ? pend.length + ' ta bajarilmagan' : 'Hammasi bajarilgan ✓'}</small></button><button class="tile" data-go="#reyting"><span style="font-size:24px">🏆</span>${level()}-daraja<small>${S.xp} XP · 🪙 ${S.coin}</small></button></div>
  ${pend.length ? `<h2 class="sec">Ustoz vazifalari <a href="#vazifalar" data-go="#vazifalar">Barchasi ›</a></h2>${pend.slice(0, 3).map(taskRow).join('')}` : ''}
  ${last ? `<h2 class="sec">Davom ettirish</h2>${topicRow(last)}` : ''}
  ${ust.length ? `<h2 class="sec">Ustoz darslari</h2><div class="carousel">${ust.map(cover).join('')}</div>` : ''}
  <h2 class="sec">Tayyor darslar <a href="#kutubxona" data-go="#kutubxona">Barchasi ›</a></h2>
  <div class="carousel">${D.mavzular.map(cover).join('')}</div>`);
};
RS.kutubxona = () => {
  V(`<div class="card head"><div><h2>Kutubxona</h2><p>Boʻlimni tanlang va mavzularga oʻting</p></div><span class="chip acc">5-sinf</span></div>
  <div class="search"><input id="ks" placeholder="Mavzu nomi boʻyicha qidiring…" aria-label="Mavzu qidirish"></div>
  <div id="kres"></div>
  <div class="grid2" id="kgrid">${bolims().map(b => { const ms = b.mavzular.map(id => MAV[id]); const pct = ms.length ? Math.round(ms.reduce((a, m) => a + topicPct(m), 0) / ms.length) : 0; return `<button class="bol" data-go="#bolim/${b.id}"><span class="ic" style="background:${grad(b)}">${b.ic}</span>${esc(b.nom)}<small>${ms.length} mavzu</small><div class="bar"><i style="width:${pct}%"></i></div></button>`; }).join('')}</div>`);
  $('#ks').oninput = e => { const q = e.target.value.trim().toLowerCase(); $('#kgrid').hidden = !!q; $('#kres').innerHTML = q ? (topics().filter(m => m.nom.toLowerCase().includes(q)).map(topicRow).join('') || '<p class="mut">Hech narsa topilmadi.</p>') : ''; };
};
RS.bolim = id => {
  const b = BOL[id] || D.bolimlar[0];
  V(`<button class="back" data-go="#kutubxona">‹ Kutubxona</button>
  <div class="hero" style="background:${grad(b)}"><span class="em">${b.ic}</span><span><b>${esc(b.nom)}</b><small>${b.mavzular.length} mavzu</small></span></div>
  <h2 class="sec">Mavzular</h2>${b.mavzular.map(i => topicRow(MAV[i])).join('') || '<p class="mut">Hali dars yoʻq.</p>'}
  ${b.id !== 'ustoz' ? `<button class="vbanner gr" style="margin-top:14px" data-go="#quiz/bolim-${b.id}"><b>Boʻlim boʻyicha nazorat testi</b><small>${b.mavzular.length * 2} ta tasodifiy savol</small><span class="cta">Boshlash →</span><span class="big">📝</span></button>` : ''}`);
};
RS.mavzu = (id, tab) => {
  const m = MAV[id]; if (!m) return RS.kutubxona();
  const b = BOL[m.bolim]; S.last = id; save();
  const tabs = [['video', '▶ Video'], ['xulosa', m.ustoz ? '📄 Dars matni' : 'AI xulosa']].concat(hasGame(m) ? [['oyin', '🎮 Oʻyin']] : []).concat(m.test.length ? [['test', '📝 Test']] : []).concat([['ai', '🤖 Bola']]);
  const p = prog(id);
  V(`<button class="back" data-go="#bolim/${b.id}">‹ ${esc(b.nom)}</button>
  <div class="hero" style="background:${grad(b)}"><span class="em">${m.ic}</span><span><b>${esc(m.nom)}</b><small>${esc(m.ustoz ? (m.sub || 'Ustoz darsi') : b.nom)} · ${topicPct(m)}% bajarildi</small></span></div>
  <div class="seg" role="tablist">${tabs.map(t => `<button role="tab" data-t="${t[0]}" class="${p[t[0]] ? 'dn' : ''}">${t[1]}</button>`).join('')}</div>
  <div id="tbody"></div>`);
  const show = t => { $$('.seg button').forEach(x => { x.classList.toggle('on', x.dataset.t === t); x.setAttribute('aria-selected', x.dataset.t === t); }); TB[t](m, $('#tbody')); };
  $('.seg').onclick = e => { const x = e.target.closest('button'); if (x) show(x.dataset.t); };
  show(tab || (p.video ? (p.xulosa ? (hasGame(m) && !p.oyin ? 'oyin' : (m.test.length ? 'test' : 'ai')) : 'xulosa') : 'video'));
};
const refreshSeg = id => { const p = prog(id); $$('.seg button').forEach(x => x.classList.toggle('dn', !!p[x.dataset.t])); };
const TB = {};
TB.video = (m, el) => {
  let media;
  if (m.yt) media = `<iframe class="yt" src="https://www.youtube-nocookie.com/embed/${esc(m.yt)}" title="${esc(m.nom)}" allow="accelerometer; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
  else if (m.video) media = `<video id="vid" controls preload="metadata" src="${esc(m.video)}"></video>`;
  else media = `<div class="ph"><span>🎬</span><b>Videodars tez orada</b><small>Hozircha ${m.ustoz ? 'dars matnini' : 'AI xulosani'} oʻqing.</small></div>`;
  el.innerHTML = `<div class="card">${media}<p class="mut small" style="margin:10px 0 0">${m.yt ? 'Ustoz biriktirgan videodars.' : m.video ? 'Namunaviy multfilm-videodars (69 soniya, subtitrli).' : ''}</p><button class="btn wide" style="margin-top:10px" id="vOk">${prog(m.id).video ? 'Koʻrildi ✓ — Davom etish' : 'Koʻrdim — +5 🪙'}</button></div>`;
  const v = $('#vid'); if (v) v.addEventListener('ended', () => { once(m.id, 'video', 5, 10, 'Video koʻrildi'); refreshSeg(m.id); });
  $('#vOk').onclick = () => { once(m.id, 'video', 5, 10, 'Video koʻrildi'); refreshSeg(m.id); $('.seg [data-t="xulosa"]').click(); };
};
TB.xulosa = (m, el) => {
  el.innerHTML = `<div class="card"><div class="head"><h3>${m.ustoz ? 'Dars matni' : 'AI xulosa'}</h3><span class="chip acc">${m.ustoz ? '🧑‍🏫 Ustoz' : '✨ AI'}</span></div>${m.xulosa.length ? `<ul class="sum">${m.xulosa.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '<p class="mut">Matn qoʻshilmagan.</p>'}${m.ustoz ? '' : '<p class="mut small">Xulosa mavzu matni asosida AI yordamida tayyorlangan va ustoz tomonidan tekshirilgan.</p>'}<button class="btn wide" id="xOk">${prog(m.id).xulosa ? 'Oʻqildi ✓ — Davom etish' : 'Oʻqidim — +5 🪙'}</button></div>`;
  $('#xOk').onclick = () => { once(m.id, 'xulosa', 5, 10, 'Matn oʻqildi'); refreshSeg(m.id); const nx = hasGame(m) ? 'oyin' : (m.test.length ? 'test' : 'ai'); $('.seg [data-t="' + nx + '"]').click(); };
};
TB.test = (m, el) => {
  const best = S.best[m.id], tk = tasksForSrc(srcOfTopic(m.id)).filter(t => !t.my);
  el.innerHTML = `<div class="card" style="text-align:center"><div style="font-size:46px">📝</div><h3>${esc(m.nom)} — test</h3><p class="mut">${m.test.length} ta savol · xato javobdan keyin maslahat beriladi</p>
  <div class="chips" style="justify-content:center"><span class="chip">${best != null ? '🏆 Eng yaxshi: ' + best + '%' : '✨ Yangi'}</span><span class="chip ok">+2 🪙 har bir toʻgʻri javob</span>${tk.length ? '<span class="chip ora">📋 Ustoz vazifasi</span>' : ''}</div>
  <button class="btn wide" style="margin-top:14px" data-go="#quiz/${m.id}">${best != null ? 'Qayta ishlash' : 'Testni boshlash'}</button></div>`;
};
TB.ai = (m, el) => { el.innerHTML = '<div class="card" id="aiBox"></div>'; aiBox($('#aiBox'), m); };
TB.oyin = (m, el) => {
  el.innerHTML = '';
  const done = () => { if (once(m.id, 'oyin', 10, 20, 'Topshiriq bajarildi')) dailyHit('game'); refreshSeg(m.id); };
  if (m.sort) el.appendChild(gameSort(m, done));
  if (m.order) el.appendChild(gameOrder(m, done));
  if (m.match) el.appendChild(gameMatch(m, done));
};
function card(html) { const d = document.createElement('div'); d.className = 'card'; d.innerHTML = html; return d; }
function gameSort(m, done) {
  const g = m.sort, c = card(`<div class="head"><h3>🗂 Saralash</h3><span class="chip ora">+10 🪙</span></div><p class="mut small" style="margin:0">Har bir soʻzni bosing, keyin kerakli guruhni bosing (yoki sudrab olib boring).</p>
   <div class="pool"></div><div class="zones">${g.zones.map(z => `<div class="zone" tabindex="0" data-z="${esc(z)}"><b>${esc(z)}</b></div>`).join('')}</div>
   <div style="display:flex;gap:8px;margin-top:10px"><button class="btn sm chk">Tekshirish</button><button class="btn ghost sm rst">Qaytadan</button></div><div class="fb"></div>`);
  const pool = $('.pool', c), fb = $('.fb', c); let sel = null;
  const init = () => { pool.innerHTML = shuffle(g.items.map((_, i) => i)).map(i => `<button class="tok" draggable="true" data-i="${i}">${esc(g.items[i][0])}</button>`).join(''); $$('.zone', c).forEach(z => $$('.tok', z).forEach(t => t.remove())); fb.className = 'fb'; sel = null; };
  const place = (t, z) => { t.classList.remove('sel', 'good', 'bad'); z.appendChild(t); sel = null; };
  c.addEventListener('click', e => {
    const t = e.target.closest('.tok');
    if (t) { if (sel && sel !== t && sel.parentElement !== t.parentElement) { place(sel, t.parentElement); return; } if (sel === t) { t.classList.remove('sel'); sel = null; } else { sel && sel.classList.remove('sel'); sel = t; t.classList.add('sel'); } return; }
    const z = e.target.closest('.zone,.pool'); if (z && sel) place(sel, z);
  });
  c.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.classList.contains('zone') && sel) place(sel, e.target); });
  c.addEventListener('dragstart', e => { const t = e.target.closest('.tok'); if (t) { sel = t; e.dataTransfer.setData('text/plain', t.dataset.i); } });
  c.addEventListener('dragover', e => { const z = e.target.closest('.zone,.pool'); if (z) { e.preventDefault(); z.classList.add('over'); } });
  c.addEventListener('dragleave', e => { const z = e.target.closest('.zone,.pool'); z && z.classList.remove('over'); });
  c.addEventListener('drop', e => { const z = e.target.closest('.zone,.pool'); if (z && sel) { e.preventDefault(); z.classList.remove('over'); place(sel, z); } });
  $('.chk', c).onclick = () => {
    const toks = $$('.zone .tok', c); fb.className = 'fb show';
    if (toks.length < g.items.length) { fb.textContent = 'Avval barcha soʻzlarni guruhlarga joylashtiring.'; return; }
    let ok = 0; toks.forEach(t => { const good = g.items[t.dataset.i][1] === t.parentElement.dataset.z; t.classList.toggle('good', good); t.classList.toggle('bad', !good); if (good) ok++; });
    if (ok === g.items.length) { fb.className = 'fb show ok'; fb.innerHTML = '<b>Ajoyib!</b> Hammasi toʻgʻri.'; done(); }
    else { fb.className = 'fb show bad'; fb.innerHTML = `<b>${ok} / ${g.items.length} toʻgʻri.</b> Qizil hoshiyali soʻzlarni boshqa guruhga koʻchiring.`; }
  };
  $('.rst', c).onclick = init; init();
  return c;
}
function gameMatch(m, done) {
  const c = card(`<div class="head"><h3>🔗 Juftini top</h3><span class="chip ora">+10 🪙</span></div><p class="mut small" style="margin:0">Chapdan tushunchani, oʻngdan uning maʼnosini tanlang.</p><div class="mcols"><div class="L"></div><div class="R"></div></div><div class="fb"></div>`);
  let s = null, ok = 0; const fb = $('.fb', c);
  $('.L', c).innerHTML = m.match.map((x, i) => `<button data-i="${i}">${esc(x[0])}</button>`).join('');
  $('.R', c).innerHTML = shuffle(m.match.map((_, i) => i)).map(i => `<button data-i="${i}">${esc(m.match[i][1])}</button>`).join('');
  $('.L', c).onclick = e => { const b = e.target.closest('button'); if (!b || b.classList.contains('ok')) return; $$('.L button', c).forEach(x => x.classList.remove('sel')); s = b; b.classList.add('sel'); };
  $('.R', c).onclick = e => {
    const b = e.target.closest('button'); if (!b || b.classList.contains('ok')) return; fb.className = 'fb show';
    if (!s) { fb.textContent = 'Avval chap ustundan tushunchani tanlang.'; return; }
    if (b.dataset.i === s.dataset.i) { b.classList.add('ok'); s.classList.add('ok'); s.classList.remove('sel'); s = null; ok++; fb.className = 'fb show ok'; fb.textContent = ok === m.match.length ? 'Barcha juftlar topildi!' : 'Toʻgʻri!'; if (ok === m.match.length) done(); }
    else { b.classList.add('no'); setTimeout(() => b.classList.remove('no'), 600); fb.className = 'fb show bad'; fb.textContent = 'Bu juft emas — yana urinib koʻring.'; }
  };
  return c;
}
function gameOrder(m, done) {
  const c = card(`<div class="head"><h3>🔢 Tartibga sol</h3><span class="chip ora">+10 🪙</span></div><p class="mut small" style="margin:0">Algoritm qadamlarini ↑ ↓ tugmalari bilan toʻgʻri tartibga keltiring.</p><div class="ord"></div><div style="display:flex;gap:8px;margin-top:10px"><button class="btn sm chk">Tekshirish</button></div><div class="fb"></div>`);
  let cur = shuffle(m.order.map((_, i) => i)); if (cur.every((v, i) => v === i)) cur.reverse();
  const box = $('.ord', c), fb = $('.fb', c);
  const draw = () => { box.innerHTML = cur.map((v, i) => `<div class="it"><b>${i + 1}.</b><span>${esc(m.order[v])}</span><button data-u="${i}" aria-label="Yuqoriga" ${i ? '' : 'disabled'}>↑</button><button data-d="${i}" aria-label="Pastga" ${i < cur.length - 1 ? '' : 'disabled'}>↓</button></div>`).join(''); };
  box.onclick = e => { const u = e.target.closest('[data-u]'), d = e.target.closest('[data-d]'); if (u) { const i = +u.dataset.u; [cur[i - 1], cur[i]] = [cur[i], cur[i - 1]]; } else if (d) { const i = +d.dataset.d; [cur[i + 1], cur[i]] = [cur[i], cur[i + 1]]; } else return; fb.className = 'fb'; draw(); };
  $('.chk', c).onclick = () => {
    let ok = 0; $$('.it', box).forEach((it, i) => { const g = cur[i] === i; it.classList.toggle('good', g); it.classList.toggle('bad', !g); if (g) ok++; });
    if (ok === cur.length) { fb.className = 'fb show ok'; fb.innerHTML = '<b>Zoʻr!</b> Algoritm toʻgʻri tartibda.'; done(); }
    else { fb.className = 'fb show bad'; fb.innerHTML = `<b>${ok} / ${cur.length} qadam oʻz joyida.</b><span class="hint">Oʻylab koʻring: qaysi ish boshqasidan oldin bajarilishi shart?</span>`; }
  };
  draw(); return c;
}
function aiBox(el, m) {
  const presets = (m && m.tutor) ? m.tutor : D.tutorUmumiy, hist = [];
  el.innerHTML = `<div class="head"><h3>🤖 AI-yordamchi Bola</h3><span class="chip acc">AI</span></div><p class="mut small" style="margin:0">Tayyor javob bermaydi — oʻylashga yordam beradi.${m ? ' Mavzu: «' + esc(m.nom) + '».' : ''}</p>
   <div class="qs">${presets.map((p, i) => `<button data-p="${i}">${esc(p[0])}</button>`).join('')}</div><div class="chat" aria-live="polite"></div>
   <form class="aiform" autocomplete="off"><input maxlength="500" placeholder="Savolingizni yozing… (parol yoki shaxsiy maʼlumot yozmang)" aria-label="AI-yordamchiga savol"><button class="btn sm" type="submit">Yuborish</button></form>`;
  const chat = $('.chat', el), inp = $('input', el), btn = $('button[type=submit]', el);
  const add = (cls, t) => { const d = document.createElement('div'); d.className = 'msg ' + cls; d.textContent = t; chat.appendChild(d); chat.scrollTop = chat.scrollHeight; return d; };
  async function ask(q) {
    add('me', q); hist.push({ role: 'user', content: q }); const w = add('ai wait', 'Bola oʻylayapti…'); btn.disabled = true;
    try {
      const r = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: hist.slice(-10), topic: m ? m.nom : '' }) });
      const j = await r.json().catch(() => ({})); if (!r.ok || !j.reply) throw new Error((j.error || 'javob yoʻq') + ' [HTTP ' + r.status + ']');
      w.textContent = j.reply; w.classList.remove('wait'); hist.push({ role: 'assistant', content: j.reply });
      if (!S.aiUsed) { S.aiUsed = true; reward(5, 10, 'AI-yordamchiga birinchi savol'); }
    } catch (err) { hist.pop(); w.classList.remove('wait'); w.textContent = 'Hozir AI-yordamchiga ulanib boʻlmadi. Tayyor savollardan foydalaning. (Sabab: ' + err.message + ')'; }
    finally { btn.disabled = false; }
  }
  $('.qs', el).onclick = e => { const b = e.target.closest('button'); if (!b) return; const p = presets[b.dataset.p]; if (p[1]) { add('me', p[0]); add('ai', p[1]); hist.push({ role: 'user', content: p[0] }, { role: 'assistant', content: p[1] }); } else ask(p[0]); };
  $('form', el).onsubmit = e => { e.preventDefault(); const q = inp.value.trim(); if (!q) return; inp.value = ''; ask(q); };
}

/* --- vazifalar (oʻquvchi) --- */
const srcOfTopic = id => MAV[id] && MAV[id].ustoz ? 'L:' + MAV[id].lid : 'T:' + id;
const tasksForSrc = src => TASKS.filter(t => t.src === src);
function taskRow(t) {
  const k = KIND[t.kind] || KIND.test, st_ = t.my ? `<span class="chip ok">✓ ${t.my.pct}%</span>` : overdue(t) ? '<span class="chip bad">muddati oʻtgan</span>' : '<span class="chip ora">yangi</span>';
  return `<button class="row" data-go="#vazifa/${t.id}"><span class="ic" style="background:var(--orabg)">${k[0]}</span><span class="tx"><b>${esc(t.title)}</b><small>${k[1]} · ${esc(taskSrcName(t.src))} · muddat: ${fmtDue(t.due)}</small></span>${st_}</button>`;
}
RS.vazifalar = () => {
  const pend = TASKS.filter(t => !t.my).sort((a, b) => (a.due || '9') < (b.due || '9') ? -1 : 1), done = TASKS.filter(t => t.my);
  V(`<div class="card head"><div><h2>Vazifalar</h2><p>Ustozingiz bergan darslar, testlar va nazorat ishlari</p></div><span class="chip acc">${esc(AUTH.clsNom)} sinf</span></div>
  <h2 class="sec">Bajarilishi kerak <span class="chip ${pend.length ? 'ora' : 'ok'}">${pend.length}</span></h2>${pend.map(taskRow).join('') || '<div class="notice">🎉<span>Hozircha bajarilmagan vazifa yoʻq.</span></div>'}
  ${done.length ? `<h2 class="sec">Bajarilgan <span class="chip ok">${done.length}</span></h2>${done.map(taskRow).join('')}` : ''}`);
  const snap = () => JSON.stringify(TASKS);
  let last = snap();
  const refresh = () => bootStudent().then(() => { taskDot(); const s = snap(); if (location.hash === '#vazifalar' && s !== last) { last = s; route(); } }).catch(() => {});
  refresh(); timers.push(setInterval(refresh, 15000));
};
RS.vazifa = id => {
  const t = TASKS.find(x => x.id === id); if (!t) { location.hash = '#vazifalar'; return; }
  const k = KIND[t.kind] || KIND.test, [sk, sv] = t.src.split(':');
  const topicId = sk === 'L' ? 'L' + sv : sk === 'T' ? sv : null;
  const go = t.kind === 'dars' && topicId && MAV[topicId] ? '#mavzu/' + topicId : '#quiz/task-' + t.id;
  V(`<button class="back" data-go="#vazifalar">‹ Vazifalar</button>
  <div class="card"><div><span class="chip ora">${k[0]} ${k[1]}</span><h2 style="margin-top:8px">${esc(t.title)}</h2><p class="mut" style="margin:4px 0 0">${esc(taskSrcName(t.src))}</p></div>
   ${t.note ? `<div class="notice" style="margin-top:12px">💬<span>${esc(t.note)}</span></div>` : ''}
   <div class="chips"><span class="chip ${overdue(t) && !t.my ? 'bad' : ''}">📅 Muddat: ${fmtDue(t.due)}</span><span class="chip">Berilgan: ${esc(t.created || '')}</span></div>
   ${t.my ? `<div class="fb show ok" style="margin-top:12px"><b>Bajarildi: ${t.my.score} / ${t.my.total} (${t.my.pct}%)</b> · ${esc(t.my.time)} · urinishlar: ${t.my.tries}<span class="hint">Natija ustozga yuborilgan. Qayta ishlashingiz mumkin — eng yaxshi natija saqlanadi.</span></div>` : ''}
   <p class="mut small" style="margin:12px 0 0">${t.kind === 'dars' ? 'Darsni oching: video va matnni koʻring, soʻng testni ishlang — natija ustozga avtomatik boradi.' : 'Testni boshlang — natija ustozga avtomatik yuboriladi.'}</p>
   <button class="btn wide" style="margin-top:12px" data-go="${go}">${t.my ? 'Qayta ishlash' : 'Boshlash'}</button></div>`);
};
async function submitTasks(list, score, total) {
  let ok = 0;
  for (const t of list) { try { const j = await api('submit', { task: t.id, score, total }); t.my = j.res; ok++; } catch (e) { toast('Natija yuborilmadi: ' + e.message); } }
  if (ok) toast('📋 Natija ustozga yuborildi');
  taskDot(); checkBadges(); return ok;
}

/* --- viktorina --- */
RS.viktorina = () => {
  V(`<div class="card head"><div><h2>Viktorina</h2><p>Mavzulashtirilgan testlar, baraban va tezkor oʻyinlar — bitta joyda</p></div></div>
  <div class="search"><input id="vs" placeholder="Mavzu yoki nom boʻyicha qidiring…" aria-label="Test qidirish"></div>
  <div id="vtop"><div class="vrow"><button class="vbanner" data-go="#baraban"><span class="tag">YANGI</span><b>Omad barabani</b><small>Aylantiring — tasodifiy savolga javob bering va tanga yuting</small><br><span class="cta">Aylantirish →</span><span class="big">🎡</span></button>
  <button class="vbanner or" data-go="#tezkor"><b>Tezkor raund · 60 soniya</b><small>Imkon qadar koʻp savolga javob bering${S.speed ? ' · rekord: ' + S.speed : ''}</small><br><span class="cta">Boshlash →</span><span class="big">⚡</span></button>
  <button class="vbanner gr" data-go="#quiz/aralash"><b>Aralash test</b><small>Barcha mavzulardan 10 ta tasodifiy savol</small><br><span class="cta">Boshlash →</span><span class="big">🎲</span></button></div>
  <h2 class="sec">Mavzu boʻyicha testlar</h2></div>
  <div id="vlist">${topics().filter(m => m.test.length).map(qcard).join('')}</div>`);
  $('#vs').oninput = e => { const q = e.target.value.trim().toLowerCase(); $('#vtop').hidden = !!q; $('#vlist').innerHTML = topics().filter(m => m.test.length && (!q || (m.nom + ' ' + BOL[m.bolim].nom).toLowerCase().includes(q))).map(qcard).join('') || '<p class="mut">Hech narsa topilmadi.</p>'; };
};
function qcard(m) { const best = S.best[m.id]; return `<button class="qcard" data-go="#quiz/${m.id}"><span class="em">${m.ic}</span><b>${esc(m.nom)} — test</b><small>${m.ustoz ? 'Ustoz' : 'InfoBola'} · ${esc(m.ustoz ? (m.sub || 'Ustoz darslari') : BOL[m.bolim].nom)}</small><div class="chips"><span class="chip">📝 ${m.test.length}</span><span class="chip">${best != null ? '⭐ ' + best + '%' : '✨ Yangi'}</span><span class="chip ok">Bepul</span></div></button>`; }
RS.quiz = arg => {
  let qs, title, back, tid = null, task = null, src = null;
  const ALL = allQ();
  if (arg === 'aralash') { qs = shuffle(ALL).slice(0, 10); title = 'Aralash test'; back = '#viktorina'; }
  else if (arg.startsWith('task-')) {
    task = TASKS.find(t => t.id === arg.slice(5)); if (!task) { location.hash = '#vazifalar'; return; }
    const [k, v] = task.src.split(':'); title = task.title; back = '#vazifa/' + task.id; tid = k === 'L' && MAV['L' + v] ? 'L' + v : k === 'T' && MAV[v] ? v : null;
    if (k === 'L') qs = (MAV['L' + v] || { test: [] }).test.slice(); else if (k === 'T') qs = (MAV[v] || { test: [] }).test.slice(); else qs = shuffle(ALL.filter(q => q.b === v)).slice(0, (BOL[v] ? BOL[v].mavzular.length : 5) * 2);
    qs = shuffle(qs); if (!qs.length) { V(`<button class="back" data-go="${back}">‹ Orqaga</button><div class="card">Bu vazifada savollar yoʻq.</div>`); return; }
  }
  else if (arg.startsWith('bolim-')) { const b = BOL[arg.slice(6)]; if (!b) return RS.viktorina(); qs = shuffle(ALL.filter(q => q.b === b.id)).slice(0, b.mavzular.length * 2); title = b.nom + ' — nazorat'; back = '#bolim/' + b.id; src = 'B:' + b.id; }
  else { const m = MAV[arg]; if (!m || !m.test.length) return RS.viktorina(); qs = shuffle(m.test); title = m.nom; back = '#mavzu/' + m.id; tid = m.id; src = srcOfTopic(m.id); }
  qs = qs.map(q => { const order = shuffle(q.o.map((_, i) => i)); return { q: q.q, h: q.h, o: order.map(i => q.o[i]), a: order.indexOf(q.a) }; });
  let i = 0, score = 0, combo = 0, tried = false, coins = 0, xp = 0; const wrong = [];
  $$('#tabs button').forEach(b => b.classList.remove('on'));
  const draw = () => {
    const q = qs[i];
    V(`<section class="quiz"><div class="qtop"><button class="qx" data-go="${back}" aria-label="Chiqish">✕</button><div class="bar"><i style="width:${i / qs.length * 100}%"></i></div><b>${i + 1}/${qs.length}</b></div>
     <div class="qmeta"><span>${task ? '📋 ' : ''}${esc(title)}</span><span>${combo >= 2 ? `<span class="combo">🔥 ×${combo} combo</span>` : '🪙 +' + coins}</span></div>
     <p class="qq">${esc(q.q)}</p><div class="opts">${q.o.map((o, k) => `<button class="opt" data-k="${k}"><i>${'ABCD'[k]}</i><span>${esc(o)}</span></button>`).join('')}</div>
     <div class="fb" id="qfb"></div><div class="qfoot"><button class="btn wide" id="qnx" hidden>${i < qs.length - 1 ? 'Keyingi savol' : 'Natijani koʻrish'}</button></div></section>`);
    tried = false;
    $('.opts').onclick = e => {
      const b = e.target.closest('.opt'); if (!b || b.disabled) return; const k = +b.dataset.k, f = $('#qfb');
      if (k === q.a) {
        b.classList.add('good'); $$('.opt').forEach(x => x.disabled = true);
        if (!tried) { score++; combo++; const c = 2 + (combo >= 3 ? 1 : 0); coins += c; xp += 10; S.coin += c; S.xp += 10; f.className = 'fb show ok'; f.innerHTML = `<b>Toʻgʻri!</b> +${c} 🪙${combo >= 3 ? ' (combo bonusi)' : ''}`; }
        else { xp += 4; S.xp += 4; f.className = 'fb show ok'; f.innerHTML = '<b>Toʻgʻri!</b> Ikkinchi urinishda: +4 ⭐'; }
        hud(); $('#qnx').hidden = false; $('#qnx').focus();
      } else {
        if (!tried) wrong.push(q.q); tried = true; combo = 0; b.classList.add('bad'); b.disabled = true;
        f.className = 'fb show bad'; f.innerHTML = `<b>Hali emas.</b><span class="hint">${esc(q.h || 'Mavzu matnini eslang.')} Yana urinib koʻring.</span>`;
      }
    };
    $('#qnx').onclick = () => { i++; i < qs.length ? draw() : finish(); };
  };
  const finish = () => {
    const pct = Math.round(score / qs.length * 100), stars = pct >= 100 ? 3 : pct >= 80 ? 2 : pct >= 50 ? 1 : 0, bonus = pct >= 80 ? 5 : 0;
    S.coin += bonus; coins += bonus; let rec = false;
    if (tid) { if (S.best[tid] == null || pct > S.best[tid]) { rec = S.best[tid] != null; S.best[tid] = pct; } prog(tid).test = true; }
    S.hist.unshift({ d: nowStr(), coin: coins, xp, why: 'Test: ' + title + ' (' + pct + '%)' }); S.hist = S.hist.slice(0, 60); active(); save(); hud();
    const targets = task ? [task] : (src ? tasksForSrc(src) : []);
    V(`<section class="res card"><div class="big">${['😕', '🙂', '😃', '🏆'][stars]}</div><div class="stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
     <div class="score">${score} / ${qs.length}</div><p class="mut" style="margin:0">Birinchi urinishda toʻgʻri javoblar · ${pct}%${rec ? ' · yangi rekord!' : ''}</p>
     <div class="chips" style="justify-content:center"><span class="chip ok">+${coins} 🪙</span><span class="chip acc">+${xp} ⭐</span>${bonus ? '<span class="chip ora">80%+ bonusi</span>' : ''}${targets.length ? '<span class="chip ora" id="sendst">📋 ustozga yuborilmoqda…</span>' : ''}</div>
     ${wrong.length ? `<div class="card" style="text-align:left;margin-top:14px"><b>Qayta koʻrib chiqing:</b><ul class="sum">${wrong.map(w => `<li>${esc(w)}</li>`).join('')}</ul></div>` : ''}
     <div class="stack" style="margin-top:16px"><button class="btn wide" data-go="#quiz/${esc(arg)}">Qayta ishlash</button><button class="btn ghost wide" data-go="${back}">Orqaga</button></div></section>`);
    if (targets.length) submitTasks(targets, score, qs.length).then(n => { const c = $('#sendst'); if (c) { c.textContent = n ? '📋 ustozga yuborildi ✓' : '📋 yuborilmadi'; c.className = 'chip ' + (n ? 'ok' : 'bad'); } });
    dailyHit('test'); checkBadges();
  };
  draw();
};
const WHEEL = D.bolimlar.map((b, i) => ({ b: b.id, ic: b.ic, v: [10, 15, 20, 15, 10][i], c: b.c1 })).concat([{ b: null, ic: '🎁', v: 30, c: '#1f2457' }]);
let rot = 0;
RS.baraban = () => {
  const n = WHEEL.length, a = 360 / n, ALL = allQ();
  const seg = WHEEL.map((s, i) => { const a0 = (i * a - 90) * Math.PI / 180, a1 = ((i + 1) * a - 90) * Math.PI / 180, am = ((i + .5) * a - 90) * Math.PI / 180;
    return `<path d="M0 0 L${(98 * Math.cos(a0)).toFixed(2)} ${(98 * Math.sin(a0)).toFixed(2)} A98 98 0 0 1 ${(98 * Math.cos(a1)).toFixed(2)} ${(98 * Math.sin(a1)).toFixed(2)} Z" fill="${s.c}" stroke="#fff" stroke-width="2"/><text x="${(64 * Math.cos(am)).toFixed(1)}" y="${(64 * Math.sin(am) - 4).toFixed(1)}" text-anchor="middle" font-size="22">${s.ic}</text><text x="${(64 * Math.cos(am)).toFixed(1)}" y="${(64 * Math.sin(am) + 16).toFixed(1)}" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">${s.b ? s.v + ' 🪙' : '×2'}</text>`; }).join('');
  V(`<button class="back" data-go="#viktorina">‹ Viktorina</button>
  <div class="card" style="text-align:center"><h2>Omad barabani</h2><p class="mut" style="margin:4px 0 0">Baraban qaysi boʻlimda toʻxtasa, shu boʻlimdan tasodifiy savol tushadi. 🎁 — ikki barobar mukofot!</p>
   <div class="wheel-w"><div class="pin"></div><svg viewBox="-100 -100 200 200" id="wh" style="transform:rotate(${rot}deg)">${seg}<circle r="15" fill="#fff" stroke="#1f2457" stroke-width="3"/></svg></div>
   <button class="btn ora wide" id="spin">🎡 Aylantirish</button><p class="mut small" style="margin:8px 0 0">Gʻalabalar: <b id="wins">${S.wins}</b></p></div><div id="wq"></div>`);
  let spinning = false;
  $('#spin').onclick = () => {
    if (spinning) return; spinning = true; $('#wq').innerHTML = ''; $('#spin').disabled = true;
    const k = Math.floor(Math.random() * n);
    rot += 360 * 5 + (((360 - (k * a + a / 2)) - (rot % 360)) % 360 + 360) % 360; $('#wh').style.transform = `rotate(${rot}deg)`;
    setTimeout(() => {
      spinning = false; if (!$('#spin')) return; $('#spin').disabled = false; dailyHit('wheel');
      const s = WHEEL[k], pool = s.b ? ALL.filter(q => q.b === s.b) : ALL, q0 = pick(pool), order = shuffle(q0.o.map((_, i) => i)), q = { q: q0.q, o: order.map(i => q0.o[i]), a: order.indexOf(q0.a) };
      $('#wq').innerHTML = `<div class="card" style="margin-top:10px"><div class="head"><span class="chip acc">${s.ic} ${s.b ? esc(BOL[s.b].nom) : 'Bonus ×2'}</span><span class="chip ok">${s.v} 🪙</span></div><p class="qq">${esc(q.q)}</p><div class="opts">${q.o.map((o, j) => `<button class="opt" data-k="${j}"><i>${'ABCD'[j]}</i><span>${esc(o)}</span></button>`).join('')}</div><div class="fb" id="wfb"></div></div>`;
      $('#wq .opts').onclick = e => {
        const b = e.target.closest('.opt'); if (!b || b.disabled) return; const ok = +b.dataset.k === q.a, f = $('#wfb');
        $$('#wq .opt').forEach(x => { x.disabled = true; if (+x.dataset.k === q.a) x.classList.add('good'); });
        if (ok) { S.wins++; $('#wins').textContent = S.wins; reward(s.v, 15, 'Barabanda gʻalaba'); f.className = 'fb show ok'; f.innerHTML = '<b>Gʻalaba!</b> Yana aylantirishingiz mumkin.'; }
        else { b.classList.add('bad'); f.className = 'fb show bad'; f.innerHTML = '<b>Bu safar omad kelmadi.</b> Toʻgʻri javob yashil bilan belgilandi — yana aylantiring!'; }
      };
      $('#wq .card').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 60 : 3300);
  };
};
RS.tezkor = () => {
  V(`<button class="back" data-go="#viktorina">‹ Viktorina</button>
  <div class="card" style="text-align:center"><div style="font-size:52px">⚡</div><h2>Tezkor raund</h2><p class="mut">60 soniya ichida imkon qadar koʻp savolga javob bering. Har bir toʻgʻri javob — 1 ball va 2 tanga. Xato javob vaqtni 3 soniyaga qisqartiradi.</p>
  <p>Sizning rekordingiz: <b>${S.speed}</b> ball</p><button class="btn ora wide" id="go">Boshlash</button></div>`);
  $('#go').onclick = () => {
    let left = 60, score = 0, qi = 0; const qs = shuffle(allQ());
    $$('#tabs button').forEach(b => b.classList.remove('on'));
    const draw = () => {
      const q0 = qs[qi % qs.length], order = shuffle(q0.o.map((_, i) => i)), q = { q: q0.q, o: order.map(i => q0.o[i]), a: order.indexOf(q0.a) };
      V(`<section class="quiz"><div class="qtop"><button class="qx" data-go="#viktorina" aria-label="Chiqish">✕</button><div class="bar"><i id="tb" style="width:${left / 60 * 100}%"></i></div><span class="timer" id="tm">${left}</span></div>
       <div class="qmeta"><span>Tezkor raund</span><span>Ball: <b>${score}</b></span></div><p class="qq">${esc(q.q)}</p>
       <div class="opts">${q.o.map((o, k) => `<button class="opt" data-k="${k}"><i>${'ABCD'[k]}</i><span>${esc(o)}</span></button>`).join('')}</div></section>`);
      $('.opts').onclick = e => {
        const b = e.target.closest('.opt'); if (!b || b.disabled) return; $$('.opt').forEach(x => x.disabled = true);
        if (+b.dataset.k === q.a) { b.classList.add('good'); score++; } else { b.classList.add('bad'); $$('.opt')[q.a].classList.add('good'); left = Math.max(0, left - 3); }
        qi++; setTimeout(() => { if (left > 0 && $('#tm')) draw(); }, 420);
      };
    };
    draw();
    timers.push(setInterval(() => {
      left--; const tm = $('#tm'), tb = $('#tb');
      if (tm) { tm.textContent = Math.max(0, left); tm.classList.toggle('low', left <= 10); } if (tb) tb.style.width = Math.max(0, left / 60 * 100) + '%';
      if (left <= 0) { stopTimers(); const rec = score > S.speed; if (rec) S.speed = score; reward(score * 2, score * 5, 'Tezkor raund: ' + score + ' ball', true); dailyHit('speed');
        V(`<section class="res card"><div class="big">${score >= 8 ? '🏆' : '⏱️'}</div><div class="score">${score} ball</div><p class="mut">${rec ? 'Yangi rekord!' : 'Rekord: ' + S.speed}</p><div class="chips" style="justify-content:center"><span class="chip ok">+${score * 2} 🪙</span><span class="chip acc">+${score * 5} ⭐</span></div><div class="stack" style="margin-top:16px"><button class="btn ora wide" data-go="#tezkor">Yana oʻynash</button><button class="btn ghost wide" data-go="#viktorina">Viktorinaga</button></div></section>`); }
    }, 1000));
  };
};

/* --- reyting --- */
let rkMode = 'st', rkCls = '', BOARD = null;
function lbRow(n, name, sub, pts, me) { return `<div class="row${me ? ' me' : ''}"><span class="rk ${n <= 3 ? 'g' + n : ''}">${n <= 3 ? ['🥇', '🥈', '🥉'][n - 1] : n}</span><span class="tx"><b>${esc(name)}</b><small>${esc(sub)}</small></span><span class="pts">${pts}</span></div>`; }
RS.reyting = () => {
  const me = AUTH.user.uid, list = (BOARD || []).map(o => o.uid === me ? Object.assign({}, o, { xp: S.xp }) : o);
  let rows;
  if (rkMode === 'st') rows = list.filter(o => !rkCls || o.cls === rkCls).map(o => [o.uid === me ? o.name + ' (siz)' : o.name, o.cls + ' sinf', o.xp, o.uid === me]);
  else { const agg = {}; list.forEach(o => { agg[o.cls] = (agg[o.cls] || 0) + o.xp; }); rows = Object.entries(agg).map(([c, v]) => [c + ' sinf', 'Informatika 5-sinf', v, c === AUTH.clsNom]); }
  rows.sort((a, b) => b[2] - a[2]);
  V(`<div class="card head"><div><h2>${rkMode === 'st' ? 'Oʻquvchilar' : 'Sinflar'} reytingi</h2><p>Testlar, baraban va tezkor raundda toʻplangan ⭐ XP boʻyicha</p></div></div>
  <div class="seg" style="margin-top:12px"><button data-m="st" class="${rkMode === 'st' ? 'on' : ''}">🎒 Oʻquvchilar</button><button data-m="cl" class="${rkMode === 'cl' ? 'on' : ''}">👥 Sinflar</button></div>
  ${rkMode === 'st' ? `<select id="rkc" aria-label="Sinf filtri"><option value="">Barcha sinflar</option>${[...new Set(list.map(o => o.cls))].sort().map(c => `<option ${rkCls === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select>` : ''}
  ${!S.xp ? '<div class="notice">🏆<span>Reytingda koʻtarilish uchun test ishlang yoki barabanni aylantiring</span><button class="btn sm" data-go="#viktorina">Mashq qilish</button></div>' : ''}
  <div class="lb" style="margin-top:12px">${BOARD ? (rows.map((r, i) => lbRow(i + 1, r[0], r[1], r[2], r[3])).join('') || '<p class="mut">Hali natijalar yoʻq.</p>') : '<p class="mut">Yuklanmoqda…</p>'}</div>`);
  $$('[data-m]').forEach(b => b.onclick = () => { rkMode = b.dataset.m; RS.reyting(); });
  if ($('#rkc')) $('#rkc').onchange = e => { rkCls = e.target.value; RS.reyting(); };
  if (!RS.reyting.busy) { RS.reyting.busy = true; api('board').then(j => { BOARD = j.list; if (location.hash === '#reyting') RS.reyting(); }).catch(() => {}).finally(() => setTimeout(() => { RS.reyting.busy = false; }, 5000)); }
};

/* --- profil --- */
RS.profil = () => {
  const lv = level(), p = S.xp % 200;
  const items = [['🏅', 'Nishonlar va sertifikatlar', S.badges.length + ' / ' + BADGES.length + ' ta olingan', 'data-go="#nishonlar"'], ['🪙', 'Tanga tarixi', 'Qachon va nima uchun tanga olingan', 'data-x="hist"'], ['💬', 'Fikr bildirish', 'Platforma haqida soʻrovnoma (3 daqiqa)', 'data-go="#fikr"'], ['📲', 'Bosh ekranga qoʻshish', 'InfoBola’ni bir bosishda oching', 'data-x="home"'], ['❓', 'Yordam kerakmi?', 'Platformadan qanday foydalanish', 'data-x="help"'], ['🚪', 'Chiqish', 'Hisobdan chiqish', 'data-x="out"']];
  V(`<div class="card prof"><span class="ava">${esc((AUTH.user.name || '?')[0].toUpperCase())}</span><span style="flex:1;min-width:0"><b style="font-size:18px">${esc(AUTH.user.name)}</b><br><span class="mut small">@${esc(AUTH.user.login)}</span> <span class="chip acc">Oʻquvchi · ${esc(AUTH.clsNom)}</span></span><span class="chip">${lv}-daraja</span></div>
  <div class="grid2" style="margin-top:10px"><div class="stat g"><div class="v">${S.coin} 🪙</div><span class="mut small">tanga</span></div><div class="stat c"><div class="v">${S.xp} ⭐</div><span class="mut small">${lv + 1}-darajagacha ${200 - p} XP</span><div class="bar" style="margin-top:6px;background:#fff"><i style="width:${p / 2}%"></i></div></div></div>
  <div style="margin-top:10px">${items.map(x => `<button class="row" ${x[3]}><span class="ic">${x[0]}</span><span class="tx"><b>${x[1]}</b><small>${x[2]}</small></span><span class="go">›</span></button>`).join('')}</div>`);
  $('#view').onclick = e => {
    const x = e.target.closest('[data-x]'); if (!x) return; const k = x.dataset.x;
    if (k === 'hist') openSheet('Tanga tarixi', S.hist.length ? '<div class="card"><table><tr><th>Vaqt</th><th>Nima uchun</th><th class="num">🪙</th><th class="num">⭐</th></tr>' + S.hist.map(h => `<tr><td class="small mut">${esc(h.d)}</td><td>${esc(h.why)}</td><td class="num">+${h.coin}</td><td class="num">+${h.xp}</td></tr>`).join('') + '</table></div>' : '<p class="mut">Hali tanga yoʻq. Test ishlang yoki barabanni aylantiring!</p>');
    if (k === 'home') { if (inTG && TG.addToHomeScreen) { try { TG.addToHomeScreen(); return; } catch (e) {} } openSheet('Bosh ekranga qoʻshish', '<div class="card stack"><p style="margin:0"><b>Android (Chrome):</b> ⋮ menyu → «Bosh ekranga qoʻshish».</p><p style="margin:0"><b>iPhone (Safari):</b> «Ulashish» → «Bosh ekranga».</p><p style="margin:0"><b>Kompyuter (Chrome):</b> manzil satridagi «Oʻrnatish» belgisi.</p></div>'); }
    if (k === 'help') openSheet('Yordam', '<div class="card stack"><p style="margin:0">📚 <b>Kutubxona</b> — boʻlim va mavzular, ustoz darslari: video, matn, oʻyin, test va AI-yordamchi.</p><p style="margin:0">📋 <b>Vazifalar</b> — ustoz bergan dars, test va nazorat ishlari. Natija ustozga avtomatik boradi.</p><p style="margin:0">⚡ <b>Viktorina</b> — mavzu testlari, omad barabani, tezkor raund va aralash test.</p><p style="margin:0">🏆 <b>Reyting</b> — XP boʻyicha oʻquvchilar va sinflar bellashuvi.</p></div>');
    if (k === 'out') { api('logout').catch(() => {}); logoutLocal(); toast('Hisobdan chiqdingiz'); }
  };
};
RS.nishonlar = () => {
  const certs = D.bolimlar.filter(b => S.badges.includes('cert-' + b.id));
  V(`<button class="back" data-go="#profil">‹ Profil</button>
  <div class="card head"><div><h2>Nishonlar va sertifikatlar</h2><p>Kunlik seriya: 🔥 ${streak()} kun · ${S.badges.length} ta nishon</p></div></div>
  <h2 class="sec">Nishonlar</h2><div class="badges">${BADGES.filter(b => !b[0].startsWith('cert')).map(([id, ic, t, d]) => `<div class="bdg ${S.badges.includes(id) ? '' : 'off'}"><i>${ic}</i>${esc(t)}<small>${esc(d)}</small></div>`).join('')}</div>
  <h2 class="sec">Sertifikatlar</h2>
  ${certs.length ? certs.map(b => `<div class="cert" style="margin-bottom:10px">📜<b>${esc(b.nom)}</b><span>boʻlimini muvaffaqiyatli tamomlagani uchun</span><br><b>${esc(AUTH.user.name)}</b><small class="mut">InfoBola · 5-sinf informatika</small></div>`).join('') : '<div class="card mut">Boʻlimdagi barcha mavzu testlarini 80% va undan yuqori natija bilan ishlang — sertifikat shu yerda paydo boʻladi.</div>'}
  <div class="stack" style="margin-top:10px">${D.bolimlar.map(b => { const ok = b.mavzular.filter(id => (S.best[id] || 0) >= 80).length; return `<div class="row"><span class="ic" style="background:${grad(b)}">${b.ic}</span><span class="tx"><b>${esc(b.nom)}</b><small>${ok} / ${b.mavzular.length} mavzu 80%+</small><div class="bar" style="margin-top:6px"><i style="width:${ok / b.mavzular.length * 100}%"></i></div></span></div>`; }).join('')}</div>`);
};
const enc = t => encodeURIComponent(String(t).trim()), dec = t => { try { return decodeURIComponent(t); } catch (e) { return t; } };
RS.fikr = () => {
  V(`<button class="back" data-go="#profil">‹ Profil</button>
  <div class="card head"><div><h2>Fikr bildirish</h2><p>Platformani sinab koʻrganingizdan keyin 3 daqiqa vaqt ajrating. 1 — umuman qoʻshilmayman, 5 — toʻliq qoʻshilaman.</p></div></div>
  <form class="card" id="fbF" style="margin-top:10px">
   ${D.survey.map((q, i) => `<div class="lk"><div>${i + 1}. ${esc(q)}</div><div class="sc" role="radiogroup" aria-label="${i + 1}-savol bahosi">${[1, 2, 3, 4, 5].map(v => `<label><input type="radio" name="q${i}" value="${v}"><span>${v}</span></label>`).join('')}</div></div>`).join('')}
   <div class="stack" style="margin-top:14px"><label>Sizga eng koʻp nima yoqdi?<textarea id="fbA1" maxlength="500"></textarea></label><label>Qanday kamchilik yoki qiyinchilikka duch keldingiz?<textarea id="fbA2" maxlength="500"></textarea></label><label>Platformani yaxshilash uchun taklifingiz<textarea id="fbA3" maxlength="500"></textarea></label>
   <button class="btn wide" type="submit">Yuborish</button><div class="fb" id="fbMsg"></div></div></form>`);
  $('#fbF').onsubmit = async e => {
    e.preventDefault(); const sc = D.survey.map((_, i) => { const r = $(`input[name="q${i}"]:checked`); return r ? +r.value : 0; }), m = $('#fbMsg');
    const miss = sc.map((v, i) => v ? 0 : i + 1).filter(Boolean); if (miss.length) { m.className = 'fb show bad'; m.textContent = 'Quyidagi savollarga baho bering: ' + miss.join(', '); return; }
    const code = ['IBFIKR1', enc(AUTH.user.name), enc('Oʻquvchi'), sc.join(','), enc($('#fbA1').value), enc($('#fbA2').value), enc($('#fbA3').value)].join(';');
    try { await api('fbsend', { fb: code }); m.className = 'fb show ok'; m.textContent = 'Rahmat! Javobingiz ustozga yuborildi.'; once('_fb', 'sent', 10, 10, 'Fikr uchun rahmat!'); $('#fbF button[type=submit]').disabled = true; }
    catch (err) { m.className = 'fb show bad'; m.textContent = err.message; }
  };
};

/* =====================================================================
   USTOZ KABINETI
   ===================================================================== */
let TD = null;
async function tload() { const j = await api('data'); TD = j; return j; }
const clsNom = code => code === 'all' ? 'Barcha sinflar' : ((TD && TD.classes.find(c => c.code === code)) || { nom: code }).nom;
const membersOf = cls => TD ? (cls === 'all' ? TD.classes.flatMap(c => c.members.map(m => Object.assign({ cls: c.code }, m))) : ((TD.classes.find(c => c.code === cls) || { members: [] }).members.map(m => Object.assign({ cls }, m)))) : [];
const avg = a => a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : 0;
const pctColor = v => v < 60 ? 'var(--bad)' : v < 75 ? 'var(--ora)' : 'var(--ok)';
function withData(render) {
  if (TD) render(); else V('<p class="mut">Yuklanmoqda…</p>');
  const h = location.hash;
  tload().then(() => { if (location.hash === h) render(); }).catch(err => { if (!TD) V(`<div class="fb show bad">Maʼlumot yuklanmadi: ${esc(err.message)}</div>`); });
}
function poll(render, ms = 6000) {
  let last = JSON.stringify(TD); const h = location.hash;
  timers.push(setInterval(() => {
    const ae = document.activeElement; if (ae && /INPUT|TEXTAREA|SELECT/.test(ae.tagName) || !$('#sheet').hidden) return;
    tload().then(() => { const s = JSON.stringify(TD); if (s !== last && location.hash === h) { last = s; render(); } }).catch(() => {});
  }, ms));
}

RT['t-bosh'] = () => {
  const draw = () => {
    if (!TD) return;
    const mem = TD.classes.flatMap(c => c.members.map(m => Object.assign({ cn: c.nom }, m))), dayAgo = Date.now() - 864e5, act = mem.filter(m => (m.seenTs || 0) > dayAgo).length;
    const res = TD.tasks.flatMap(t => t.res.map(r => Object.assign({ task: t.title }, r))).sort((a, b) => (b.ts || 0) - (a.ts || 0));
    V(`<div class="card head"><div><h2>Xush kelibsiz, ustoz!</h2><p>Sinflaringiz, darslaringiz va vazifalaringiz holati</p></div><span class="chip ok">● jonli</span></div>
    <div class="kpis">${[['🎓', TD.classes.length, 'sinf', '#t-sinflar'], ['🎒', mem.length, 'oʻquvchi', '#t-sinflar'], ['🟢', act, 'soʻnggi 24 soatda faol', '#t-stat'], ['📘', TD.lessons.length, 'ustoz darsi (+' + D.mavzular.length + ' tayyor)', '#t-darslar'], ['📋', TD.tasks.length, 'vazifa', '#t-vazifalar'], ['📊', res.length ? avg(res.map(r => r.pct)) + '%' : '—', 'oʻrtacha natija', '#t-stat']].map(k => `<button class="kpi" data-go="${k[3]}"><span>${k[0]}</span><b>${k[1]}</b><small>${k[2]}</small></button>`).join('')}</div>
    <div class="grid2" style="margin-top:12px"><button class="tile" data-go="#t-dars/new"><span style="font-size:24px">➕</span>Yangi dars<small>video, matn, test</small></button><button class="tile" data-go="#t-vazifa/new"><span style="font-size:24px">📋</span>Vazifa berish<small>dars, test yoki nazorat</small></button><button class="tile" data-go="#t-sinflar"><span style="font-size:24px">🎓</span>Sinflar<small>oʻquvchilarni boshqarish</small></button><button class="tile" data-go="#t-stat"><span style="font-size:24px">📊</span>Statistika<small>natijalar tahlili</small></button></div>
    <h2 class="sec">Soʻnggi natijalar</h2>
    ${res.length ? `<div class="card" style="overflow-x:auto"><table><tr><th>Oʻquvchi</th><th>Vazifa</th><th class="num">Natija</th><th>Vaqt</th></tr>${res.slice(0, 10).map(r => `<tr><td><b>${esc(r.name)}</b><div class="mut small">${esc(clsNom(r.cls))}</div></td><td>${esc(r.task)}</td><td class="num"><b style="color:${pctColor(r.pct)}">${r.pct}%</b><div class="mut small">${r.score}/${r.total}</div></td><td class="small mut">${esc(r.time)}</td></tr>`).join('')}</table></div>` : '<div class="notice">📭<span>Hali natijalar yoʻq. Vazifa bering — oʻquvchilar bajargach, shu yerda koʻrinadi.</span></div>'}
    <h2 class="sec">Soʻnggi faol oʻquvchilar</h2>
    ${mem.length ? mem.slice().sort((a, b) => (b.seenTs || 0) - (a.seenTs || 0)).slice(0, 6).map(m => `<div class="row"><span class="ic">🎒</span><span class="tx"><b>${esc(m.name)}</b><small>@${esc(m.login || '')} · ${esc(m.cn)} · ${esc(m.seen || '')}</small></span><span class="pts">${m.xp || 0} XP</span></div>`).join('') : '<div class="notice">👋<span>Hali oʻquvchilar yoʻq. Ular bosh sahifada «Roʻyxatdan oʻtish» orqali sinfini tanlab kiradi.</span></div>'}`);
  };
  withData(draw); poll(draw);
};

/* --- darslar --- */
RT['t-darslar'] = () => {
  const draw = () => {
    if (!TD) return;
    V(`<div class="card head"><div><h2>Darslar</h2><p>Oʻz darslaringizni qoʻshing — oʻquvchilar ularni «Kutubxona → Ustoz darslari»da koʻradi</p></div><button class="btn sm" data-go="#t-dars/new">+ Yangi dars</button></div>
    <h2 class="sec">Mening darslarim <span class="chip">${TD.lessons.length}</span></h2>
    ${TD.lessons.length ? TD.lessons.map(l => `<div class="row"><span class="ic">${esc(l.ic || '📘')}</span><span class="tx"><b>${esc(l.title)}</b><small>${esc(l.bolim)} · ${esc(clsNom(l.cls))} · ${l.test.length} savol${l.video ? ' · 🎬 video' : ''} · ${esc(l.updated || l.created)}</small></span><button class="btn ghost sm" data-go="#t-dars/${l.id}">Tahrirlash</button><button class="btn ghost sm" data-vz="L:${l.id}" title="Vazifa qilib berish">📋</button></div>`).join('') : '<div class="notice">📘<span>Hali dars qoʻshilmagan. «Yangi dars» tugmasini bosing.</span></div>'}
    <h2 class="sec">Tayyor darslar <span class="chip">${D.mavzular.length}</span></h2><p class="mut small" style="margin-top:-6px">Platformadagi tayyor mavzular. Ularni vazifa qilib berishingiz mumkin.</p>
    ${D.bolimlar.map(b => `<div class="card" style="padding:12px;margin-top:8px"><b>${b.ic} ${esc(b.nom)}</b>${b.mavzular.map(id => { const m = MAV[id]; return `<div class="row" style="margin-top:8px"><span class="ic">${m.ic}</span><span class="tx"><b>${esc(m.nom)}</b><small>${m.test.length} savol${m.video ? ' · 🎬 video' : ''}${hasGame(m) ? ' · 🎮 oʻyin' : ''}</small></span><button class="btn ghost sm" data-pv="${id}">Koʻrish</button><button class="btn ghost sm" data-vz="T:${id}" title="Vazifa qilib berish">📋</button></div>`; }).join('')}</div>`).join('')}`);
    $('#view').onclick = e => {
      const vz = e.target.closest('[data-vz]'); if (vz) { RT.preset = vz.dataset.vz; location.hash = '#t-vazifa/new'; return; }
      const pv = e.target.closest('[data-pv]'); if (pv) { const m = MAV[pv.dataset.pv]; openSheet(m.nom, `<div class="card"><h3>Xulosa</h3><ul class="sum">${m.xulosa.map(x => `<li>${esc(x)}</li>`).join('')}</ul><h3 style="margin-top:12px">Test savollari (${m.test.length})</h3><ol>${m.test.map(q => `<li>${esc(q.q)} <span class="mut small">— ${esc(q.o[q.a])}</span></li>`).join('')}</ol></div>`); }
    };
  };
  withData(draw);
};
const EMO = ['📘', '💻', '🌐', '🧩', '🧱', '🎨', '🔐', '📝', '🖥️', '🔎', '⚙️', '🧠'];
RT['t-dars'] = id => {
  let drawn = false;
  const draw = () => {
    if (!TD || drawn) return;
    const l = id === 'new' ? { id: '', title: '', ic: '📘', bolim: D.bolimlar[0].nom, cls: 'all', video: '', matn: [], test: [] } : TD.lessons.find(x => x.id === id);
    if (!l) { V('<button class="back" data-go="#t-darslar">‹ Darslar</button><div class="fb show bad">Dars topilmadi.</div>'); return; }
    drawn = true;
    let test = l.test.map(q => ({ q: q.q, o: q.o.concat(['', '', '', '']).slice(0, 4), a: q.a }));
    V(`<button class="back" data-go="#t-darslar">‹ Darslar</button>
    <form class="card stack" id="lf2"><h2>${l.id ? 'Darsni tahrirlash' : 'Yangi dars'}</h2>
     <label>Dars mavzusi<input id="lt" maxlength="120" required value="${esc(l.title)}" placeholder="Masalan: Kompyuter virusi va antivirus"></label>
     <div class="grid2"><label>Boʻlim<select id="lb">${D.bolimlar.map(b => b.nom).concat(['Ustoz darslari']).map(n => `<option ${n === l.bolim ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label>
      <label>Qaysi sinf uchun<select id="lc"><option value="all">Barcha sinflar</option>${TD.classes.map(c => `<option value="${c.code}" ${c.code === l.cls ? 'selected' : ''}>${esc(c.nom)}</option>`).join('')}</select></label></div>
     <div><b class="small">Belgi</b><div class="emo">${EMO.map(e => `<button type="button" data-e="${e}" class="${e === l.ic ? 'on' : ''}">${e}</button>`).join('')}</div></div>
     <label>YouTube videodars havolasi <span class="mut small">(ixtiyoriy)</span><input id="lv" value="${l.video ? 'https://youtu.be/' + esc(l.video) : ''}" placeholder="https://youtu.be/..."></label>
     <label>Dars matni <span class="mut small">(har bir qator — alohida band)</span><textarea id="lm" rows="7" placeholder="Asosiy tushunchalar, qoidalar, misollar…">${esc(l.matn.join('\n'))}</textarea></label>
     <div class="head"><h3 style="margin:0">Test savollari <span class="chip" id="qn">${test.length}</span></h3><button type="button" class="btn ghost sm" id="aiq">✨ AI bilan tuzish</button></div>
     <div id="qb"></div><button type="button" class="btn ghost wide" id="qadd">+ Savol qoʻshish</button>
     <div class="fb" id="lmsg"></div>
     <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" type="submit">💾 Saqlash</button><button type="button" class="btn ghost" data-go="#t-darslar">Bekor qilish</button>${l.id ? '<button type="button" class="btn ghost" id="ldel" style="color:var(--bad);margin-left:auto">🗑 Oʻchirish</button>' : ''}</div>
    </form>`);
    let ic = l.ic || '📘';
    $('.emo').onclick = e => { const b = e.target.closest('[data-e]'); if (!b) return; ic = b.dataset.e; $$('.emo button').forEach(x => x.classList.toggle('on', x === b)); };
    const readQ = () => { test = $$('.qitem').map(el => ({ q: $('.qq_', el).value, o: $$('.qo', el).map(x => x.value), a: +(($('input[type=radio]:checked', el) || { value: 0 }).value) })); };
    const drawQ = () => { $('#qn').textContent = test.length; $('#qb').innerHTML = test.map((q, i) => `<div class="qitem"><div class="head"><b>${i + 1}-savol</b><button type="button" class="btn ghost sm" data-qd="${i}" aria-label="Savolni oʻchirish">✕</button></div><input class="qq_" value="${esc(q.q)}" placeholder="Savol matni" aria-label="Savol matni">${[0, 1, 2, 3].map(k => `<label class="qopt"><input type="radio" name="qa${i}" value="${k}" ${q.a === k ? 'checked' : ''} aria-label="Toʻgʻri javob"><input class="qo" value="${esc(q.o[k] || '')}" placeholder="${'ABCD'[k]} variant${k < 2 ? '' : ' (ixtiyoriy)'}" aria-label="${'ABCD'[k]} variant"></label>`).join('')}<small class="mut">Toʻgʻri javob oldidagi doirachani belgilang.</small></div>`).join(''); };
    drawQ();
    $('#qadd').onclick = () => { readQ(); test.push({ q: '', o: ['', '', '', ''], a: 0 }); drawQ(); $$('.qq_').pop().focus(); };
    $('#qb').onclick = e => { const d = e.target.closest('[data-qd]'); if (!d) return; readQ(); test.splice(+d.dataset.qd, 1); drawQ(); };
    $('#aiq').onclick = async () => {
      const t = $('#lt').value.trim(), m = $('#lmsg'); if (!t) { m.className = 'fb show bad'; m.textContent = 'Avval dars mavzusini yozing.'; return; }
      readQ(); $('#aiq').disabled = true; m.className = 'fb show'; m.textContent = 'AI savollar tuzmoqda…';
      try {
        const r = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mode: 'testjson', topic: t, messages: [{ role: 'user', content: 'Mavzu: ' + t + '\nDars matni: ' + $('#lm').value.slice(0, 1500) }] }) });
        const j = await r.json().catch(() => ({})); if (!r.ok || !j.reply) throw new Error(j.error || 'javob yoʻq');
        const arr = JSON.parse((j.reply.match(/\[[\s\S]*\]/) || ['[]'])[0]).filter(x => x && x.q && Array.isArray(x.o) && x.o.length >= 2);
        if (!arr.length) throw new Error('AI javobini oʻqib boʻlmadi');
        arr.forEach(x => test.push({ q: String(x.q), o: x.o.map(String).concat(['', '', '', '']).slice(0, 4), a: Math.max(0, Math.min(3, +x.a || 0)) }));
        drawQ(); m.className = 'fb show ok'; m.textContent = arr.length + ' ta savol qoʻshildi. Tekshirib, kerak boʻlsa tahrirlang.';
      } catch (err) { m.className = 'fb show bad'; m.textContent = 'AI savol tuza olmadi: ' + err.message; } finally { $('#aiq').disabled = false; }
    };
    if ($('#ldel')) $('#ldel').onclick = () => openSheet('Darsni oʻchirish', `<div class="card stack"><p style="margin:0">«${esc(l.title)}» darsi oʻchiriladi.</p><button class="btn wide" style="background:var(--bad)" id="dy">Ha, oʻchirish</button></div>`, b => { $('#dy', b).onclick = async () => { await api('lessondel', { id: l.id }); closeSheet(); toast('Dars oʻchirildi'); await tload(); location.hash = '#t-darslar'; }; });
    $('#lf2').onsubmit = async e => {
      e.preventDefault(); readQ(); const m = $('#lmsg'), raw = $('#lv').value.trim();
      const vid = (raw.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/) || [])[1] || (/^[\w-]{11}$/.test(raw) ? raw : '');
      if (raw && !vid) { m.className = 'fb show bad'; m.textContent = 'YouTube havolasi notoʻgʻri.'; return; }
      const bad = test.findIndex(q => !q.q.trim() || q.o.filter(x => x.trim()).length < 2 || !q.o[q.a] || !q.o[q.a].trim());
      if (bad >= 0) { m.className = 'fb show bad'; m.textContent = (bad + 1) + '-savolni toʻldiring: savol matni, kamida 2 variant va belgilangan toʻgʻri javob.'; return; }
      const clean = test.map(q => { const opts = q.o.map((x, k) => ({ x: x.trim(), k })).filter(o => o.x); return { q: q.q.trim(), o: opts.map(o => o.x), a: opts.findIndex(o => o.k === q.a) }; });
      $('#lf2 button[type=submit]').disabled = true;
      try { await api('lessonsave', { lesson: { id: l.id, title: $('#lt').value, ic, bolim: $('#lb').value, cls: $('#lc').value, video: vid, matn: $('#lm').value.split('\n').map(s => s.trim()).filter(Boolean), test: clean } }); toast('Dars saqlandi — oʻquvchilarga koʻrinadi'); await tload(); location.hash = '#t-darslar'; }
      catch (err) { m.className = 'fb show bad'; m.textContent = err.message; $('#lf2 button[type=submit]').disabled = false; }
    };
  };
  withData(draw);
};

/* --- vazifalar --- */
function taskStats(t) { const mem = membersOf(t.cls), res = t.res.filter(r => mem.some(m => m.uid === r.uid)); return { total: mem.length, done: res.length, avg: avg(res.map(r => r.pct)), mem, res }; }
RT['t-vazifalar'] = () => {
  const draw = () => {
    if (!TD) return;
    V(`<div class="card head"><div><h2>Vazifalar va nazorat</h2><p>Dars, test yoki nazorat ishini sinfga bering va bajarilishini kuzating</p></div><button class="btn ora sm" data-go="#t-vazifa/new">+ Yangi vazifa</button></div>
    ${TD.tasks.length ? TD.tasks.map(t => { const s = taskStats(t), k = KIND[t.kind] || KIND.test; return `<button class="row" data-go="#t-vazifa/${t.id}" style="margin-top:8px"><span class="ic" style="background:var(--orabg)">${k[0]}</span><span class="tx"><b>${esc(t.title)}</b><small>${k[1]} · ${esc(taskSrcName(t.src))} · ${esc(clsNom(t.cls))} · muddat: ${fmtDue(t.due)}</small><div class="bar" style="margin-top:6px"><i style="width:${s.total ? s.done / s.total * 100 : 0}%"></i></div></span><span style="text-align:right;flex:none"><b>${s.done}/${s.total}</b><div class="mut small">${s.done ? 'oʻrt. ' + s.avg + '%' : 'bajarilmagan'}</div></span></button>`; }).join('') : '<div class="notice" style="margin-top:12px">📋<span>Hali vazifa berilmagan.</span><button class="btn sm" data-go="#t-vazifa/new">Vazifa berish</button></div>'}`);
  };
  withData(draw); poll(draw);
};
RT['t-vazifa'] = id => {
  if (id === 'new') {
    let drawn = false; const preset = RT.preset || ''; RT.preset = '';
    const draw = () => {
      if (!TD || drawn) return; drawn = true;
      const opt = (v, t) => `<option value="${v}" ${v === preset ? 'selected' : ''}>${esc(t)}</option>`;
      V(`<button class="back" data-go="#t-vazifalar">‹ Vazifalar</button>
      <form class="card stack" id="tf"><h2>Yangi vazifa</h2>
       <label>Vazifa turi<select id="tk"><option value="dars">📖 Darsni oʻrganish (video + matn + test)</option><option value="test" selected>📝 Test</option><option value="nazorat">🧪 Nazorat ishi</option></select></label>
       <label>Manba (dars yoki test)<select id="ts" required><option value="">— Tanlang —</option>
        ${TD.lessons.length ? `<optgroup label="Mening darslarim">${TD.lessons.map(l => opt('L:' + l.id, l.title + ' (' + l.test.length + ' savol)')).join('')}</optgroup>` : ''}
        <optgroup label="Tayyor mavzular">${D.mavzular.map(m => opt('T:' + m.id, m.nom + ' (' + m.test.length + ' savol)')).join('')}</optgroup>
        <optgroup label="Boʻlim boʻyicha nazorat">${D.bolimlar.map(b => opt('B:' + b.id, b.nom + ' — nazorat (' + b.mavzular.length * 2 + ' savol)')).join('')}</optgroup></select></label>
       <label>Vazifa nomi<input id="tt" maxlength="120" required placeholder="Masalan: 3-chorak nazorat ishi"></label>
       <div class="grid2"><label>Sinf<select id="tc"><option value="all">Barcha sinflar</option>${TD.classes.map(c => `<option value="${c.code}">${esc(c.nom)} (${c.members.length})</option>`).join('')}</select></label>
        <label>Muddat<input id="td" type="date" value="${dkey(new Date(Date.now() + 7 * 864e5))}" min="${dkey()}"></label></div>
       <label>Izoh oʻquvchilarga <span class="mut small">(ixtiyoriy)</span><textarea id="tn" maxlength="500" rows="3" placeholder="Masalan: videoni oxirigacha koʻring, testni diqqat bilan ishlang."></textarea></label>
       <button class="btn ora wide" type="submit">📋 Vazifani berish</button><div class="fb" id="tm2"></div></form>`);
      const autoTitle = () => { const v = $('#ts').value; if (v.startsWith('B:')) $('#tk').value = 'nazorat'; if (v && (!$('#tt').value || $('#tt').dataset.auto === '1')) { $('#tt').value = taskSrcName(v).replace(' — boʻlim nazorati', '') + ($('#tk').value === 'nazorat' ? ' — nazorat ishi' : ''); $('#tt').dataset.auto = '1'; } };
      $('#ts').onchange = autoTitle; $('#tk').onchange = autoTitle; $('#tt').oninput = e => { e.target.dataset.auto = ''; };
      if (preset) autoTitle();
      $('#tf').onsubmit = async e => { e.preventDefault(); const m = $('#tm2'); $('#tf button[type=submit]').disabled = true; try { const j = await api('tasksave', { task: { title: $('#tt').value, kind: $('#tk').value, src: $('#ts').value, cls: $('#tc').value, due: $('#td').value, note: $('#tn').value } }); toast('Vazifa berildi — oʻquvchilarda darhol koʻrinadi'); await tload(); location.hash = '#t-vazifa/' + j.task.id; } catch (err) { m.className = 'fb show bad'; m.textContent = err.message; $('#tf button[type=submit]').disabled = false; } };
    };
    withData(draw); return;
  }
  const draw = () => {
    if (!TD) return;
    const t = TD.tasks.find(x => x.id === id); if (!t) { V('<button class="back" data-go="#t-vazifalar">‹ Vazifalar</button><div class="fb show bad">Vazifa topilmadi.</div>'); return; }
    const s = taskStats(t), k = KIND[t.kind] || KIND.test, notDone = s.mem.filter(m => !s.res.some(r => r.uid === m.uid)), res = s.res.slice().sort((a, b) => b.pct - a.pct);
    V(`<button class="back" data-go="#t-vazifalar">‹ Vazifalar</button>
    <div class="card"><div class="head"><div><span class="chip ora">${k[0]} ${k[1]}</span><h2 style="margin-top:8px">${esc(t.title)}</h2><p>${esc(taskSrcName(t.src))} · ${esc(clsNom(t.cls))}</p></div><span class="chip ok">● jonli</span></div>
     ${t.note ? `<div class="notice" style="margin-top:10px">💬<span>${esc(t.note)}</span></div>` : ''}
     <div class="chips"><span class="chip">📅 Muddat: ${fmtDue(t.due)}</span><span class="chip">Berilgan: ${esc(t.created)}</span></div></div>
    <div class="kpis" style="margin-top:10px"><div class="kpi"><span>✅</span><b>${s.done}/${s.total}</b><small>bajardi</small></div><div class="kpi"><span>📊</span><b>${s.done ? s.avg + '%' : '—'}</b><small>oʻrtacha natija</small></div><div class="kpi"><span>🏆</span><b>${res.length ? res[0].pct + '%' : '—'}</b><small>eng yuqori</small></div><div class="kpi"><span>⏳</span><b>${notDone.length}</b><small>bajarmagan</small></div></div>
    <h2 class="sec">Natijalar</h2>
    ${res.length ? `<div class="card" style="overflow-x:auto"><table><tr><th>#</th><th>Oʻquvchi</th><th class="num">Ball</th><th class="num">%</th><th class="num">Urinish</th><th>Vaqt</th></tr>${res.map((r, i) => `<tr><td>${i + 1}</td><td><b>${esc(r.name)}</b><div class="mut small">${esc(clsNom(r.cls))}</div></td><td class="num">${r.score}/${r.total}</td><td class="num"><b style="color:${pctColor(r.pct)}">${r.pct}%</b></td><td class="num">${r.tries || 1}</td><td class="small mut">${esc(r.time)}</td></tr>`).join('')}</table></div>` : '<div class="notice">⏳<span>Hali hech kim bajarmagan.</span></div>'}
    ${notDone.length ? `<h2 class="sec">Bajarmaganlar <span class="chip bad">${notDone.length}</span></h2><div class="card">${notDone.map(m => `<span class="chip" style="margin:3px">${esc(m.name)}</span>`).join('')}</div>` : ''}
    <button class="btn ghost" id="tdel" style="color:var(--bad);margin-top:14px">🗑 Vazifani oʻchirish</button>`);
    $('#tdel').onclick = () => openSheet('Vazifani oʻchirish', `<div class="card stack"><p style="margin:0">«${esc(t.title)}» vazifasi va uning barcha natijalari oʻchiriladi.</p><button class="btn wide" style="background:var(--bad)" id="dy">Ha, oʻchirish</button></div>`, b => { $('#dy', b).onclick = async () => { await api('taskdel', { id: t.id }); closeSheet(); toast('Vazifa oʻchirildi'); await tload(); location.hash = '#t-vazifalar'; }; });
  };
  withData(draw); poll(draw, 5000);
};

/* --- sinflar --- */
const TOPEN = {};
RT['t-sinflar'] = () => {
  const draw = () => {
    if (!TD) return;
    const base = location.origin + location.pathname;
    V(`<div class="card head"><div><h2>Sinflar va oʻquvchilar</h2><p>Oʻquvchilar roʻyxatdan oʻtishda sinfini tanlaydi va shu yerda darhol paydo boʻladi</p></div><span class="chip ok">● jonli</span></div>
    <form class="aiform" id="nc"><input id="ncn" maxlength="12" placeholder="Yangi sinf nomi, masalan 5-B" aria-label="Yangi sinf nomi"><button class="btn sm">+ Sinf qoʻshish</button></form><div class="fb" id="ncm"></div>
    ${TD.classes.map(c => `<div class="card" style="padding:12px;margin-top:10px"><div class="row" style="border:0;padding:0;cursor:pointer" data-tog="${c.code}"><span class="ic">🎓</span><span class="tx"><b>${esc(c.nom)}</b><small>👥 ${c.members.length} oʻquvchi · oʻrtacha test natijasi: ${c.members.some(m => m.tests) ? avg(c.members.filter(m => m.tests).map(m => m.avg)) + '%' : '—'}</small></span><a class="btn ghost sm" target="_blank" rel="noopener" href="https://t.me/share/url?url=${encodeURIComponent(base + '?cls=' + c.code + '#royxat')}&text=${encodeURIComponent('InfoBola: roʻyxatdan oʻting va «' + c.nom + '» sinfini tanlang!')}">Ulashish</a><span class="go">${TOPEN[c.code] ? '▾' : '›'}</span></div>
      ${TOPEN[c.code] ? (c.members.length ? `<div style="overflow-x:auto"><table style="margin-top:8px"><tr><th>#</th><th>Oʻquvchi</th><th class="num">XP</th><th class="num">Testlar</th><th class="num">Oʻrt.</th><th>Faollik</th><th></th></tr>${c.members.map((m, i) => `<tr><td>${i + 1}</td><td><b>${esc(m.name)}</b><div class="mut small">@${esc(m.login || '')}</div></td><td class="num"><b>${m.xp || 0}</b></td><td class="num">${m.tests || 0}</td><td class="num">${m.tests ? m.avg + '%' : '—'}</td><td class="small mut">${esc(m.seen || '')}</td><td class="num" style="white-space:nowrap"><button class="btn ghost sm" data-pw="${m.uid}" data-n="${esc(m.name)}" title="Parolni tiklash">🔑</button> <button class="btn ghost sm" data-del="${m.uid}" data-n="${esc(m.name)}" title="Oʻchirish">✕</button></td></tr>`).join('')}</table></div>` : '<p class="mut small" style="margin:8px 0 0">Hali oʻquvchilar yoʻq. «Ulashish» orqali roʻyxatdan oʻtish havolasini yuboring.</p>') : ''}</div>`).join('')}`);
    $('#view').onclick = e => {
      const t = e.target.closest('[data-tog]'); if (t && !e.target.closest('a')) { TOPEN[t.dataset.tog] = !TOPEN[t.dataset.tog]; draw(); return; }
      const pw = e.target.closest('[data-pw]'); if (pw) openSheet('Parolni tiklash', `<form class="card stack" id="pf"><p style="margin:0"><b>${esc(pw.dataset.n)}</b> uchun yangi parol:</p><input id="np" minlength="6" required autocomplete="off" value="${Math.random().toString(36).slice(2, 8)}" aria-label="Yangi parol"><button class="btn wide">Saqlash</button><div class="fb" id="pm"></div><p class="mut small" style="margin:0">Yangi parolni oʻquvchiga ayting.</p></form>`, b => { $('#pf', b).onsubmit = async ev => { ev.preventDefault(); const m = $('#pm', b); try { await api('studentpass', { uid: pw.dataset.pw, password: $('#np', b).value }); m.className = 'fb show ok'; m.textContent = 'Parol oʻzgartirildi: ' + $('#np', b).value; } catch (err) { m.className = 'fb show bad'; m.textContent = err.message; } }; });
      const del = e.target.closest('[data-del]'); if (del) openSheet('Oʻquvchini oʻchirish', `<div class="card stack"><p style="margin:0"><b>${esc(del.dataset.n)}</b> hisobi va natijalari oʻchiriladi. Bu amalni qaytarib boʻlmaydi.</p><button class="btn wide" style="background:var(--bad)" id="dy">Ha, oʻchirish</button></div>`, b => { $('#dy', b).onclick = async () => { await api('studentdel', { uid: del.dataset.del }); closeSheet(); toast('Oʻquvchi oʻchirildi'); await tload(); draw(); }; });
    };
    $('#nc').onsubmit = async e => { e.preventDefault(); const n = $('#ncn').value.trim(); if (!n) return; try { const j = await api('classadd', { nom: n }); toast(j.nom + ' sinfi yaratildi'); $('#ncn').value = ''; await tload(); draw(); } catch (err) { const m = $('#ncm'); m.className = 'fb show bad'; m.textContent = err.message; } };
  };
  withData(draw); poll(draw);
};

/* --- statistika --- */
RT['t-stat'] = () => {
  const draw = () => {
    if (!TD) return;
    const mem = TD.classes.flatMap(c => c.members.map(m => Object.assign({ cn: c.nom }, m)));
    const tasks = TD.tasks.map(t => Object.assign({ s: taskStats(t) }, t)), allRes = tasks.flatMap(t => t.s.res);
    V(`<div class="card head"><div><h2>Statistika</h2><p>Sinflar, vazifalar va oʻquvchilar natijalari</p></div><span class="chip ok">● jonli</span></div>
    <div class="kpis" style="margin-top:10px"><div class="kpi"><span>🎒</span><b>${mem.length}</b><small>oʻquvchi</small></div><div class="kpi"><span>📋</span><b>${allRes.length}</b><small>topshirilgan vazifa</small></div><div class="kpi"><span>📊</span><b>${allRes.length ? avg(allRes.map(r => r.pct)) + '%' : '—'}</b><small>vazifalar oʻrtachasi</small></div><div class="kpi"><span>⭐</span><b>${mem.length ? avg(mem.map(m => m.xp || 0)) : '—'}</b><small>oʻrtacha XP</small></div></div>
    <h2 class="sec">Sinflar kesimida</h2>
    <div class="card" style="overflow-x:auto"><table><tr><th>Sinf</th><th class="num">Oʻquvchi</th><th class="num">Vazifa bajarilishi</th><th class="num">Oʻrt. natija</th><th class="num">Oʻrt. XP</th></tr>${TD.classes.map(c => { const ts = tasks.filter(t => t.cls === 'all' || t.cls === c.code), exp = ts.length * c.members.length, rs = ts.flatMap(t => t.s.res.filter(r => r.cls === c.code)); return `<tr><td><b>${esc(c.nom)}</b></td><td class="num">${c.members.length}</td><td class="num">${exp ? Math.round(rs.length / exp * 100) + '%' : '—'}</td><td class="num">${rs.length ? `<b style="color:${pctColor(avg(rs.map(r => r.pct)))}">${avg(rs.map(r => r.pct))}%</b>` : '—'}</td><td class="num">${c.members.length ? avg(c.members.map(m => m.xp || 0)) : '—'}</td></tr>`; }).join('')}</table></div>
    <h2 class="sec">Vazifalar kesimida</h2>
    ${tasks.length ? `<div class="card">${tasks.map(t => `<div class="srow"><div class="head"><b>${esc(t.title)}</b><span class="mut small">${t.s.done}/${t.s.total} · ${t.s.done ? t.s.avg + '%' : '—'}</span></div><div class="sbar"><i style="width:${t.s.total ? t.s.done / t.s.total * 100 : 0}%;background:var(--acc)"></i></div><div class="sbar"><i style="width:${t.s.avg}%;background:${pctColor(t.s.avg)}"></i></div></div>`).join('')}<p class="mut small" style="margin:8px 0 0"><span style="color:var(--acc)">■</span> bajarilish ulushi · <span style="color:var(--ok)">■</span> oʻrtacha natija</p></div>` : '<div class="notice">📋<span>Vazifalar yoʻq.</span></div>'}
    <h2 class="sec">Eng faol oʻquvchilar</h2>
    ${mem.length ? `<div class="lb">${mem.slice().sort((a, b) => (b.xp || 0) - (a.xp || 0)).slice(0, 10).map((m, i) => lbRow(i + 1, m.name, m.cn + ' · testlar: ' + (m.tests || 0) + (m.tests ? ' · oʻrt. ' + m.avg + '%' : ''), (m.xp || 0) + ' XP', false)).join('')}</div>` : '<div class="notice">🎒<span>Oʻquvchilar yoʻq.</span></div>'}
    ${mem.some(m => m.tests && m.avg < 60) ? `<h2 class="sec">Eʼtibor talab qiladi <span class="chip bad">60% dan past</span></h2><div class="card">${mem.filter(m => m.tests && m.avg < 60).map(m => `<span class="chip bad" style="margin:3px">${esc(m.name)} · ${m.avg}%</span>`).join('')}</div>` : ''}
    <h2 class="sec">💬 Test sinovi: foydalanuvchilar fikri</h2><div class="card" id="fbRes"><p class="mut">Yuklanmoqda…</p></div>`);
    api('fblist').then(j => renderFb(j.list)).catch(() => { const el = $('#fbRes'); if (el) el.innerHTML = '<p class="mut">Fikrlar yuklanmadi.</p>'; });
  };
  withData(draw);
};
const f1 = x => x.toFixed(1).replace('.', ',');
function parseCode(line) { const p = String(line).trim().split(';'); if (p[0] !== 'IBFIKR1' || p.length < 7) return null; const sc = p[3].split(',').map(Number); if (sc.length !== D.survey.length || sc.some(v => !(v >= 1 && v <= 5))) return null; return { name: dec(p[1]) || 'Anonim', role: dec(p[2]), sc, a: [dec(p[4]), dec(p[5]), dec(p[6])] }; }
function renderFb(list) {
  const el = $('#fbRes'); if (!el) return; const rs = list.map(parseCode).filter(Boolean);
  if (!rs.length) { el.innerHTML = '<p class="mut" style="margin:0">Hali javoblar yoʻq. Oʻquvchilar «Profil → Fikr bildirish» orqali yuboradi.</p>'; return; }
  const av = D.survey.map((_, i) => rs.reduce((a, r) => a + r.sc[i], 0) / rs.length), all = av.reduce((a, b) => a + b, 0) / av.length;
  el.innerHTML = `<p style="margin-top:0"><b>Javoblar soni: ${rs.length}</b> · umumiy oʻrtacha: <b>${f1(all)} / 5</b></p><div style="overflow-x:auto"><table><tr><th>Fikr</th><th class="num">Oʻrtacha</th></tr>${D.survey.map((q, i) => `<tr><td>${i + 1}. ${esc(q)}</td><td class="num"><b>${f1(av[i])}</b></td></tr>`).join('')}</table></div>
   <details style="margin-top:10px"><summary><b>Izohlar (${rs.length})</b></summary>${rs.map(r => `<div class="card" style="margin-top:8px"><b>${esc(r.name)}</b><div><b>Yoqdi:</b> ${esc(r.a[0] || '—')}</div><div><b>Kamchilik:</b> ${esc(r.a[1] || '—')}</div><div><b>Taklif:</b> ${esc(r.a[2] || '—')}</div></div>`).join('')}</details>
   <div style="display:flex;gap:8px;margin-top:10px"><button class="btn ghost sm" id="fbCopy">Natijani nusxalash</button><button class="btn ghost sm" id="fbClr">Tozalash</button></div>`;
  $('#fbCopy').onclick = async () => { const t = 'InfoBola test sinovi natijalari\nJavoblar soni: ' + rs.length + '; umumiy oʻrtacha: ' + f1(all) + '/5\n' + D.survey.map((q, i) => `${i + 1}. ${q} — ${rs.map(r => r.sc[i]).join(', ')} (oʻrtacha ${f1(av[i])})`).join('\n') + '\n\n' + rs.map(r => `${r.name}\nYoqdi: ${r.a[0] || '—'}\nKamchilik: ${r.a[1] || '—'}\nTaklif: ${r.a[2] || '—'}`).join('\n\n'); try { await navigator.clipboard.writeText(t); toast('Natija nusxalandi'); } catch (e) { openSheet('Natija', `<pre class="code">${esc(t)}</pre>`); } };
  $('#fbClr').onclick = () => openSheet('Fikrlarni tozalash', '<div class="card stack"><p style="margin:0">Barcha fikr-mulohazalar oʻchiriladi.</p><button class="btn wide" style="background:var(--bad)" id="dy">Ha, tozalash</button></div>', b => { $('#dy', b).onclick = async () => { await api('fbclear'); closeSheet(); renderFb([]); }; });
}
const AFLD = [['name', 'Ism-familiya', '👤'], ['lavozim', 'Lavozim', '🏷️'], ['school', 'Maktab / taʼlim muassasasi', '🏫'], ['email', 'Elektron pochta', '✉️'], ['phone', 'Telefon', '📞']];
function authorLoad(h) {
  if (authorLoad.busy) return; authorLoad.busy = 1;
  api('author').then(j => { const ch = JSON.stringify(j.author) !== JSON.stringify(AUTH.author); AUTH.author = j.author; AUTH.user.name = j.author.name; st.set('ib3-auth', AUTH); if (ch && location.hash === h) RT[h.slice(1)](); }).catch(() => {}).finally(() => { authorLoad.busy = 0; });
}
const authorA = () => AUTH.author || { name: AUTH.user.name || 'Administrator' };
const initials = nm => nm.split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
RT['t-muallif'] = () => {
  authorLoad('#t-muallif');
  const A = authorA(), nm = A.name || 'Administrator';
  const val = (k, v) => !v ? '<span class="mut">— kiritilmagan</span>' : k === 'email' ? `<a href="mailto:${esc(v)}">${esc(v)}</a>` : k === 'phone' ? `<a href="tel:${esc(v.replace(/[^+\d]/g, ''))}">${esc(v)}</a>` : esc(v);
  V(`<div class="card head"><div><h2>Platforma muallifi</h2><p>Muallif va administrator haqida maʼlumot</p></div><button class="btn sm ghost" data-x="edit">✏️ Tahrirlash</button></div>
  <div class="card prof" style="margin-top:10px"><span class="ava">${esc(initials(nm))}</span><span style="flex:1"><b style="font-size:18px">${esc(nm)}</b><br><span class="chip acc">👑 Muallif va administrator</span></span></div>
  <div class="card" style="margin-top:10px">
   ${AFLD.slice(1).map(([k, l, ic]) => `<div class="arow"><span>${ic}</span><span class="mut small">${l}</span><b>${val(k, A[k])}</b></div>`).join('')}</div>
  <div class="card" style="margin-top:10px"><h3 style="margin:0 0 6px">Administrator huquqlari</h3><p class="mut small" style="margin:0">Sinflar yaratish, darslar qoʻshish, vazifa va nazorat berish, oʻquvchilar hisobini boshqarish (parolni tiklash, oʻchirish) hamda barcha statistikani koʻrish.</p></div>
  <p class="mut small" style="text-align:center">Bu maʼlumotlar bosh sahifadagi «Ustozlar uchun» boʻlimida ham koʻrsatiladi.</p>`);
  $('#view').onclick = e => {
    const x = e.target.closest('[data-x]'); if (!x || x.dataset.x !== 'edit') return;
    openSheet('Muallif maʼlumotlari', `<form class="card stack" id="af">${AFLD.map(([k, l]) => `<label class="small">${l}<input name="${k}" value="${esc(A[k] || '')}" ${k === 'email' ? 'type="email"' : k === 'phone' ? 'type="tel" placeholder="+998 90 123 45 67"' : ''}></label>`).join('')}<button class="btn wide">Saqlash</button></form>`, el => {
      el.querySelector('#af').onsubmit = async ev => { ev.preventDefault(); const d = Object.fromEntries(new FormData(ev.target));
        try { const j = await api('profsave', d); AUTH.author = j.author; AUTH.user.name = j.author.name; st.set('ib3-auth', AUTH); $('#sheet').hidden = true; toast('Saqlandi'); RT['t-muallif'](); } catch (e) { toast(e.message); } };
    });
  };
};
RT['t-profil'] = () => {
  authorLoad('#t-profil');
  const nm = authorA().name || 'Administrator';
  V(`<div class="card prof"><span class="ava">${esc(initials(nm))}</span><span style="flex:1"><b style="font-size:18px">${esc(nm)}</b><br><span class="mut small">@${esc(AUTH.user.login)}</span> <span class="chip acc">👑 Administrator</span> <span class="chip">Ustoz</span></span></div>
  <div style="margin-top:10px">
   <button class="row" data-go="#t-muallif"><span class="ic">👑</span><span class="tx"><b>Platforma muallifi</b><small>Muallif, maktab, telefon va elektron pochta</small></span><span class="go">›</span></button>
   <button class="row" data-x="help"><span class="ic">❓</span><span class="tx"><b>Qoʻllanma</b><small>Ustoz kabinetidan qanday foydalanish</small></span><span class="go">›</span></button>
   <button class="row" data-x="pass"><span class="ic">🔑</span><span class="tx"><b>Parolni oʻzgartirish</b><small>Ustoz hisobi maʼlumotlari</small></span><span class="go">›</span></button>
   <button class="row" data-x="out"><span class="ic">🚪</span><span class="tx"><b>Chiqish</b><small>Hisobdan chiqish</small></span><span class="go">›</span></button></div>`);
  $('#view').onclick = e => {
    const x = e.target.closest('[data-x]'); if (!x) return;
    if (x.dataset.x === 'help') openSheet('Ustoz qoʻllanmasi', '<div class="card stack"><p style="margin:0">🎓 <b>Sinflar</b> — sinf yarating va «Ulashish» orqali roʻyxatdan oʻtish havolasini oʻquvchilarga yuboring. Ular roʻyxatdan oʻtishda sinfni tanlaydi.</p><p style="margin:0">📘 <b>Darslar</b> — mavzu, YouTube video, dars matni va test savollarini kiriting (AI yordamida ham tuzish mumkin).</p><p style="margin:0">📋 <b>Vazifalar</b> — oʻz darsingiz, tayyor mavzu yoki boʻlim nazoratini sinfga muddat bilan bering.</p><p style="margin:0">📊 <b>Statistika</b> — bajarilish, oʻrtacha natijalar, faol va eʼtibor talab qiladigan oʻquvchilar, fikr-mulohazalar.</p></div>');
    if (x.dataset.x === 'pass') openSheet('Parolni oʻzgartirish', '<div class="card stack"><p style="margin:0">Ustoz hisobi xavfsizlik uchun server sozlamalarida saqlanadi. Parolni oʻzgartirish: Vercel → Settings → Environment Variables → <b>TEACHER_PASSWORD</b> (xohlasangiz <b>TEACHER_LOGIN</b> ham) qiymatini kiriting va Redeploy qiling.</p></div>');
    if (x.dataset.x === 'out') { api('logout').catch(() => {}); logoutLocal(); toast('Hisobdan chiqdingiz'); }
  };
};

/* ---------- ishga tushirish ---------- */
window.IB = { D, get S() { return S; }, get AUTH() { return AUTH; } };
route();
ready.then(async () => {
  if (!AUTH) { if (/^#(kirish|royxat)$/.test(location.hash)) route(); return; }
  try {
    if (AUTH.role === 'st') { await bootStudent(); active(); save(); } else await tload();
    if (!/^#(quiz|tezkor|t-dars|t-vazifa\/new)/.test(location.hash)) route(); else { shellFor = null; renderShell(); shellFor = AUTH.role; }
    checkBadges();
  } catch (e) {}
});
})();
