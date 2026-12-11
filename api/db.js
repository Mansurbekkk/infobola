// InfoBola — server API (Vercel serverless): foydalanuvchilar, sinflar, darslar, vazifalar, natijalar.
// Baza: Neon Postgres (DATABASE_URL / POSTGRES_URL) yoki Upstash Redis (KV_REST_API_URL / KV_REST_API_TOKEN).
// Ustoz (administrator) hisobi: TEACHER_LOGIN, TEACHER_PASSWORD va TEACHER_NAME muhit oʻzgaruvchilari (koʻrsatilmasa — standart hisob).
const crypto = require('crypto');

const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const PG = process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.NEON_DATABASE_URL;
const HAS_DB = !!((URL_ && TOKEN) || PG);
const T_LOGIN = (process.env.TEACHER_LOGIN || 'ustoz').toLowerCase();
const T_NAME = process.env.TEACHER_NAME || 'Axmadaliyeva Sevaraxon Muhammadjon qizi';
const T_SALT = '0c5b26455d4e1cbb20eb39b0';
const T_HASH = '69adf9c0933e814446924bfa28065ed328af2dbad4514188d5c0d704bc9e77ba';

/* ---------- saqlash qatlami ---------- */
async function redis(cmd) {
  const res = await fetch(URL_, { method: 'POST', headers: { Authorization: 'Bearer ' + TOKEN, 'Content-Type': 'application/json' }, body: JSON.stringify(cmd) });
  const j = await res.json().catch(() => ({}));
  if (!res.ok || j.error) throw new Error(j.error || ('Redis HTTP ' + res.status));
  return j.result;
}
let sqlFn = null, pgReady = null;
async function q(text, params = []) {
  if (!sqlFn) { const { neon } = require('@neondatabase/serverless'); sqlFn = neon(PG); }
  const rows = sqlFn.query ? await sqlFn.query(text, params) : await sqlFn(text, params);
  return Array.isArray(rows) ? rows : (rows && rows.rows) || [];
}
async function pg(cmd) {
  if (!pgReady) pgReady = q("CREATE TABLE IF NOT EXISTS ib_kv (k text NOT NULL, f text NOT NULL DEFAULT '', v text, PRIMARY KEY (k, f))").catch(e => { pgReady = null; throw e; });
  await pgReady;
  const [c, k, f, v] = cmd;
  switch (c) {
    case 'PING': await q('SELECT 1'); return 'PONG';
    case 'GET': { const x = await q("SELECT v FROM ib_kv WHERE k=$1 AND f=''", [k]); return x.length ? x[0].v : null; }
    case 'SET': await q("INSERT INTO ib_kv(k,f,v) VALUES($1,'',$2) ON CONFLICT (k,f) DO UPDATE SET v=EXCLUDED.v", [k, f]); return 'OK';
    case 'HGET': { const x = await q('SELECT v FROM ib_kv WHERE k=$1 AND f=$2', [k, f]); return x.length ? x[0].v : null; }
    case 'HSET': await q('INSERT INTO ib_kv(k,f,v) VALUES($1,$2,$3) ON CONFLICT (k,f) DO UPDATE SET v=EXCLUDED.v', [k, f, v]); return 1;
    case 'HSETNX': { const x = await q('INSERT INTO ib_kv(k,f,v) VALUES($1,$2,$3) ON CONFLICT (k,f) DO NOTHING RETURNING k', [k, f, v]); return x.length; }
    case 'HDEL': await q('DELETE FROM ib_kv WHERE k=$1 AND f=$2', [k, f]); return 1;
    case 'HEXISTS': { const x = await q('SELECT 1 FROM ib_kv WHERE k=$1 AND f=$2', [k, f]); return x.length; }
    case 'HGETALL': { const x = await q("SELECT f, v FROM ib_kv WHERE k=$1 AND f<>'' ORDER BY f", [k]); return x.flatMap(y => [y.f, y.v]); }
    case 'RPUSH': await q('INSERT INTO ib_kv(k,f,v) VALUES($1,$2,$3)', [k, String(Date.now()).padStart(15, '0') + Math.random().toString(36).slice(2, 8), f]); return 1;
    case 'LRANGE': { const x = await q("SELECT v FROM ib_kv WHERE k=$1 AND f<>'' ORDER BY f", [k]); return x.map(y => y.v); }
    case 'LTRIM': await q("DELETE FROM ib_kv WHERE k=$1 AND f IN (SELECT f FROM ib_kv WHERE k=$1 AND f<>'' ORDER BY f DESC OFFSET 300)", [k]); return 'OK';
    case 'DEL': await q('DELETE FROM ib_kv WHERE k=$1', [k]); return 1;
  }
  throw new Error('Buyruq qoʻllab-quvvatlanmaydi: ' + c);
}
const r = (...cmd) => (URL_ && TOKEN) ? redis(cmd) : pg(cmd);
const J = s => { try { return JSON.parse(s); } catch (e) { return null; } };
const hall = async key => { const a = (await r('HGETALL', key)) || []; const o = {}; for (let i = 0; i < a.length; i += 2) { const v = J(a[i + 1]); if (v) o[a[i]] = v; } return o; };
const hget = async (k, f) => J(await r('HGET', k, f));
const hset = (k, f, v) => r('HSET', k, f, JSON.stringify(v));

/* ---------- yordamchilar ---------- */
const str = (v, n) => String(v == null ? '' : v).replace(/[<>]/g, '').trim().slice(0, n);
const code6 = v => str(v, 8).toUpperCase().replace(/[^A-Z0-9]/g, '');
const now = () => new Date().toLocaleString('uz-UZ', { timeZone: 'Asia/Tashkent', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
const nid = () => Date.now().toString(36) + crypto.randomBytes(3).toString('hex');
const hash = (pw, salt) => crypto.scryptSync(String(pw), salt, 32).toString('hex');
const same = (a, b) => { const x = Buffer.from(a, 'hex'), y = Buffer.from(b, 'hex'); return x.length === y.length && crypto.timingSafeEqual(x, y); };
function teacherOk(login, pw) {
  if (String(login || '').toLowerCase() !== T_LOGIN) return false;
  if (process.env.TEACHER_PASSWORD) { const a = crypto.createHash('sha256').update(String(pw)).digest(), b = crypto.createHash('sha256').update(process.env.TEACHER_PASSWORD).digest(); return crypto.timingSafeEqual(a, b); }
  return same(hash(pw, T_SALT), T_HASH);
}
async function ensureDefault() { await r('HSETNX', 'classes', 'BOLA5A', JSON.stringify({ nom: '5-A', code: 'BOLA5A' })); }
async function newSession(u) { const t = crypto.randomBytes(24).toString('hex'); await hset('sess', t, { uid: u.uid, role: u.role, exp: Date.now() + 60 * 864e5 }); return t; }
async function auth(b) {
  const t = String(b.token || ''); if (!/^[a-f0-9]{48}$/.test(t)) return null;
  const s = await hget('sess', t); if (!s || s.exp < Date.now()) return null;
  if (s.role === 'te') return { uid: 'teacher', role: 'te', name: T_NAME, login: T_LOGIN };
  const login = await r('HGET', 'uids', s.uid); if (!login) return null;
  const u = await hget('users', login); return u ? Object.assign(u, { role: 'st' }) : null;
}
const visible = (x, cls) => !x.cls || x.cls === 'all' || x.cls === cls;
function cleanTest(arr) {
  return (Array.isArray(arr) ? arr : []).slice(0, 40).map(t => ({ q: str(t.q, 300), o: (Array.isArray(t.o) ? t.o : []).slice(0, 4).map(o => str(o, 160)), a: Math.max(0, Math.min(3, +t.a || 0)) }))
    .filter(t => t.q && t.o.length >= 2 && t.o.every(Boolean) && t.a < t.o.length);
}
const pub = u => ({ uid: u.uid, login: u.login, name: u.name, cls: u.cls, role: u.role });

/* ---------- ochiq amallar ---------- */
const P = {};
const ADM_DEF = { name: T_NAME, lavozim: 'Platforma muallifi va administratori', school: 'Toshkent shahar Uchtepa tumani 238-maktab', email: 'akhmadaliyevasevaraxon@gmail.com', phone: '+998 88 872 48 48' };
const getAdm = async () => Object.assign({}, ADM_DEF, (await hget('cfg', 'admin2')) || {});
P.author = async () => ({ ok: true, author: await getAdm() });
P.classlist = async () => ({ ok: true, list: Object.values(await hall('classes')).map(c => ({ code: c.code, nom: c.nom })).sort((a, b) => a.nom.localeCompare(b.nom)) });
P.register = async (b) => {
  const login = str(b.login, 20).toLowerCase(), name = str(b.name, 40), pw = String(b.password || ''), cls = code6(b.cls);
  if (!/^[a-z0-9_.]{3,20}$/.test(login)) return { ok: false, error: 'Login 3–20 ta lotin harfi, raqam yoki _ belgisidan iborat boʻlsin.' };
  if (login === T_LOGIN) return { ok: false, error: 'Bu login band.' };
  if (name.length < 2) return { ok: false, error: 'Ism-familiyangizni yozing.' };
  if (pw.length < 6 || pw.length > 64) return { ok: false, error: 'Parol kamida 6 ta belgidan iborat boʻlsin.' };
  const c = await hget('classes', cls); if (!c) return { ok: false, error: 'Sinfni roʻyxatdan tanlang.' };
  const salt = crypto.randomBytes(12).toString('hex'), uid = nid();
  const u = { uid, login, name, cls, salt, hash: hash(pw, salt), created: now() };
  const ok = await r('HSETNX', 'users', login, JSON.stringify(u)); if (!ok) return { ok: false, error: 'Bu login band. Boshqasini tanlang.' };
  await r('HSET', 'uids', uid, login);
  await hset('members:' + cls, uid, { name, login, xp: 0, coin: 0, tests: 0, avg: 0, seen: now(), seenTs: Date.now() });
  return { ok: true, token: await newSession({ uid, role: 'st' }), user: pub(Object.assign(u, { role: 'st' })), clsNom: c.nom };
};
P.login = async (b) => {
  const login = str(b.login, 20).toLowerCase(), pw = String(b.password || '');
  if (teacherOk(login, pw)) return { ok: true, token: await newSession({ uid: 'teacher', role: 'te' }), user: { uid: 'teacher', login, name: T_NAME, role: 'te' } };
  const u = await hget('users', login);
  if (!u || !same(hash(pw, u.salt), u.hash)) return { ok: false, error: 'Login yoki parol notoʻgʻri.' };
  return { ok: true, token: await newSession({ uid: u.uid, role: 'st' }), user: pub(Object.assign(u, { role: 'st' })) };
};

/* ---------- kirgan foydalanuvchi ---------- */
const U = {};
U.logout = async (b) => { await r('HDEL', 'sess', String(b.token)); return { ok: true }; };
U.boot = async (b, u) => {
  if (u.role === 'te') { const a = await getAdm(); return { ok: true, user: Object.assign({}, u, { name: a.name }), author: a }; }
  const c = await hget('classes', u.cls), lessons = Object.values(await hall('lessons')).filter(x => visible(x, u.cls));
  const tasks = Object.values(await hall('tasks')).filter(x => visible(x, u.cls));
  for (const t of tasks) t.my = await hget('res:' + t.id, u.uid);
  return { ok: true, user: pub(u), clsNom: c ? c.nom : u.cls, lessons, tasks, progress: J(await r('GET', 'prog:' + u.uid)) };
};
U.board = async () => {
  const cls = await hall('classes'), out = [];
  for (const code of Object.keys(cls)) { const m = await hall('members:' + code); for (const [uid, v] of Object.entries(m)) out.push({ uid, name: v.name, xp: v.xp || 0, cls: cls[code].nom }); }
  out.sort((a, b) => b.xp - a.xp); return { ok: true, list: out.slice(0, 200) };
};
U.fbsend = async (b) => { const c = str(b.fb, 3000); if (!c.startsWith('IBFIKR1;')) return { ok: false }; await r('RPUSH', 'fb', c); await r('LTRIM', 'fb', -300, -1); return { ok: true }; };

/* ---------- oʻquvchi ---------- */
const S = {};
S.sync = async (b, u) => {
  const p = b.progress && typeof b.progress === 'object' ? b.progress : null;
  if (p) { const s = JSON.stringify(p); if (s.length < 60000) await r('SET', 'prog:' + u.uid, s); }
  const best = p && p.best ? Object.values(p.best).filter(v => typeof v === 'number') : [];
  await hset('members:' + u.cls, u.uid, { name: u.name, login: u.login, xp: Math.max(0, Math.min(1e6, +(p && p.xp) || 0)), coin: Math.max(0, Math.min(1e6, +(p && p.coin) || 0)), tests: best.length, avg: best.length ? Math.round(best.reduce((a, c) => a + c, 0) / best.length) : 0, seen: now(), seenTs: Date.now() });
  return { ok: true };
};
S.submit = async (b, u) => {
  const id = str(b.task, 40), t = await hget('tasks', id); if (!t || !visible(t, u.cls)) return { ok: false, error: 'Vazifa topilmadi' };
  const total = Math.max(1, Math.min(100, +b.total || 1)), score = Math.max(0, Math.min(total, +b.score || 0)), pct = Math.round(score / total * 100);
  const old = await hget('res:' + id, u.uid);
  const rec = { name: u.name, login: u.login, cls: u.cls, score, total, pct, time: now(), ts: Date.now(), tries: ((old && old.tries) || 0) + 1 };
  if (old && old.pct > pct) { old.tries = rec.tries; old.last = pct; await hset('res:' + id, u.uid, old); return { ok: true, res: old }; }
  await hset('res:' + id, u.uid, rec); return { ok: true, res: rec };
};

/* ---------- ustoz ---------- */
const T = {};
T.profsave = async (b) => {
  const a = { name: str(b.name, 60) || T_NAME, lavozim: str(b.lavozim, 80), school: str(b.school, 120), email: str(b.email, 80), phone: str(b.phone, 30) };
  if (a.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(a.email)) return { ok: false, error: 'Email notoʻgʻri kiritildi.' };
  await hset('cfg', 'admin2', a); return { ok: true, author: a };
};
T.data = async () => {
  const classes = await hall('classes'), lessons = Object.values(await hall('lessons')), tasks = Object.values(await hall('tasks'));
  const cls = [];
  for (const [code, c] of Object.entries(classes)) { const m = await hall('members:' + code); cls.push({ code, nom: c.nom, members: Object.entries(m).map(([uid, v]) => Object.assign({ uid }, v)).sort((a, b) => (b.xp || 0) - (a.xp || 0)) }); }
  for (const t of tasks) t.res = Object.entries(await hall('res:' + t.id)).map(([uid, v]) => Object.assign({ uid }, v));
  lessons.sort((a, b) => (b.ts || 0) - (a.ts || 0)); tasks.sort((a, b) => (b.ts || 0) - (a.ts || 0));
  return { ok: true, classes: cls.sort((a, b) => a.nom.localeCompare(b.nom)), lessons, tasks };
};
T.classadd = async (b) => {
  const nom = str(b.nom, 12); if (!nom) return { ok: false, error: 'Sinf nomini yozing' };
  let code; do { code = Array.from({ length: 6 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[crypto.randomInt(32)]).join(''); } while (await r('HEXISTS', 'classes', code));
  await hset('classes', code, { nom, code }); return { ok: true, code, nom };
};
T.lessonsave = async (b) => {
  const x = b.lesson || {}, id = x.id && /^[a-z0-9]{6,30}$/.test(x.id) ? x.id : nid();
  const old = await hget('lessons', id);
  const l = { id, title: str(x.title, 120), bolim: str(x.bolim, 60) || 'Ustoz darslari', ic: str(x.ic, 4) || '📘', video: str(x.video, 20).replace(/[^\w-]/g, ''), matn: (Array.isArray(x.matn) ? x.matn : []).map(s => str(s, 600)).filter(Boolean).slice(0, 30), test: cleanTest(x.test), cls: x.cls === 'all' ? 'all' : code6(x.cls) || 'all', created: old ? old.created : now(), ts: old ? old.ts : Date.now(), updated: now() };
  if (!l.title) return { ok: false, error: 'Dars mavzusini yozing' };
  await hset('lessons', id, l); return { ok: true, lesson: l };
};
T.lessondel = async (b) => { await r('HDEL', 'lessons', str(b.id, 40)); return { ok: true }; };
T.tasksave = async (b) => {
  const x = b.task || {}, id = x.id && /^[a-z0-9]{6,30}$/.test(x.id) ? x.id : nid();
  const old = await hget('tasks', id);
  const t = { id, title: str(x.title, 120), kind: ['dars', 'test', 'nazorat'].includes(x.kind) ? x.kind : 'test', src: str(x.src, 50), cls: x.cls === 'all' ? 'all' : code6(x.cls) || 'all', due: str(x.due, 10), note: str(x.note, 500), created: old ? old.created : now(), ts: old ? old.ts : Date.now() };
  if (!t.title || !/^(L|T|B):[\w-]+$/.test(t.src)) return { ok: false, error: 'Vazifa nomi va manbasini tanlang' };
  await hset('tasks', id, t); return { ok: true, task: t };
};
T.taskdel = async (b) => { const id = str(b.id, 40); await r('HDEL', 'tasks', id); await r('DEL', 'res:' + id); return { ok: true }; };
T.studentdel = async (b) => {
  const uid = str(b.uid, 40), login = await r('HGET', 'uids', uid); if (!login) return { ok: false, error: 'Oʻquvchi topilmadi' };
  const u = await hget('users', login); if (u) await r('HDEL', 'members:' + u.cls, uid);
  await r('HDEL', 'users', login); await r('HDEL', 'uids', uid); await r('DEL', 'prog:' + uid); return { ok: true };
};
T.studentpass = async (b) => {
  const login = await r('HGET', 'uids', str(b.uid, 40)), pw = String(b.password || ''); if (!login) return { ok: false, error: 'Oʻquvchi topilmadi' };
  if (pw.length < 6) return { ok: false, error: 'Parol kamida 6 ta belgi' };
  const u = await hget('users', login); u.salt = crypto.randomBytes(12).toString('hex'); u.hash = hash(pw, u.salt); await hset('users', login, u); return { ok: true };
};
T.fblist = async () => ({ ok: true, list: (await r('LRANGE', 'fb', 0, -1)) || [] });
T.fbclear = async () => { await r('DEL', 'fb'); return { ok: true }; };

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!HAS_DB) return res.status(req.method === 'GET' ? 200 : 503).json({ ok: false, db: false, error: 'Maʼlumotlar bazasi ulanmagan' });
  if (req.method === 'GET') { try { await r('PING'); await ensureDefault(); return res.status(200).json({ ok: true, db: true }); } catch (e) { return res.status(200).json({ ok: false, db: false, error: e.message }); } }
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  let b = req.body; if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } } b = b || {};
  try {
    await ensureDefault();
    const a = String(b.action || '');
    if (P[a]) return res.status(200).json(await P[a](b));
    const u = await auth(b);
    if (!u) return res.status(401).json({ ok: false, error: 'Sessiya tugagan. Qayta kiring.', relogin: true });
    if (U[a]) return res.status(200).json(await U[a](b, u));
    if (S[a] && u.role === 'st') return res.status(200).json(await S[a](b, u));
    if (T[a] && u.role === 'te') return res.status(200).json(await T[a](b, u));
    return res.status(403).json({ ok: false, error: 'Ruxsat yoʻq' });
  } catch (e) { return res.status(500).json({ ok: false, error: e.message }); }
};
