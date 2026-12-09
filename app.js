// InfoBola 2.0 — 5-sinf informatika platformasi mantiqi
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.floor(Math.random() * a.length)];
const st = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};

/* ---------- Telegram Mini App ---------- */
const TG = window.Telegram && window.Telegram.WebApp;
const inTG = !!(TG && TG.initData);
if (inTG) { try { TG.ready(); TG.expand(); } catch (e) {} }
const tgUser = inTG && TG.initDataUnsafe ? TG.initDataUnsafe.user : null;
const startParam = (inTG && TG.initDataUnsafe && TG.initDataUnsafe.start_param) || new URLSearchParams(location.search).get('startapp') || '';
const startCode = (/(?:class|sinf)[-_]?([A-Za-z0-9]{6})/.exec(startParam) || [])[1] || '';

/* ---------- maʼlumotlar ---------- */
const MAV = Object.fromEntries(D.mavzular.map(m => [m.id, m]));
const BOL = Object.fromEntries(D.bolimlar.map(b => [b.id, b]));
const ALLQ = D.mavzular.flatMap(m => m.test.map(q => ({ ...q, t: m.id, b: m.bolim })));
const DEF = { role: null, name: '', coin: 0, xp: 0, days: [], best: {}, prog: {}, badges: [], hist: [], wins: 0, speed: 0, last: null, video: {}, cls: null, daily: null, aiUsed: false, classes: null };
let S = Object.assign({}, DEF, st.get('ib2', {}));
let ONLINE = false;
const save = () => { st.set('ib2', S); syncSoon(); };
if (!S.uid) { S.uid = Math.random().toString(36).slice(2, 10) + Date.now().toString(36); st.set('ib2', S); }
async function api(action, data = {}) {
  const r = await fetch('/api/db', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ action, uid: S.uid, pass: S.pass || '' }, data)) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.ok) throw new Error(j.error || ('Server xatosi (HTTP ' + r.status + ')'));
  return j;
}
const ready = fetch('/api/db', { cache: 'no-store' }).then(r => r.json()).then(j => { ONLINE = !!(j && j.db); }).catch(() => {});
function syncSoon() {
  if (!ONLINE || S.role !== 'st') return;
  clearTimeout(syncSoon.t);
  syncSoon.t = setTimeout(() => { const b = Object.values(S.best); api('sync', { name: S.name, xp: S.xp, coin: S.coin, tests: b.length, avg: b.length ? Math.round(b.reduce((a, c) => a + c, 0) / b.length) : 0 }).catch(() => {}); }, 1200);
}
async function refreshMe() { if (!ONLINE || S.role !== 'st') return; try { const j = await api('me'); S.clsInfo = j.status ? { status: j.status, code: j.code, nom: j.nom } : null; st.set('ib2', S); } catch (e) {} }
const dkey = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const nowStr = () => { const d = new Date(); return String(d.getDate()).padStart(2, '0') + '.' + String(d.getMonth() + 1).padStart(2, '0') + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
function streak() { let n = 0; const d = new Date(); while (S.days.includes(dkey(d))) { n++; d.setDate(d.getDate() - 1); } return n; }
function active() { const k = dkey(); if (!S.days.includes(k)) { S.days.push(k); S.days = S.days.slice(-90); } }
const level = () => Math.floor(S.xp / 200) + 1;
const prog = id => (S.prog[id] = S.prog[id] || {});

function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('show'), 2200); }
function hud() { $('#hCoin').textContent = S.coin; $('#hXp').textContent = S.xp; $('#hFire').textContent = streak(); }
function reward(coin, xp, why, quiet) {
  active(); S.coin += coin; S.xp += xp;
  if (coin || xp) { S.hist.unshift({ d: nowStr(), coin, xp, why }); S.hist = S.hist.slice(0, 60); }
  save(); hud();
  if (!quiet && (coin || xp)) toast((coin ? '+' + coin + ' 🪙  ' : '') + (xp ? '+' + xp + ' ⭐  ' : '') + why);
  checkBadges();
}
function once(id, key, coin, xp, why) { const p = prog(id); if (p[key]) return false; p[key] = true; reward(coin, xp, why); return true; }

/* ---------- nishonlar ---------- */
const BADGES = [
  ['first', '🎯', 'Birinchi qadam', 'Birinchi testni yakunlang', () => Object.keys(S.best).length > 0],
  ['alo', '🏅', 'Aʼlochi', 'Biror testni 100% ishlang', () => Object.values(S.best).some(v => v >= 100)],
  ['wheel', '🎡', 'Baraban ustasi', 'Barabanda 3 marta yuting', () => S.wins >= 3],
  ['speed', '⚡', 'Chaqmoq', 'Tezkor raundda 8 va undan koʻp ball', () => S.speed >= 8],
  ['ai', '🤖', 'AI doʻsti', 'AI-yordamchiga savol bering', () => !!S.aiUsed],
  ['streak3', '🔥', '3 kunlik seriya', '3 kun ketma-ket kiring', () => streak() >= 3],
  ['coin100', '💰', 'Tanga yigʻuvchi', '100 tanga toʻplang', () => S.coin >= 100],
  ['lvl3', '🚀', '3-daraja', '400 XP toʻplang', () => S.xp >= 400],
  ...D.bolimlar.map(b => ['cert-' + b.id, '📜', b.nom, 'Boʻlimdagi barcha testlarni 80%+ ishlang', () => b.mavzular.every(id => (S.best[id] || 0) >= 80)])
];
function checkBadges() {
  let d = 0;
  BADGES.forEach(([id, ic, t, , f]) => { if (!S.badges.includes(id) && f()) { S.badges.push(id); save(); const msg = (id.startsWith('cert') ? '📜 Sertifikat: ' : ic + ' Yangi nishon: ') + t; setTimeout(() => toast(msg), 2300 + d); d += 2300; } });
}

/* ---------- kunlik vazifa ---------- */
const DAILY = [['test', '1 ta testni yakunlang', '#viktorina'], ['wheel', 'Omad barabanini aylantiring', '#baraban'], ['speed', 'Tezkor raundda qatnashing', '#tezkor'], ['game', '1 ta topshiriq-oʻyinni bajaring', '#kutubxona']];
function daily() { const k = dkey(); const i = (+k.replace(/-/g, '')) % DAILY.length; if (!S.daily || S.daily.d !== k) S.daily = { d: k, done: false }; return { kind: DAILY[i][0], t: DAILY[i][1], go: DAILY[i][2], done: S.daily.done }; }
function dailyHit(kind) { const t = daily(); if (!t.done && t.kind === kind) { S.daily.done = true; reward(20, 20, 'Kunlik vazifa bajarildi!'); } }

/* ---------- oyna (sheet) ---------- */
function openSheet(title, html, after) { $('#sheetT').textContent = title; $('#sheetB').innerHTML = html; $('#sheet').hidden = false; after && after($('#sheetB')); }
function closeSheet() { $('#sheet').hidden = true; $('#sheetB').innerHTML = ''; }
$('#sheetX').onclick = closeSheet;
$('#sheet').addEventListener('click', e => { if (e.target.id === 'sheet') closeSheet(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#sheet').hidden) closeSheet(); });

/* ---------- marshrutlash ---------- */
const R = {};
let timers = [];
const stopTimers = () => { timers.forEach(clearInterval); timers = []; };
const V = html => { $('#view').innerHTML = html + '<footer class="ft">InfoBola · 5-sinf informatika · prototip</footer>'; };
const TABOF = { bolim: 'kutubxona', mavzu: 'kutubxona', quiz: 'viktorina', baraban: 'viktorina', tezkor: 'viktorina', fikr: 'profil', nishonlar: 'profil', ustoz: 'sinflar' };
function route() {
  closeSheet(); stopTimers(); $('#view').onclick = null;
  const app = $('.app');
  if (!S.role) { app.classList.add('bare'); return R.kirish(); }
  app.classList.remove('bare');
  const [v, arg] = location.hash.slice(1).split('/');
  (R[v] || R.asosiy)(arg ? decodeURIComponent(arg) : '');
  const tab = TABOF[v] || (R[v] ? v : 'asosiy');
  $$('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.go === '#' + tab));
  scrollTo(0, 0); hud();
}
addEventListener('hashchange', route);
document.addEventListener('click', e => {
  const g = e.target.closest('[data-go]');
  if (g) { e.preventDefault(); const h = g.dataset.go; if (location.hash === h) route(); else location.hash = h; return; }
  const s = e.target.closest('[data-story]');
  if (s) { const k = s.dataset.story; if (k === 'news') newsSheet(); else if (k === 'ai') aiSheet(); }
});

/* ---------- kirish ---------- */
R.kirish = () => {
  let role = 'st';
  $('#view').innerHTML = `<section class="welcome">
   <span class="logo">IB</span>
   <h1>InfoBola</h1>
   <p class="lead">5-sinf informatika: darslar, testlar, viktorinalar va oʻyinlar bir joyda</p>
   <div class="roles"><button class="role on" data-r="st"><span>🎒</span>Oʻquvchi<small>Dars, test va oʻyinlar</small></button><button class="role" data-r="te"><span>🧑‍🏫</span>Ustoz<small>Sinf va natijalar</small></button></div>
   <form class="card stack" id="kf">
    <label>Ismingiz<input id="kName" maxlength="30" required autocomplete="off" value="${esc(S.name || (tgUser && tgUser.first_name) || '')}"></label>
    <label id="kCodeL">Sinf kodi <span class="mut small">(ixtiyoriy, keyin ham kiritish mumkin)</span><input id="kCode" maxlength="6" autocomplete="off" placeholder="Masalan: BOLA5A" value="${esc(startCode)}" style="text-transform:uppercase"></label>
    <label id="kPassL" hidden>Ustoz kirish kodi<input id="kPass" maxlength="20" autocomplete="off" placeholder="Ustoz kodi"></label>
    <button class="btn wide" type="submit">Boshlash</button>
    <div class="fb" id="kMsg"></div>
   </form>
   <p class="mut small" style="text-align:center">Namunaviy sinf kodi — <b>BOLA5A</b>. Ustoz kodini administrator beradi.</p>
  </section>`;
  $$('.role').forEach(b => b.onclick = () => { role = b.dataset.r; $$('.role').forEach(x => x.classList.toggle('on', x === b)); $('#kCodeL').hidden = role !== 'st'; $('#kPassL').hidden = role !== 'te'; });
  $('#kf').onsubmit = async e => {
    e.preventDefault(); const n = $('#kName').value.trim(), m = $('#kMsg'), btn = $('#kf button[type=submit]');
    if (!n) return;
    btn.disabled = true; await ready; btn.disabled = false;
    if (role === 'te') {
      const pass = $('#kPass').value.trim();
      if (ONLINE) { try { await api('tlogin', { pass }); } catch (err) { m.className = 'fb show bad'; m.textContent = err.message; return; } }
      else if (pass.toUpperCase() !== 'USTOZ') { m.className = 'fb show bad'; m.textContent = 'Kirish kodi notoʻgʻri. Prototipda: USTOZ'; return; }
      S.pass = pass;
    } else {
      const c = $('#kCode').value.trim().toUpperCase();
      S.role = 'st'; S.name = n;
      if (c && !(await joinAny(c, n, m))) { S.role = null; return; }
    }
    S.role = role; S.name = n; active(); save(); location.hash = '#asosiy'; route();
    toast('Xush kelibsiz, ' + n + '!');
  };
};

/* ---------- sinf soʻrovlari (oʻquvchi → ustoz) ---------- */
function teacherClasses() { if (!S.classes) S.classes = [{ nom: '5-A', code: 'BOLA5A', n: 26 }]; return S.classes; }
function knownCodes() { return ['BOLA5A'].concat((st.get('ib2', {}).classes || []).map(c => c.code)); }
function joinClass(code, name, msgEl) {
  if (code.length !== 6) { msgEl.className = 'fb show bad'; msgEl.textContent = 'Sinf kodi 6 ta belgidan iborat boʻlishi kerak.'; return false; }
  if (!knownCodes().includes(code)) { msgEl.className = 'fb show bad'; msgEl.textContent = 'Bunday sinf topilmadi. Kodni ustozingizdan qayta soʻrang (prototipda: BOLA5A).'; return false; }
  const reqs = st.get('ib-reqs', []), id = Date.now();
  reqs.push({ id, name, code, time: 'bugun, ' + nowStr().slice(6), status: 'pending' });
  st.set('ib-reqs', reqs); S.cls = { code, id }; save(); return true;
}
function myReq() {
  if (ONLINE) return S.clsInfo || null;
  if (!S.cls) return null; const r = st.get('ib-reqs', []).find(x => x.id === S.cls.id); return r ? Object.assign({}, r, { nom: clsName(r.code) }) : null;
}
async function joinAny(code, name, msgEl) {
  if (!ONLINE) return joinClass(code, name, msgEl);
  if (code.length !== 6) { msgEl.className = 'fb show bad'; msgEl.textContent = 'Sinf kodi 6 ta belgidan iborat boʻlishi kerak.'; return false; }
  try { const j = await api('join', { name, code }); S.clsInfo = { status: 'pending', code, nom: j.nom }; st.set('ib2', S); return true; }
  catch (err) { msgEl.className = 'fb show bad'; msgEl.textContent = err.message; return false; }
}
function clsName(code) { const c = (st.get('ib2', {}).classes || [{ nom: '5-A', code: 'BOLA5A' }]).find(x => x.code === code); return c ? c.nom : (code === 'BOLA5A' ? '5-A' : code); }

/* ---------- ASOSIY ---------- */
R.asosiy = () => {
  const t = daily(), te = S.role === 'te';
  const stories = [['📰', 'Yangiliklar', 'data-story="news"'], ['📚', 'Kutubxona', 'data-go="#kutubxona"'], ['🎡', 'Baraban', 'data-go="#baraban"'], ['⚡', 'Tezkor raund', 'data-go="#tezkor"'], ['🤖', 'AI-yordamchi', 'data-story="ai"']];
  if (te) stories.push(['🛠️', 'Ustoz paneli', 'data-go="#ustoz"']);
  let cls = '';
  if (te) cls = (ONLINE ? (S.tcls || []).map(c => ({ nom: c.nom, n: c.members.length })) : teacherClasses()).map(c => `<button class="tile" data-go="#sinflar">${esc(c.nom)}<small>${c.n} aʼzo</small></button>`).join('') + '<button class="tile dash" data-go="#sinflar"><span>+</span>Sinf qoʻshish</button>';
  else { const r = myReq(); cls = r ? `<button class="tile" data-go="#sinflar">${esc(r.nom)}<small>${r.status === 'approved' ? 'Aʼzosiz ✓' : r.status === 'pending' ? 'Tasdiqlash kutilmoqda' : 'Rad etildi'}</small></button>` : ''; cls += `<button class="tile dash" data-go="#sinflar"><span>+</span>${r ? 'Sinfni koʻrish' : 'Sinfga qoʻshilish'}</button>`; }
  const last = S.last && MAV[S.last];
  const nT = D.mavzular.length, nDone = D.mavzular.filter(m => S.best[m.id] != null).length;
  V(`<section class="stories">${stories.map(s => `<button class="story" ${s[2]}><span class="ring"><i>${s[0]}</i></span><small>${s[1]}</small></button>`).join('')}</section>
  <button class="banner${t.done ? ' done' : ''}" data-go="${t.go}"><span class="bi">${t.done ? '✅' : '🎁'}</span><span><b>Kunlik vazifa: ${esc(t.t)}</b><small>${t.done ? 'Bajarildi! Ertaga yangi vazifa' : '+20 tanga · +20 XP · bugun tugaydi'}</small></span><span class="ar">→</span></button>
  <h2 class="sec">${te ? 'Sinflarim' : 'Mening sinfim'}</h2><div class="grid2">${cls}</div>
  <h2 class="sec">Saqlangan fanlar</h2>
  <div class="grid2"><button class="tile" data-go="#kutubxona"><span style="color:var(--acc)">&lt;/&gt; Informatika</span><small>5-sinf · ${nDone}/${nT} mavzu</small></button><div class="tile dash" style="color:var(--mut)"><span>+</span>Fan qoʻshish<small>tez orada</small></div></div>
  ${last ? `<h2 class="sec">Davom ettirish</h2>${topicRow(last)}` : ''}
  <h2 class="sec">Tayyor darslar <a href="#kutubxona" data-go="#kutubxona">Barchasi ›</a></h2>
  <div class="carousel">${D.mavzular.map(cover).join('')}</div>
  <button class="banner alt" data-go="#sinflar"><span class="bi">📋</span><span><b>Imtihonlarim</b><small>${te ? 'Sinfga biriktirilgan imtihonlar' : 'Ustoz biriktirgan imtihonlar'}</small></span><span class="ar">→</span></button>`);
};
function grad(b) { return `linear-gradient(135deg,${b.c1},${b.c2})`; }
function cover(m) { const b = BOL[m.bolim]; return `<button class="cover" data-go="#mavzu/${m.id}"><div class="img" style="background:${grad(b)}"><span>${m.ic}</span><b>${esc(m.nom)}</b></div><div class="cap"><i style="background:${b.c1}"></i><span class="bn">${esc(b.nom)}</span><em>5-sinf</em></div></button>`; }
function topicPct(m) { const p = S.prog[m.id] || {}; const parts = ['video', 'xulosa', 'test'].concat(hasGame(m) ? ['oyin'] : []); return Math.round(parts.filter(k => p[k]).length / parts.length * 100); }
function hasGame(m) { return !!(m.sort || m.match || m.order); }
function topicRow(m) { const best = S.best[m.id]; return `<button class="row" data-go="#mavzu/${m.id}"><span class="ic">${m.ic}</span><span class="tx"><b>${esc(m.nom)}</b><small>${best != null ? 'Test: ' + best + '%' : 'Test hali ishlanmagan'} · ${topicPct(m)}% bajarildi</small><div class="bar" style="margin-top:6px"><i style="width:${topicPct(m)}%"></i></div></span><span class="go">›</span></button>`; }

function newsSheet() { openSheet('Yangiliklar', D.yangiliklar.map(n => `<div class="row"><span class="ic">${n[0]}</span><span class="tx"><b>${esc(n[1])}</b><small>${esc(n[2])}</small></span></div>`).join('')); }
function aiSheet() { openSheet('AI-yordamchi Bola', '<div id="aiBox"></div>', b => aiBox($('#aiBox', b), null)); }

/* ---------- KUTUBXONA ---------- */
R.kutubxona = () => {
  V(`<div class="card head"><div><h2>Kutubxona</h2><p>Boʻlimni tanlang va mavzularga oʻting</p></div><span class="chip acc">5-sinf</span></div>
  <div class="search"><input id="ks" placeholder="Mavzu nomi boʻyicha qidiring…" aria-label="Mavzu qidirish"></div>
  <div id="kres"></div>
  <div class="grid2" id="kgrid">${D.bolimlar.map(b => { const ms = b.mavzular.map(id => MAV[id]); const pct = Math.round(ms.reduce((a, m) => a + topicPct(m), 0) / ms.length); return `<button class="bol" data-go="#bolim/${b.id}"><span class="ic" style="background:${grad(b)}">${b.ic}</span>${esc(b.nom)}<small>${ms.length} mavzu</small><div class="bar"><i style="width:${pct}%"></i></div></button>`; }).join('')}</div>`);
  $('#ks').oninput = e => { const q = e.target.value.trim().toLowerCase(); $('#kgrid').hidden = !!q; $('#kres').innerHTML = q ? (D.mavzular.filter(m => m.nom.toLowerCase().includes(q)).map(topicRow).join('') || '<p class="mut">Hech narsa topilmadi.</p>') : ''; };
};
R.bolim = id => {
  const b = BOL[id] || D.bolimlar[0];
  V(`<button class="back" data-go="#kutubxona">‹ Kutubxona</button>
  <div class="hero" style="background:${grad(b)}"><span class="em">${b.ic}</span><span><b>${esc(b.nom)}</b><small>${b.mavzular.length} mavzu · 5-sinf informatika</small></span></div>
  <h2 class="sec">Mavzular</h2>${b.mavzular.map(i => topicRow(MAV[i])).join('')}
  <button class="vbanner gr" style="margin-top:14px" data-go="#quiz/bolim-${b.id}"><b>Boʻlim boʻyicha nazorat testi</b><small>${b.mavzular.length * 2} ta tasodifiy savol</small><span class="cta">Boshlash →</span><span class="big">📝</span></button>`);
};

/* ---------- MAVZU ---------- */
R.mavzu = (id, tab) => {
  const m = MAV[id]; if (!m) return R.kutubxona();
  const b = BOL[m.bolim]; S.last = id; save();
  const tabs = [['video', '▶ Video'], ['xulosa', 'AI xulosa']].concat(hasGame(m) ? [['oyin', '🎮 Oʻyin']] : []).concat([['test', '📝 Test'], ['ai', '🤖 Bola']]);
  const p = prog(id);
  V(`<button class="back" data-go="#bolim/${b.id}">‹ ${esc(b.nom)}</button>
  <div class="hero" style="background:${grad(b)}"><span class="em">${m.ic}</span><span><b>${esc(m.nom)}</b><small>${esc(b.nom)} · ${topicPct(m)}% bajarildi</small></span></div>
  <div class="seg" role="tablist">${tabs.map(t => `<button role="tab" data-t="${t[0]}" class="${p[t[0]] ? 'dn' : ''}">${t[1]}</button>`).join('')}</div>
  <div id="tbody"></div>`);
  const show = t => { $$('.seg button').forEach(x => { x.classList.toggle('on', x.dataset.t === t); x.setAttribute('aria-selected', x.dataset.t === t); }); T[t](m, $('#tbody')); };
  $('.seg').onclick = e => { const x = e.target.closest('button'); if (x) show(x.dataset.t); };
  show(tab || (p.video ? (p.xulosa ? (hasGame(m) && !p.oyin ? 'oyin' : 'test') : 'xulosa') : 'video'));
};
const refreshSeg = id => { const p = prog(id); $$('.seg button').forEach(x => x.classList.toggle('dn', !!p[x.dataset.t])); };
const T = {};
function ytId(u) { const m = /(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/.exec(u || ''); return m ? m[1] : (/^[\w-]{11}$/.test(u || '') ? u : ''); }
T.video = (m, el) => {
  const yt = S.video[m.id] || st.get('ib-video', {})[m.id];
  let media;
  if (yt) media = `<iframe class="yt" src="https://www.youtube-nocookie.com/embed/${esc(yt)}" title="${esc(m.nom)}" allow="accelerometer; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
  else if (m.video) media = `<video id="vid" controls preload="metadata" src="${esc(m.video)}"></video>`;
  else media = `<div class="ph"><span>🎬</span><b>Videodars tez orada</b><small>Ustoz YouTube havolasini «Ustoz paneli»da biriktiradi. Hozircha AI xulosani oʻqing.</small></div>`;
  el.innerHTML = `<div class="card">${media}<p class="mut small" style="margin:10px 0 0">${m.video && !yt ? 'Namunaviy multfilm-videodars (69 soniya, subtitrli).' : yt ? 'Ustoz biriktirgan videodars.' : ''}</p><button class="btn wide" style="margin-top:10px" id="vOk">${prog(m.id).video ? 'Koʻrildi ✓ — Xulosaga oʻtish' : 'Koʻrdim — +5 🪙'}</button></div>`;
  const v = $('#vid'); if (v) v.addEventListener('ended', () => { once(m.id, 'video', 5, 10, 'Video koʻrildi'); refreshSeg(m.id); });
  $('#vOk').onclick = () => { once(m.id, 'video', 5, 10, 'Video koʻrildi'); refreshSeg(m.id); $('.seg [data-t="xulosa"]').click(); };
};
T.xulosa = (m, el) => {
  el.innerHTML = `<div class="card"><div class="head"><h3>AI xulosa</h3><span class="chip acc">✨ AI</span></div><ul class="sum">${m.xulosa.map(x => `<li>${esc(x)}</li>`).join('')}</ul><p class="mut small">Xulosa mavzu matni asosida AI yordamida tayyorlangan va ustoz tomonidan tekshirilgan.</p><button class="btn wide" id="xOk">${prog(m.id).xulosa ? 'Oʻqildi ✓ — Davom etish' : 'Oʻqidim — +5 🪙'}</button></div>`;
  $('#xOk').onclick = () => { once(m.id, 'xulosa', 5, 10, 'Xulosa oʻqildi'); refreshSeg(m.id); $('.seg [data-t="' + (hasGame(m) ? 'oyin' : 'test') + '"]').click(); };
};
T.test = (m, el) => {
  const best = S.best[m.id];
  el.innerHTML = `<div class="card" style="text-align:center"><div style="font-size:46px">📝</div><h3>${esc(m.nom)} — test</h3><p class="mut">${m.test.length} ta savol · xato javobdan keyin maslahat beriladi</p>
  <div class="chips" style="justify-content:center"><span class="chip">${best != null ? '🏆 Eng yaxshi: ' + best + '%' : '✨ Yangi'}</span><span class="chip ok">+2 🪙 har bir toʻgʻri javob</span></div>
  <button class="btn wide" style="margin-top:14px" data-go="#quiz/${m.id}">${best != null ? 'Qayta ishlash' : 'Testni boshlash'}</button></div>`;
};
T.ai = (m, el) => { el.innerHTML = '<div class="card" id="aiBox"></div>'; aiBox($('#aiBox'), m); };

/* --- topshiriq-oʻyinlar --- */
T.oyin = (m, el) => {
  el.innerHTML = '';
  const done = () => { if (once(m.id, 'oyin', 10, 20, 'Topshiriq bajarildi')) dailyHit('game'); refreshSeg(m.id); };
  const parts = [];
  if (m.sort) parts.push(gameSort(m, done));
  if (m.order) parts.push(gameOrder(m, done));
  if (m.match) parts.push(gameMatch(m, done));
  parts.forEach(p => el.appendChild(p));
};
function card(html) { const d = document.createElement('div'); d.className = 'card'; d.innerHTML = html; return d; }
function gameSort(m, done) {
  const g = m.sort, c = card(`<div class="head"><h3>🗂 Saralash</h3><span class="chip ora">+10 🪙</span></div><p class="mut small" style="margin:0">Har bir soʻzni bosing, keyin kerakli guruhni bosing (yoki sudrab olib boring).</p>
   <div class="pool" data-z=""></div><div class="zones">${g.zones.map(z => `<div class="zone" tabindex="0" data-z="${esc(z)}"><b>${esc(z)}</b></div>`).join('')}</div>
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
    if (ok === g.items.length) { fb.className = 'fb show ok'; fb.innerHTML = '<b>Ajoyib!</b> Hammasi toʻgʻri.'; c.dataset.ok = 1; check(); }
    else { fb.className = 'fb show bad'; fb.innerHTML = `<b>${ok} / ${g.items.length} toʻgʻri.</b> Qizil hoshiyali soʻzlarni boshqa guruhga koʻchiring.`; }
  };
  $('.rst', c).onclick = init; init();
  function check() { done(); }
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
    const its = $$('.it', box); let ok = 0; its.forEach((it, i) => { const g = cur[i] === i; it.classList.toggle('good', g); it.classList.toggle('bad', !g); if (g) ok++; });
    if (ok === cur.length) { fb.className = 'fb show ok'; fb.innerHTML = '<b>Zoʻr!</b> Algoritm toʻgʻri tartibda.'; done(); }
    else { fb.className = 'fb show bad'; fb.innerHTML = `<b>${ok} / ${cur.length} qadam oʻz joyida.</b><span class="hint">Oʻylab koʻring: qaysi ish boshqasidan oldin bajarilishi shart?</span>`; }
  };
  draw(); return c;
}

/* ---------- AI-yordamchi ---------- */
function aiBox(el, m) {
  const presets = (m && m.tutor) ? m.tutor : D.tutorUmumiy;
  const hist = [];
  el.innerHTML = `<div class="head"><h3>🤖 AI-yordamchi Bola</h3><span class="chip acc">AI</span></div><p class="mut small" style="margin:0">Tayyor javob bermaydi — oʻylashga yordam beradi.${m ? ' Mavzu: «' + esc(m.nom) + '».' : ''}</p>
   <div class="qs">${presets.map((p, i) => `<button data-p="${i}">${esc(p[0])}</button>`).join('')}</div>
   <div class="chat" aria-live="polite"></div>
   <form class="aiform" autocomplete="off"><input maxlength="500" placeholder="Savolingizni yozing… (parol yoki shaxsiy maʼlumot yozmang)" aria-label="AI-yordamchiga savol"><button class="btn sm" type="submit">Yuborish</button></form>`;
  const chat = $('.chat', el), inp = $('input', el), btn = $('button[type=submit]', el);
  const add = (cls, t) => { const d = document.createElement('div'); d.className = 'msg ' + cls; d.textContent = t; chat.appendChild(d); chat.scrollTop = chat.scrollHeight; return d; };
  async function ask(q) {
    add('me', q); hist.push({ role: 'user', content: q });
    const w = add('ai wait', 'Bola oʻylayapti…'); btn.disabled = true;
    try {
      const r = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: hist.slice(-10), topic: m ? m.nom : '' }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.reply) throw new Error((j.error || 'javob yoʻq') + ' [HTTP ' + r.status + ']');
      w.textContent = j.reply; w.classList.remove('wait'); hist.push({ role: 'assistant', content: j.reply });
      if (!S.aiUsed) { S.aiUsed = true; reward(5, 10, 'AI-yordamchiga birinchi savol'); }
    } catch (err) { hist.pop(); w.classList.remove('wait'); w.textContent = 'Hozir AI-yordamchiga ulanib boʻlmadi. Tayyor savollardan foydalaning. (Sabab: ' + err.message + ')'; }
    finally { btn.disabled = false; }
  }
  $('.qs', el).onclick = e => { const b = e.target.closest('button'); if (!b) return; const p = presets[b.dataset.p]; if (p[1]) { add('me', p[0]); add('ai', p[1]); hist.push({ role: 'user', content: p[0] }, { role: 'assistant', content: p[1] }); } else ask(p[0]); };
  $('form', el).onsubmit = e => { e.preventDefault(); const q = inp.value.trim(); if (!q) return; inp.value = ''; ask(q); };
}

/* ---------- VIKTORINA ---------- */
R.viktorina = () => {
  V(`<div class="card head"><div><h2>Viktorina</h2><p>Mavzulashtirilgan testlar, baraban va tezkor oʻyinlar — bitta joyda</p></div></div>
  <div class="search"><input id="vs" placeholder="Mavzu yoki nom boʻyicha qidiring…" aria-label="Test qidirish"></div>
  <div id="vtop"><div class="vrow"><button class="vbanner" data-go="#baraban"><span class="tag">YANGI</span><b>Omad barabani</b><small>Aylantiring — tasodifiy savolga javob bering va tanga yuting</small><br><span class="cta">Aylantirish →</span><span class="big">🎡</span></button>
  <button class="vbanner or" data-go="#tezkor"><b>Tezkor raund · 60 soniya</b><small>Imkon qadar koʻp savolga javob bering${S.speed ? ' · rekord: ' + S.speed : ''}</small><br><span class="cta">Boshlash →</span><span class="big">⚡</span></button>
  <button class="vbanner gr" data-go="#quiz/aralash"><b>Aralash test</b><small>Barcha mavzulardan 10 ta tasodifiy savol</small><br><span class="cta">Boshlash →</span><span class="big">🎲</span></button></div>
  <h2 class="sec">Mavzu boʻyicha testlar</h2></div>
  <div id="vlist">${D.mavzular.map(qcard).join('')}</div>`);
  $('#vs').oninput = e => { const q = e.target.value.trim().toLowerCase(); $('#vtop').hidden = !!q; $('#vlist').innerHTML = D.mavzular.filter(m => !q || (m.nom + ' ' + BOL[m.bolim].nom).toLowerCase().includes(q)).map(qcard).join('') || '<p class="mut">Hech narsa topilmadi.</p>'; };
};
function qcard(m) { const best = S.best[m.id]; return `<button class="qcard" data-go="#quiz/${m.id}"><span class="em">${m.ic}</span><b>${esc(m.nom)} — test</b><small>InfoBola · ${esc(BOL[m.bolim].nom)}</small><div class="chips"><span class="chip">📝 ${m.test.length}</span><span class="chip">${best != null ? '⭐ ' + best + '%' : '✨ Yangi'}</span><span class="chip ok">Bepul</span></div></button>`; }

/* --- test oʻynatgich --- */
R.quiz = arg => {
  let qs, title, back, tid = null;
  if (arg === 'aralash') { qs = shuffle(ALLQ).slice(0, 10); title = 'Aralash test'; back = '#viktorina'; }
  else if (arg && arg.startsWith('bolim-')) { const b = BOL[arg.slice(6)]; if (!b) return R.viktorina(); qs = shuffle(ALLQ.filter(q => q.b === b.id)).slice(0, b.mavzular.length * 2); title = b.nom + ' — nazorat'; back = '#bolim/' + b.id; }
  else { const m = MAV[arg]; if (!m) return R.viktorina(); qs = shuffle(m.test); title = m.nom; back = '#mavzu/' + m.id; tid = m.id; }
  qs = qs.map(q => { const order = shuffle(q.o.map((_, i) => i)); return { q: q.q, h: q.h, o: order.map(i => q.o[i]), a: order.indexOf(q.a) }; });
  let i = 0, score = 0, combo = 0, tried = false, coins = 0, xp = 0, wrong = [];
  $$('#tabs button').forEach(b => b.classList.remove('on'));
  const draw = () => {
    const q = qs[i];
    V(`<section class="quiz"><div class="qtop"><button class="qx" data-go="${back}" aria-label="Chiqish">✕</button><div class="bar"><i style="width:${i / qs.length * 100}%"></i></div><b>${i + 1}/${qs.length}</b></div>
     <div class="qmeta"><span>${esc(title)}</span><span>${combo >= 2 ? `<span class="combo">🔥 ×${combo} combo</span>` : '🪙 +' + coins}</span></div>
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
        if (!tried) wrong.push(q.q);
        tried = true; combo = 0; b.classList.add('bad'); b.disabled = true;
        f.className = 'fb show bad'; f.innerHTML = `<b>Hali emas.</b><span class="hint">${esc(q.h || 'Mavzu xulosasini eslang.')} Yana urinib koʻring.</span>`;
      }
    };
    $('#qnx').onclick = () => { i++; i < qs.length ? draw() : finish(); };
  };
  const finish = () => {
    const pct = Math.round(score / qs.length * 100), stars = pct >= 100 ? 3 : pct >= 80 ? 2 : pct >= 50 ? 1 : 0;
    let bonus = pct >= 80 ? 5 : 0; S.coin += bonus; coins += bonus;
    let rec = false;
    if (tid) { if (S.best[tid] == null || pct > S.best[tid]) { rec = S.best[tid] != null; S.best[tid] = pct; } prog(tid).test = true; }
    S.hist.unshift({ d: nowStr(), coin: coins, xp, why: 'Test: ' + title + ' (' + pct + '%)' }); S.hist = S.hist.slice(0, 60);
    active(); save(); hud();
    V(`<section class="res card"><div class="big">${['😕', '🙂', '😃', '🏆'][stars]}</div><div class="stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
     <div class="score">${score} / ${qs.length}</div><p class="mut" style="margin:0">Birinchi urinishda toʻgʻri javoblar · ${pct}%${rec ? ' · yangi rekord!' : ''}</p>
     <div class="chips" style="justify-content:center"><span class="chip ok">+${coins} 🪙</span><span class="chip acc">+${xp} ⭐</span>${bonus ? '<span class="chip ora">80%+ bonusi</span>' : ''}</div>
     ${wrong.length ? `<div class="card" style="text-align:left;margin-top:14px"><b>Qayta koʻrib chiqing:</b><ul class="sum">${wrong.map(w => `<li>${esc(w)}</li>`).join('')}</ul></div>` : ''}
     <div class="stack" style="margin-top:16px"><button class="btn wide" data-go="#quiz/${esc(arg)}">Qayta ishlash</button><button class="btn ghost wide" data-go="${back}">Orqaga</button></div></section>`);
    dailyHit('test'); checkBadges();
  };
  draw();
};

/* --- omad barabani --- */
const WHEEL = D.bolimlar.map((b, i) => ({ b: b.id, ic: b.ic, v: [10, 15, 20, 15, 10][i], c: b.c1 })).concat([{ b: null, ic: '🎁', v: 30, c: '#1f2457' }]);
let rot = 0;
R.baraban = () => {
  const n = WHEEL.length, a = 360 / n;
  const seg = WHEEL.map((s, i) => { const a0 = (i * a - 90) * Math.PI / 180, a1 = ((i + 1) * a - 90) * Math.PI / 180, am = ((i + .5) * a - 90) * Math.PI / 180;
    return `<path d="M0 0 L${(98 * Math.cos(a0)).toFixed(2)} ${(98 * Math.sin(a0)).toFixed(2)} A98 98 0 0 1 ${(98 * Math.cos(a1)).toFixed(2)} ${(98 * Math.sin(a1)).toFixed(2)} Z" fill="${s.c}" stroke="#fff" stroke-width="2"/><text x="${(64 * Math.cos(am)).toFixed(1)}" y="${(64 * Math.sin(am) - 4).toFixed(1)}" text-anchor="middle" font-size="22">${s.ic}</text><text x="${(64 * Math.cos(am)).toFixed(1)}" y="${(64 * Math.sin(am) + 16).toFixed(1)}" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">${s.b ? s.v + ' 🪙' : '×2'}</text>`; }).join('');
  V(`<button class="back" data-go="#viktorina">‹ Viktorina</button>
  <div class="card" style="text-align:center"><h2>Omad barabani</h2><p class="mut" style="margin:4px 0 0">Baraban qaysi boʻlimda toʻxtasa, shu boʻlimdan tasodifiy savol tushadi. 🎁 — ikki barobar mukofot!</p>
   <div class="wheel-w"><div class="pin"></div><svg viewBox="-100 -100 200 200" id="wh" style="transform:rotate(${rot}deg)">${seg}<circle r="15" fill="#fff" stroke="#1f2457" stroke-width="3"/></svg></div>
   <button class="btn ora wide" id="spin">🎡 Aylantirish</button><p class="mut small" style="margin:8px 0 0">Gʻalabalar: <b id="wins">${S.wins}</b></p></div>
  <div id="wq"></div>`);
  let spinning = false;
  $('#spin').onclick = () => {
    if (spinning) return; spinning = true; $('#wq').innerHTML = ''; $('#spin').disabled = true;
    const k = Math.floor(Math.random() * n);
    rot += 360 * 5 + (((360 - (k * a + a / 2)) - (rot % 360)) % 360 + 360) % 360;
    $('#wh').style.transform = `rotate(${rot}deg)`;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTimeout(() => {
      spinning = false; $('#spin').disabled = false; dailyHit('wheel');
      const s = WHEEL[k], pool = s.b ? ALLQ.filter(q => q.b === s.b) : ALLQ, q0 = pick(pool), order = shuffle(q0.o.map((_, i) => i)), q = { q: q0.q, o: order.map(i => q0.o[i]), a: order.indexOf(q0.a) };
      $('#wq').innerHTML = `<div class="card" style="margin-top:10px"><div class="head"><span class="chip acc">${s.ic} ${s.b ? esc(BOL[s.b].nom) : 'Bonus ×2'}</span><span class="chip ok">${s.v} 🪙</span></div><p class="qq">${esc(q.q)}</p><div class="opts">${q.o.map((o, j) => `<button class="opt" data-k="${j}"><i>${'ABCD'[j]}</i><span>${esc(o)}</span></button>`).join('')}</div><div class="fb" id="wfb"></div></div>`;
      $('#wq .opts').onclick = e => {
        const b = e.target.closest('.opt'); if (!b || b.disabled) return; const ok = +b.dataset.k === q.a, f = $('#wfb');
        $$('#wq .opt').forEach(x => { x.disabled = true; if (+x.dataset.k === q.a) x.classList.add('good'); });
        if (ok) { S.wins++; $('#wins').textContent = S.wins; reward(s.v, 15, 'Barabanda gʻalaba'); f.className = 'fb show ok'; f.innerHTML = '<b>Gʻalaba!</b> Yana aylantirishingiz mumkin.'; }
        else { b.classList.add('bad'); f.className = 'fb show bad'; f.innerHTML = '<b>Bu safar omad kelmadi.</b> Toʻgʻri javob yashil bilan belgilandi — yana aylantiring!'; }
        $('#wq .card').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      };
      $('#wq .card').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }, reduce ? 60 : 3300);
  };
};

/* --- tezkor raund --- */
R.tezkor = () => {
  V(`<button class="back" data-go="#viktorina">‹ Viktorina</button>
  <div class="card" style="text-align:center"><div style="font-size:52px">⚡</div><h2>Tezkor raund</h2><p class="mut">60 soniya ichida imkon qadar koʻp savolga javob bering. Har bir toʻgʻri javob — 1 ball va 2 tanga. Xato javob vaqtni 3 soniyaga qisqartiradi.</p>
  <p>Sizning rekordingiz: <b>${S.speed}</b> ball</p><button class="btn ora wide" id="go">Boshlash</button></div>`);
  $('#go').onclick = () => {
    let left = 60, score = 0, qi = 0; const qs = shuffle(ALLQ);
    $$('#tabs button').forEach(b => b.classList.remove('on'));
    const draw = () => {
      const q0 = qs[qi % qs.length], order = shuffle(q0.o.map((_, i) => i)), q = { q: q0.q, o: order.map(i => q0.o[i]), a: order.indexOf(q0.a) };
      V(`<section class="quiz"><div class="qtop"><button class="qx" data-go="#viktorina" aria-label="Chiqish">✕</button><div class="bar"><i id="tb" style="width:${left / 60 * 100}%"></i></div><span class="timer" id="tm">${left}</span></div>
       <div class="qmeta"><span>Tezkor raund</span><span>Ball: <b id="sc">${score}</b></span></div><p class="qq">${esc(q.q)}</p>
       <div class="opts">${q.o.map((o, k) => `<button class="opt" data-k="${k}"><i>${'ABCD'[k]}</i><span>${esc(o)}</span></button>`).join('')}</div></section>`);
      $('.opts').onclick = e => {
        const b = e.target.closest('.opt'); if (!b || b.disabled) return; $$('.opt').forEach(x => x.disabled = true);
        if (+b.dataset.k === q.a) { b.classList.add('good'); score++; } else { b.classList.add('bad'); $$('.opt')[q.a].classList.add('good'); left = Math.max(0, left - 3); }
        qi++; setTimeout(() => { if (left > 0) draw(); }, 420);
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

/* ---------- SINFLARIM ---------- */
const EXAMS = [['Algoritmlar boʻyicha nazorat testi', 'bolim-b3', '20-dekabr'], ['Internet va xavfsizlik', 'bolim-b2', '27-dekabr']];
R.sinflar = () => S.role === 'te' ? (ONLINE ? sinfTeacherOnline() : sinfTeacher()) : sinfStudent();
let BOARD = null;
async function loadBoard() { if (!ONLINE) return null; try { BOARD = (await api('board')).list; } catch (e) {} return BOARD; }
function sinfStudent() {
  const r = myReq();
  let body;
  if (!r) body = `<form class="card stack" id="jf"><h3>Sinfga qoʻshilish</h3><p class="mut" style="margin:0">Ustozingiz bergan 6 belgili sinf kodini kiriting. Ustoz tasdiqlagach, sinf imtihonlari va reytingi ochiladi.</p>
    <label>Sinf kodi<input id="jc" maxlength="6" value="${esc(startCode)}" placeholder="Masalan: BOLA5A" style="text-transform:uppercase" autocomplete="off"></label><button class="btn wide">Soʻrov yuborish</button><div class="fb" id="jm"></div><p class="mut small" style="margin:0">Namunaviy sinf kodi: <b>BOLA5A</b></p></form>`;
  else if (r.status === 'pending') body = `<div class="card" style="text-align:center"><div style="font-size:44px">⏳</div><h3>Soʻrov yuborildi</h3><p class="mut">«${esc(r.nom)}» sinfi ustozi tasdiqlashini kuting. Tasdiqlangach, bu sahifa oʻzi yangilanadi.</p><button class="btn ghost sm" id="jx">Soʻrovni bekor qilish</button></div>`;
  else if (r.status === 'rejected') body = `<div class="card" style="text-align:center"><div style="font-size:44px">❌</div><h3>Soʻrov rad etildi</h3><p class="mut">Sinf kodini tekshirib, qayta yuboring.</p><button class="btn sm" id="jx">Qayta urinish</button></div>`;
  else {
    const cn = r.nom;
    let mates;
    if (ONLINE && BOARD) mates = BOARD.filter(o => o.cls === cn).map(o => [o.uid === S.uid ? o.name + ' (siz)' : o.name, cn, o.uid === S.uid ? S.xp : o.xp]);
    else mates = D.oquvchilar.filter(o => o[1] === cn).map(o => [o[0], o[1], o[2]]);
    if (!mates.some(o => o[0].includes('(siz)'))) mates.push([S.name + ' (siz)', cn, S.xp]);
    mates.sort((a, b) => b[2] - a[2]);
    body = `<div class="card head"><div><h2>${esc(cn)} sinfi</h2><p>${ONLINE ? mates.length : mates.length + 23} aʼzo · Informatika 5-sinf</p></div><span class="chip ok">Aʼzosiz ✓</span></div>
    <h2 class="sec">Imtihonlarim</h2>${EXAMS.map(x => `<button class="row" data-go="#quiz/${x[1]}"><span class="ic" style="background:var(--orabg)">📋</span><span class="tx"><b>${esc(x[0])}</b><small>Muddat: ${x[2]} · ${BOL[x[1].slice(6)].mavzular.length * 2} savol</small></span><span class="go">›</span></button>`).join('')}
    <h2 class="sec">Sinf reytingi</h2><div class="lb">${mates.map((o, i) => lbRow(i + 1, o[0], 'XP', o[2], o[0].includes('(siz)'))).join('')}</div>${ONLINE ? '' : '<p class="mut small">Sinfdoshlar namunaviy (shartli).</p>'}`;
  }
  V(`<div class="card head"><div><h2>Mening sinfim</h2><p>Sinfga qoʻshiling, imtihonlarni bajaring va sinfdoshlar bilan bellashing</p></div></div><div style="margin-top:10px">${body}</div>`);
  if ($('#jf')) $('#jf').onsubmit = async e => { e.preventDefault(); const btn = $('#jf button'); btn.disabled = true; const ok = await joinAny($('#jc').value.trim().toUpperCase(), S.name, $('#jm')); btn.disabled = false; if (ok) { toast('Soʻrov ustozga yuborildi'); route(); } };
  if ($('#jx')) $('#jx').onclick = async () => {
    if (ONLINE) { try { await api('leave'); } catch (e) {} S.clsInfo = null; }
    else { const reqs = st.get('ib-reqs', []).filter(x => !S.cls || x.id !== S.cls.id); st.set('ib-reqs', reqs); S.cls = null; }
    save(); route();
  };
  if (r && r.status === 'pending') timers.push(setInterval(async () => { if (ONLINE) await refreshMe(); const n = myReq(); if (!n || n.status !== 'pending') { if (n && n.status === 'approved') { toast('Ustoz soʻrovingizni tasdiqladi!'); syncSoon(); } route(); } }, ONLINE ? 3000 : 2000));
  if (r && r.status === 'approved' && ONLINE && !sinfStudent.loaded) { sinfStudent.loaded = true; loadBoard().then(() => { if (location.hash === '#sinflar') route(); setTimeout(() => { sinfStudent.loaded = false; }, 4000); }); }
}
let sampleReqs = D.reqs.map((r, i) => ({ id: 's' + i, name: r[0], time: r[1], code: 'BOLA5A', status: 'pending', sample: true }));
function sinfTeacher() {
  const cls = teacherClasses(), reqs = st.get('ib-reqs', []);
  const pend = reqs.filter(r => r.status === 'pending').reverse().concat(sampleReqs.filter(r => r.status === 'pending'));
  const added = reqs.filter(r => r.status === 'approved');
  const base = location.origin + location.pathname;
  V(`<div class="card head"><div><h2>Sinflarim</h2><p>Sinflaringizni oching, oʻquvchilarni taklif qiling va statistikani kuzating</p></div></div>
  ${pend.length ? `<div class="card" style="margin-top:10px;border-color:#f3c3c3;background:#fff6f6"><div class="head"><h3>Yangi soʻrovlar: ${pend.length}</h3><span class="chip bad">kutilmoqda</span></div>
   ${pend.map(r => `<div class="row"><span class="ic">🎒</span><span class="tx"><b>${esc(r.name)}${r.sample ? '' : ' <span class="chip ora">yangi</span>'}</b><small>${esc(clsName(r.code))} · ${esc(r.time)}</small></span><button class="btn sm" data-a="${r.id}">✓</button><button class="btn ghost sm" data-r="${r.id}">✕</button></div>`).join('')}</div>` : ''}
  <h2 class="sec">Sinflar</h2>
  ${cls.map(c => { const n = c.n + added.filter(r => r.code === c.code).length + sampleReqs.filter(r => r.status === 'approved' && r.code === c.code).length; return `<div class="row"><span class="ic">🎓</span><span class="tx"><b>${esc(c.nom)}</b><small>👥 ${n} aʼzo · kod: <b>${c.code}</b></small></span><a class="btn ghost sm" target="_blank" rel="noopener" href="https://t.me/share/url?url=${encodeURIComponent(base + '?startapp=class-' + c.code)}&text=${encodeURIComponent('InfoBola: ' + c.nom + ' sinfiga qoʻshiling! Sinf kodi: ' + c.code)}">Ulashish</a></div>`; }).join('')}
  <form class="aiform" id="nc"><input id="ncn" maxlength="12" placeholder="Yangi sinf nomi, masalan 5-B" aria-label="Yangi sinf nomi"><button class="btn sm">+ Sinf qoʻshish</button></form>
  <h2 class="sec">Imtihonlar</h2>${EXAMS.map(x => `<div class="row"><span class="ic" style="background:var(--orabg)">📋</span><span class="tx"><b>${esc(x[0])}</b><small>Muddat: ${x[2]} · barcha sinflarga</small></span><span class="chip ok">faol</span></div>`).join('')}
  <h2 class="sec">Mavzular boʻyicha oʻzlashtirish <span class="chip">namunaviy</span></h2>
  <div class="card"><table>${D.rep.map(r => `<tr><td>${esc(r[0])}</td><td style="width:34%"><div class="mini"><i style="width:${r[1]}%;background:${r[1] < 60 ? 'var(--bad)' : r[1] < 75 ? 'var(--ora)' : 'var(--ok)'}"></i></div></td><td class="num"><b>${r[1]}%</b></td></tr>`).join('')}</table></div>
  <button class="banner alt" data-go="#ustoz"><span class="bi">🛠️</span><span><b>Ustoz paneli</b><small>Video biriktirish, AI test generatori, test sinovi natijalari</small></span><span class="ar">→</span></button>`);
  $('#view').onclick = e => {
    const a = e.target.closest('[data-a]'), r = e.target.closest('[data-r]'); if (!a && !r) return;
    const id = (a || r).dataset[a ? 'a' : 'r'], status = a ? 'approved' : 'rejected';
    const all = st.get('ib-reqs', []), x = all.find(q => String(q.id) === id);
    if (x) { x.status = status; st.set('ib-reqs', all); } else { const s = sampleReqs.find(q => q.id === id); if (s) s.status = status; }
    toast(a ? 'Oʻquvchi sinfga qoʻshildi' : 'Soʻrov rad etildi'); $('#view').onclick = null; route();
  };
  $('#nc').onsubmit = e => { e.preventDefault(); const n = $('#ncn').value.trim(); if (!n) return; const code = Array.from({ length: 6 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join(''); cls.push({ nom: n, code, n: 0 }); save(); toast(n + ' sinfi yaratildi · kod: ' + code); $('#view').onclick = null; route(); };
  timers.push(setInterval(() => { const cur = st.get('ib-reqs', []).filter(r => r.status === 'pending').length; if (cur !== reqs.filter(r => r.status === 'pending').length) { $('#view').onclick = null; route(); } }, 2500));
}
addEventListener('storage', e => { if (e.key === 'ib-reqs' && /^#?(sinflar|asosiy)?$/.test(location.hash.replace('#', ''))) route(); });

let TOPEN = {};
function sinfTeacherOnline() {
  const draw = () => {
    const cls = S.tcls || [], pend = cls.flatMap(c => c.pending.map(p => Object.assign({ code: c.code, nom: c.nom }, p)));
    const base = location.origin + location.pathname;
    V(`<div class="card head"><div><h2>Sinflarim</h2><p>Sinflaringizni oching, oʻquvchilarni taklif qiling va statistikani kuzating</p></div><span class="chip ok">● jonli</span></div>
    ${pend.length ? `<div class="card" style="margin-top:10px;border-color:#f3c3c3;background:#fff6f6"><div class="head"><h3>Yangi soʻrovlar: ${pend.length}</h3><span class="chip bad">kutilmoqda</span></div>
     ${pend.map(r => `<div class="row"><span class="ic">🎒</span><span class="tx"><b>${esc(r.name)}</b><small>${esc(r.nom)} · ${esc(r.time)}</small></span><button class="btn sm" data-ok="${r.code}|${r.uid}" aria-label="Tasdiqlash">✓</button><button class="btn ghost sm" data-no="${r.code}|${r.uid}" aria-label="Rad etish">✕</button></div>`).join('')}</div>` : `<div class="notice">📭<span>Yangi soʻrovlar yoʻq. Oʻquvchi sinf kodi bilan kirsa, shu yerda darhol paydo boʻladi.</span></div>`}
    <h2 class="sec">Sinflar</h2>
    ${S.tcls ? cls.map(c => `<div class="card" style="padding:12px"><div class="row" style="border:0;padding:0" data-tog="${c.code}"><span class="ic">🎓</span><span class="tx"><b>${esc(c.nom)}</b><small>👥 ${c.members.length} aʼzo · kod: <b>${c.code}</b>${c.pending.length ? ' · ' + c.pending.length + ' ta soʻrov' : ''}</small></span><a class="btn ghost sm" target="_blank" rel="noopener" href="https://t.me/share/url?url=${encodeURIComponent(base + '?startapp=class-' + c.code)}&text=${encodeURIComponent('InfoBola: ' + c.nom + ' sinfiga qoʻshiling! Sinf kodi: ' + c.code)}">Ulashish</a><span class="go">${TOPEN[c.code] ? '▾' : '›'}</span></div>
      ${TOPEN[c.code] ? (c.members.length ? `<table style="margin-top:8px"><tr><th>#</th><th>Oʻquvchi</th><th class="num">XP</th><th class="num">Testlar</th><th class="num">Oʻrt.</th><th></th></tr>${c.members.map((m, i) => `<tr><td>${i + 1}</td><td>${esc(m.name)}<div class="mut small">${esc(m.seen || '')}</div></td><td class="num"><b>${m.xp || 0}</b></td><td class="num">${m.tests || 0}</td><td class="num">${m.avg || 0}%</td><td class="num"><button class="btn ghost sm" data-del="${c.code}|${m.uid}" aria-label="Sinfdan chiqarish">✕</button></td></tr>`).join('')}</table>` : '<p class="mut small" style="margin:8px 0 0">Hali aʼzolar yoʻq. Sinf kodini oʻquvchilarga yuboring.</p>') : ''}</div>`).join('') : '<p class="mut">Yuklanmoqda…</p>'}
    <form class="aiform" id="nc"><input id="ncn" maxlength="12" placeholder="Yangi sinf nomi, masalan 5-B" aria-label="Yangi sinf nomi"><button class="btn sm">+ Sinf qoʻshish</button></form><div class="fb" id="ncm"></div>
    <h2 class="sec">Imtihonlar</h2>${EXAMS.map(x => `<div class="row"><span class="ic" style="background:var(--orabg)">📋</span><span class="tx"><b>${esc(x[0])}</b><small>Muddat: ${x[2]} · barcha sinflarga</small></span><span class="chip ok">faol</span></div>`).join('')}
    <button class="banner alt" data-go="#ustoz"><span class="bi">🛠️</span><span><b>Ustoz paneli</b><small>Video biriktirish, AI test generatori, test sinovi natijalari</small></span><span class="ar">→</span></button>`);
    $('#view').onclick = async e => {
      const t = e.target.closest('[data-tog]'); if (t && !e.target.closest('a')) { TOPEN[t.dataset.tog] = !TOPEN[t.dataset.tog]; draw(); return; }
      const ok = e.target.closest('[data-ok]'), no = e.target.closest('[data-no]'), del = e.target.closest('[data-del]');
      const el = ok || no || del; if (!el) return; const [code, uid] = (el.dataset.ok || el.dataset.no || el.dataset.del).split('|'); el.disabled = true;
      try { if (del) await api('remove', { code, uid }); else await api('decide', { code, uid, status: ok ? 'approved' : 'rejected' }); toast(ok ? 'Oʻquvchi sinfga qoʻshildi' : no ? 'Soʻrov rad etildi' : 'Oʻquvchi sinfdan chiqarildi'); if (ok) TOPEN[code] = true; await load(); }
      catch (err) { toast(err.message); el.disabled = false; }
    };
    $('#nc').onsubmit = async e => { e.preventDefault(); const n = $('#ncn').value.trim(); if (!n) return; try { const j = await api('classadd', { nom: n }); toast(j.nom + ' sinfi yaratildi · kod: ' + j.code); await load(); } catch (err) { const m = $('#ncm'); m.className = 'fb show bad'; m.textContent = err.message; } };
  };
  let lastJ = '';
  const load = async () => { try { const j = await api('classes'); const js = JSON.stringify(j.classes); if (js !== lastJ || !S.tcls) { lastJ = js; S.tcls = j.classes; st.set('ib2', S); if (location.hash === '#sinflar' && !$('#ncn:focus')) draw(); } } catch (err) { if (/kodi/.test(err.message)) { toast('Ustoz kodi eskirgan — qayta kiring'); } } };
  draw(); load(); timers.push(setInterval(load, 3000));
}

/* ---------- USTOZ PANELI ---------- */
R.ustoz = () => {
  if (S.role !== 'te') { location.hash = '#profil'; return; }
  const opts = D.mavzular.map(m => `<option value="${m.id}">${esc(m.nom)}</option>`).join('');
  V(`<button class="back" data-go="#sinflar">‹ Sinflarim</button>
  <div class="card head"><div><h2>Ustoz paneli</h2><p>Kontent, AI yordamida test tuzish va test sinovi natijalari</p></div><span class="chip acc">Ustoz</span></div>
  <h2 class="sec">🎬 Videodars biriktirish</h2>
  <form class="card stack" id="vf"><label>Mavzu<select id="vm">${opts}</select></label><label>YouTube havolasi<input id="vu" placeholder="https://youtu.be/..." autocomplete="off"></label><button class="btn wide">Saqlash</button><div class="fb" id="vmsg"></div><p class="mut small" style="margin:0">Prototipda havola shu brauzerda saqlanadi.</p></form>
  <h2 class="sec">✨ AI test generatori</h2>
  <div class="card stack"><label>Mavzu<select id="am">${opts}</select></label><button class="btn wide" id="ag">5 ta savol tuzish</button><div id="aout"></div></div>
  <h2 class="sec">💬 Test sinovi: foydalanuvchilar fikri</h2>
  <div class="card stack"><p class="mut" style="margin:0">Kursdoshlaringiz «Profil → Fikr bildirish» boʻlimida yuborgan kodlarni (IBFIKR1;…) shu yerga qoʻying. Har bir kod alohida qatorda boʻlsin.</p>
   <textarea id="fbIn" placeholder="IBFIKR1;..."></textarea>
   <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm" id="fbAdd">Javoblarni qoʻshish</button><button class="btn ghost sm" id="fbSum">Natijani nusxalash</button><button class="btn ghost sm" id="fbClr">Tozalash</button></div>
   <div class="fb" id="fbInMsg"></div><div id="fbRes" style="overflow-x:auto"></div></div>`);
  $('#vf').onsubmit = e => { e.preventDefault(); const id = ytId($('#vu').value.trim()), m = $('#vmsg'); m.className = 'fb show'; if (!id) { m.className = 'fb show bad'; m.textContent = 'YouTube havolasini toʻliq kiriting.'; return; } const v = st.get('ib-video', {}); v[$('#vm').value] = id; st.set('ib-video', v); m.className = 'fb show ok'; m.textContent = 'Saqlandi! Video mavzu sahifasida koʻrinadi.'; };
  $('#ag').onclick = async () => {
    const m = MAV[$('#am').value], out = $('#aout'); out.innerHTML = '<p class="mut">AI savollar tuzmoqda…</p>'; $('#ag').disabled = true;
    try {
      const r = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mode: 'test', topic: m.nom, messages: [{ role: 'user', content: '«' + m.nom + '» mavzusi boʻyicha 5-sinf uchun 5 ta test savoli tuzing.' }] }) });
      const j = await r.json().catch(() => ({})); if (!r.ok || !j.reply) throw new Error(j.error || 'xato');
      out.innerHTML = `<div class="mut small">AI qoralamasi (tekshirib, tahrirlang):</div><pre class="code">${esc(j.reply)}</pre>`;
    } catch (err) {
      out.innerHTML = `<div class="fb show">AI hozir mavjud emas (${esc(err.message)}). Mavzuning tayyor testi:</div><pre class="code">${esc(m.test.map((q, i) => (i + 1) + '. ' + q.q + '\n' + q.o.map((o, k) => '   ' + 'ABCD'[k] + ') ' + o + (k === q.a ? '  ✓' : '')).join('\n')).join('\n\n'))}</pre>`;
    } finally { $('#ag').disabled = false; }
  };
  fbTeacher();
};

/* ---------- fikr-mulohaza (test sinovi) ---------- */
const enc = t => encodeURIComponent(String(t).trim()), dec = t => { try { return decodeURIComponent(t); } catch (e) { return t; } };
const f1 = x => x.toFixed(1).replace('.', ',');
function parseCode(line) { const p = line.trim().split(';'); if (p[0] !== 'IBFIKR1' || p.length < 7) return null; const sc = p[3].split(',').map(Number); if (sc.length !== D.survey.length || sc.some(v => !(v >= 1 && v <= 5))) return null; return { name: dec(p[1]) || 'Anonim', role: dec(p[2]), sc, a: [dec(p[4]), dec(p[5]), dec(p[6])], code: line.trim() }; }
function fbStats() { const rs = st.get('ib-fb', []).map(parseCode).filter(Boolean); const avg = D.survey.map((_, i) => rs.length ? rs.reduce((a, r) => a + r.sc[i], 0) / rs.length : 0); return { rs, avg, all: rs.length ? avg.reduce((a, b) => a + b, 0) / avg.length : 0 }; }
function renderFb() {
  const el = $('#fbRes'); if (!el) return; const { rs, avg, all } = fbStats();
  if (!rs.length) { el.innerHTML = '<p class="mut">Hali javoblar yoʻq.</p>'; return; }
  el.innerHTML = `<p><b>Javoblar soni: ${rs.length}</b> · umumiy oʻrtacha baho: <b>${f1(all)} / 5</b></p><table><tr><th>Fikr</th>${rs.map(r => `<th class="num">${esc(r.name)}</th>`).join('')}<th class="num">Oʻrt.</th></tr>${D.survey.map((q, i) => `<tr><td>${i + 1}. ${esc(q)}</td>${rs.map(r => `<td class="num">${r.sc[i]}</td>`).join('')}<td class="num"><b>${f1(avg[i])}</b></td></tr>`).join('')}</table>` +
    rs.map(r => `<div class="card" style="margin-top:10px"><b>${esc(r.name)}</b> <span class="mut">(${esc(r.role)})</span><div><b>Yoqdi:</b> ${esc(r.a[0] || '—')}</div><div><b>Kamchilik:</b> ${esc(r.a[1] || '—')}</div><div><b>Taklif:</b> ${esc(r.a[2] || '—')}</div></div>`).join('');
}
function fbTeacher() {
  $('#fbAdd').onclick = () => { const lines = $('#fbIn').value.split(/\n+/).map(x => x.trim()).filter(Boolean), m = $('#fbInMsg'); m.className = 'fb show'; let ok = 0, bad = 0; const list = st.get('ib-fb', []);
    lines.forEach(l => { const i = l.indexOf('IBFIKR1'); if (i < 0) return; const c = l.slice(i).split(/\s/)[0]; if (parseCode(c)) { if (!list.includes(c)) list.push(c); ok++; } else bad++; }); st.set('ib-fb', list); m.textContent = 'Qoʻshildi: ' + ok + (bad ? ', oʻqib boʻlmadi: ' + bad : ''); $('#fbIn').value = ''; renderFb(); };
  $('#fbClr').onclick = async () => { st.set('ib-fb', []); if (ONLINE) { try { await api('fbclear'); } catch (e) {} } renderFb(); toast('Javoblar oʻchirildi'); };
  if (ONLINE) api('fblist').then(j => { const list = st.get('ib-fb', []); j.list.forEach(c => { if (parseCode(c) && !list.includes(c)) list.push(c); }); st.set('ib-fb', list); renderFb(); const m = $('#fbInMsg'); if (m) { m.className = 'fb show ok'; m.textContent = 'Serverdan ' + j.list.length + ' ta javob yuklandi. Yangi javoblar avtomatik keladi.'; } }).catch(() => {});
  $('#fbSum').onclick = async () => { const { rs, avg, all } = fbStats(); if (!rs.length) { toast('Avval javoblarni qoʻshing'); return; }
    const t = 'InfoBola test sinovi natijalari\nJavoblar soni: ' + rs.length + '; umumiy oʻrtacha: ' + f1(all) + '/5\n' + D.survey.map((q, i) => `${i + 1}. ${q} — ${rs.map(r => r.sc[i]).join(', ')} (oʻrtacha ${f1(avg[i])})`).join('\n') + '\n\n' + rs.map(r => `${r.name} (${r.role})\nYoqdi: ${r.a[0] || '—'}\nKamchilik: ${r.a[1] || '—'}\nTaklif: ${r.a[2] || '—'}`).join('\n\n');
    try { await navigator.clipboard.writeText(t); toast('Natija nusxalandi'); } catch (e) { $('#fbIn').value = t; toast('Natija maydonga chiqarildi — qoʻlda nusxalang'); } };
  renderFb();
}
R.fikr = () => {
  V(`<button class="back" data-go="#profil">‹ Profil</button>
  <div class="card head"><div><h2>Fikr bildirish</h2><p>Platformani sinab koʻrganingizdan keyin 3 daqiqa vaqt ajrating. 1 — umuman qoʻshilmayman, 5 — toʻliq qoʻshilaman.</p></div></div>
  <form class="card" id="fbF" style="margin-top:10px">
   <div class="grid2"><label>Ismingiz (ixtiyoriy)<input id="fbName" maxlength="40" autocomplete="off" value="${esc(S.name)}"></label><label>Rolingiz<select id="fbRole"><option>Oʻquvchi va ustoz</option><option ${S.role === 'st' ? 'selected' : ''}>Oʻquvchi</option><option ${S.role === 'te' ? 'selected' : ''}>Ustoz</option></select></label></div>
   ${D.survey.map((q, i) => `<div class="lk"><div>${i + 1}. ${esc(q)}</div><div class="sc" role="radiogroup" aria-label="${i + 1}-savol bahosi">${[1, 2, 3, 4, 5].map(v => `<label><input type="radio" name="q${i}" value="${v}"><span>${v}</span></label>`).join('')}</div></div>`).join('')}
   <div class="stack" style="margin-top:14px"><label>Sizga eng koʻp nima yoqdi?<textarea id="fbA1" maxlength="500"></textarea></label><label>Qanday kamchilik yoki qiyinchilikka duch keldingiz?<textarea id="fbA2" maxlength="500"></textarea></label><label>Platformani yaxshilash uchun taklifingiz<textarea id="fbA3" maxlength="500"></textarea></label>
   <button class="btn wide" type="submit">Yuborish</button><div class="fb" id="fbMsg"></div></div>
  </form>
  <div class="card stack" id="fbOut" style="margin-top:10px" hidden><h3>Rahmat! Javobingizni muallifga yuboring</h3><p class="mut" style="margin:0">Quyidagi kod — sizning javobingiz. Uni Telegram orqali yuboring yoki nusxalab joʻnating.</p><pre class="code" id="fbCode"></pre><div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn ora" id="fbTg" target="_blank" rel="noopener">Telegram orqali yuborish</a><button class="btn ghost" id="fbCopy" type="button">Nusxalash</button></div></div>`);
  $('#fbF').onsubmit = e => {
    e.preventDefault(); const sc = D.survey.map((_, i) => { const r = $(`input[name="q${i}"]:checked`); return r ? +r.value : 0; }), m = $('#fbMsg');
    const miss = sc.map((v, i) => v ? 0 : i + 1).filter(Boolean); if (miss.length) { m.className = 'fb show bad'; m.textContent = 'Quyidagi savollarga baho bering: ' + miss.join(', '); return; }
    m.className = 'fb'; const code = ['IBFIKR1', enc($('#fbName').value), enc($('#fbRole').value), sc.join(','), enc($('#fbA1').value), enc($('#fbA2').value), enc($('#fbA3').value)].join(';');
    $('#fbCode').textContent = code; $('#fbOut').hidden = false;
    $('#fbTg').href = 'https://t.me/share/url?url=' + encodeURIComponent(location.origin + location.pathname) + '&text=' + encodeURIComponent('InfoBola fikr-mulohaza:\n' + code);
    const list = st.get('ib-fb', []); if (!list.includes(code)) { list.push(code); st.set('ib-fb', list); }
    if (ONLINE) api('fbsend', { fb: code }).then(() => toast('Javob muallifga avtomatik yuborildi')).catch(() => {});
    if (!prog('_fb').sent) once('_fb', 'sent', 10, 10, 'Fikr uchun rahmat!');
    $('#fbOut').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };
  $('#fbCopy').onclick = async () => { try { await navigator.clipboard.writeText($('#fbCode').textContent); toast('Nusxalandi'); } catch (e) { toast('Kodni belgilab, qoʻlda nusxalang'); } };
};

/* ---------- REYTING ---------- */
let rkMode = 'st', rkPer = 'week', rkCls = '';
function lbRow(n, name, sub, pts, me) { return `<div class="row${me ? ' me' : ''}"><span class="rk ${n <= 3 ? 'g' + n : ''}">${n <= 3 ? ['🥇', '🥈', '🥉'][n - 1] : n}</span><span class="tx"><b>${esc(name)}</b><small>${esc(sub)}</small></span><span class="pts">${pts}</span></div>`; }
R.reyting = () => {
  const myCls = S.role === 'st' && myReq() && myReq().status === 'approved' ? myReq().nom : '';
  const k = rkPer === 'week' ? .3 : 1;
  let rows;
  const live = ONLINE && BOARD && BOARD.length;
  if (live && rkMode === 'st') {
    rows = BOARD.filter(o => !rkCls || o.cls === rkCls).map(o => [o.uid === S.uid ? o.name + ' (siz)' : o.name, o.cls + ' sinf', o.uid === S.uid ? S.xp : o.xp, o.uid === S.uid]);
  } else if (live) {
    const agg = {}; BOARD.forEach(o => { agg[o.cls] = (agg[o.cls] || 0) + (o.uid === S.uid ? S.xp : o.xp); });
    rows = Object.entries(agg).map(([c, v]) => [c + ' sinf', 'Informatika 5-sinf', v, c === myCls]);
  } else if (rkMode === 'st') {
    rows = D.oquvchilar.filter(o => !rkCls || o[1] === rkCls).map(o => [o[0], o[1] + ' sinf', Math.round(o[2] * k), false]);
    if (S.role === 'st' && S.xp > 0 && (!rkCls || rkCls === myCls)) rows.push([S.name + ' (siz)', (myCls ? myCls + ' sinf' : 'sinfsiz'), S.xp, true]);
  } else rows = D.sinflar.map(c => [c[0] + ' sinf', 'Informatika 5-sinf', Math.round(c[1] * k) + (c[0] === myCls ? S.xp : 0), c[0] === myCls]);
  rows.sort((a, b) => b[2] - a[2]);
  V(`<div class="card head"><div><h2>${rkMode === 'st' ? 'Oʻquvchilar' : 'Sinflar'} reytingi</h2><p>Testlar, baraban va tezkor raundda toʻplangan ⭐ XP boʻyicha</p></div><div class="tog"><button data-p="week" class="${rkPer === 'week' ? 'on' : ''}">Bu hafta</button><button data-p="all" class="${rkPer === 'all' ? 'on' : ''}">Mavsum</button></div></div>
  <div class="seg" style="margin-top:12px"><button data-m="st" class="${rkMode === 'st' ? 'on' : ''}">🎒 Oʻquvchilar</button><button data-m="cl" class="${rkMode === 'cl' ? 'on' : ''}">👥 Sinflar</button></div>
  ${rkMode === 'st' ? `<select id="rkc" aria-label="Sinf filtri"><option value="">Barcha sinflar</option>${(live ? [...new Set(BOARD.map(o => o.cls))] : D.sinflar.map(c => c[0])).map(c => `<option ${rkCls === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select>` : ''}
  ${S.role === 'st' && !S.xp ? '<div class="notice">🏆<span>Siz hali roʻyxatda yoʻqsiz</span><button class="btn sm" data-go="#viktorina">Mashq qilish</button></div>' : ''}
  <div class="lb" style="margin-top:12px">${rows.map((r, i) => lbRow(i + 1, r[0], r[1], r[2], r[3])).join('')}</div>
  <p class="mut small">${live ? 'Haqiqiy natijalar · har bir oʻquvchi sinfga qoʻshilgach roʻyxatga tushadi.' : 'Boshqa oʻquvchilar maʼlumoti namunaviy (shartli).'}</p>`);
  if (ONLINE && !R.reyting.busy) { R.reyting.busy = true; loadBoard().then(() => { if (location.hash === '#reyting') R.reyting(); setTimeout(() => { R.reyting.busy = false; }, 5000); }); }
  $$('.tog button').forEach(b => b.onclick = () => { rkPer = b.dataset.p; R.reyting(); });
  $$('[data-m]').forEach(b => b.onclick = () => { rkMode = b.dataset.m; R.reyting(); });
  if ($('#rkc')) $('#rkc').onchange = e => { rkCls = e.target.value; R.reyting(); };
};

/* ---------- PROFIL ---------- */
R.profil = () => {
  const lv = level(), p = S.xp % 200, r = myReq();
  const roleTxt = S.role === 'te' ? 'Ustoz' : 'Oʻquvchi' + (r && r.status === 'approved' ? ' · ' + r.nom : '');
  const items = [['🏅', 'Nishonlar va sertifikatlar', S.badges.length + ' / ' + BADGES.length + ' ta olingan', 'data-go="#nishonlar"'], ['🪙', 'Tanga tarixi', 'Qachon va nima uchun tanga olingan', 'data-x="hist"'], ['💬', 'Fikr bildirish', 'Platforma haqida soʻrovnoma (3 daqiqa)', 'data-go="#fikr"'], ['📲', 'Bosh ekranga qoʻshish', 'InfoBola’ni bir bosishda oching', 'data-x="home"'], ['❓', 'Yordam kerakmi?', 'Platformadan qanday foydalanish', 'data-x="help"']];
  if (S.role === 'te') items.push(['🛠️', 'Ustoz paneli', 'Video, AI test generatori, test sinovi', 'data-go="#ustoz"']);
  items.push(['🔄', 'Rolni almashtirish', S.role === 'te' ? 'Oʻquvchi sifatida kirish' : 'Ustoz sifatida kirish', 'data-x="role"'], ['🗑️', 'Maʼlumotlarni tozalash', 'Barcha natijalarni oʻchirish', 'data-x="reset"']);
  V(`<div class="card prof"><span class="ava">${esc((S.name || '?')[0].toUpperCase())}</span><span style="flex:1;min-width:0"><b style="font-size:18px" id="pn">${esc(S.name)}</b> <button data-x="name" aria-label="Ismni oʻzgartirish">✏️</button><br><span class="chip acc" style="margin-top:4px">${esc(roleTxt)}</span></span><span class="chip">${lv}-daraja</span></div>
  <div class="grid2" style="margin-top:10px"><div class="stat g"><div class="v">${S.coin} 🪙</div><span class="mut small">tanga</span></div><div class="stat c"><div class="v">${S.xp} ⭐</div><span class="mut small">${lv + 1}-darajagacha ${200 - p} XP</span><div class="bar" style="margin-top:6px;background:#fff"><i style="width:${p / 2}%"></i></div></div></div>
  <div style="margin-top:10px">${items.map(x => `<button class="row" ${x[3]}><span class="ic">${x[0]}</span><span class="tx"><b>${x[1]}</b><small>${x[2]}</small></span><span class="go">›</span></button>`).join('')}</div>`);
  $('#view').onclick = e => {
    const x = e.target.closest('[data-x]'); if (!x) return; const k = x.dataset.x;
    if (k === 'hist') openSheet('Tanga tarixi', S.hist.length ? '<div class="card"><table><tr><th>Vaqt</th><th>Nima uchun</th><th class="num">🪙</th><th class="num">⭐</th></tr>' + S.hist.map(h => `<tr><td class="small mut">${esc(h.d)}</td><td>${esc(h.why)}</td><td class="num">+${h.coin}</td><td class="num">+${h.xp}</td></tr>`).join('') + '</table></div>' : '<p class="mut">Hali tanga yoʻq. Test ishlang yoki barabanni aylantiring!</p>');
    if (k === 'home') { if (inTG && TG.addToHomeScreen) { try { TG.addToHomeScreen(); return; } catch (e) {} } openSheet('Bosh ekranga qoʻshish', '<div class="card stack"><p style="margin:0"><b>Android (Chrome):</b> ⋮ menyu → «Bosh ekranga qoʻshish».</p><p style="margin:0"><b>iPhone (Safari):</b> «Ulashish» tugmasi → «Bosh ekranga».</p><p style="margin:0"><b>Telegram:</b> ilova menyusidagi «Bosh ekranga qoʻshish» bandini tanlang.</p></div>'); }
    if (k === 'help') openSheet('Yordam', '<div class="card stack"><p style="margin:0">📚 <b>Kutubxona</b> — boʻlim va mavzular: video, AI xulosa, oʻyin, test va AI-yordamchi.</p><p style="margin:0">⚡ <b>Viktorina</b> — mavzu testlari, omad barabani, tezkor raund va aralash test.</p><p style="margin:0">👥 <b>Sinflarim</b> — sinfga qoʻshilish, imtihonlar va sinf reytingi.</p><p style="margin:0">🏆 <b>Reyting</b> — XP boʻyicha oʻquvchilar va sinflar bellashuvi.</p><p style="margin:0">🪙 Tanga va ⭐ XP har bir toʻgʻri javob, oʻyin va kunlik vazifa uchun beriladi.</p></div>');
    if (k === 'role') { S.role = S.role === 'te' ? 'st' : 'te'; if (S.role === 'te') { S.role = null; save(); location.hash = ''; route(); setTimeout(() => { const b = $('.role[data-r="te"]'); b && b.click(); }, 0); return; } save(); route(); toast('Oʻquvchi rejimi'); }
    if (k === 'name') openSheet('Ismni oʻzgartirish', `<form class="card stack" id="nf"><input id="nn" maxlength="30" value="${esc(S.name)}" aria-label="Ism"><button class="btn wide">Saqlash</button></form>`, b => { $('#nf', b).onsubmit = ev => { ev.preventDefault(); const n = $('#nn', b).value.trim(); if (n) { S.name = n; save(); closeSheet(); R.profil(); } }; });
    if (k === 'reset') openSheet('Maʼlumotlarni tozalash', '<div class="card stack"><p style="margin:0">Barcha tanga, XP, nishon va natijalar shu qurilmadan oʻchiriladi. Bu amalni qaytarib boʻlmaydi.</p><button class="btn wide" style="background:var(--bad)" id="rs">Ha, tozalash</button><button class="btn ghost wide" id="rc">Bekor qilish</button></div>', b => { $('#rc', b).onclick = closeSheet; $('#rs', b).onclick = () => { S = Object.assign({}, DEF); save(); closeSheet(); location.hash = ''; route(); }; });
  };
};
R.nishonlar = () => {
  const certs = D.bolimlar.filter(b => S.badges.includes('cert-' + b.id));
  V(`<button class="back" data-go="#profil">‹ Profil</button>
  <div class="card head"><div><h2>Nishonlar va sertifikatlar</h2><p>Kunlik seriya: 🔥 ${streak()} kun · ${S.badges.length} ta nishon</p></div></div>
  <h2 class="sec">Nishonlar</h2><div class="badges">${BADGES.filter(b => !b[0].startsWith('cert')).map(([id, ic, t, d]) => `<div class="bdg ${S.badges.includes(id) ? '' : 'off'}"><i>${ic}</i>${esc(t)}<small>${esc(d)}</small></div>`).join('')}</div>
  <h2 class="sec">Sertifikatlar</h2>
  ${certs.length ? certs.map(b => `<div class="cert" style="margin-bottom:10px">📜<b>${esc(b.nom)}</b><span>boʻlimini muvaffaqiyatli tamomlagani uchun</span><br><b>${esc(S.name)}</b><small class="mut">InfoBola · 5-sinf informatika</small></div>`).join('') : '<div class="card mut">Boʻlimdagi barcha mavzu testlarini 80% va undan yuqori natija bilan ishlang — sertifikat shu yerda paydo boʻladi.</div>'}
  <div class="stack" style="margin-top:10px">${D.bolimlar.map(b => { const ok = b.mavzular.filter(id => (S.best[id] || 0) >= 80).length; return `<div class="row"><span class="ic" style="background:${grad(b)}">${b.ic}</span><span class="tx"><b>${esc(b.nom)}</b><small>${ok} / ${b.mavzular.length} mavzu 80%+</small><div class="bar" style="margin-top:6px"><i style="width:${ok / b.mavzular.length * 100}%"></i></div></span></div>`; }).join('')}</div>`);
};

/* ---------- ishga tushirish ---------- */
window.IB = { D, get S() { return S; } };
if (S.role) { active(); save(); }
route(); hud(); checkBadges();
ready.then(async () => { if (!ONLINE) return; await refreshMe(); syncSoon(); if (S.role && !/^#(quiz|tezkor)/.test(location.hash)) route(); });
})();
