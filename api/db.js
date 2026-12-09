// InfoBola — maʼlumotlar bazasi API (Vercel serverless)
// Neon Postgres (DATABASE_URL) yoki Upstash Redis (KV_REST_API_URL/TOKEN) — qaysi biri ulangan boʻlsa, oʻshani ishlatadi.
// Ixtiyoriy: TEACHER_CODE — ustoz kirish kodi (standart: USTOZ).

const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const PG = process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.NEON_DATABASE_URL;
const TEACHER = (process.env.TEACHER_CODE || 'USTOZ').toUpperCase();
const HAS_DB = !!((URL_ && TOKEN) || PG);

// --- Upstash Redis (REST) ---
async function redis(cmd) {
  const res = await fetch(URL_, { method: 'POST', headers: { Authorization: 'Bearer ' + TOKEN, 'Content-Type': 'application/json' }, body: JSON.stringify(cmd) });
  const j = await res.json().catch(() => ({}));
  if (!res.ok || j.error) throw new Error(j.error || ('Redis HTTP ' + res.status));
  return j.result;
}

// --- Neon Postgres: Redis buyruqlarining kichik toʻplami bitta jadvalda ---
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
    case 'GET': { const r = await q("SELECT v FROM ib_kv WHERE k=$1 AND f=''", [k]); return r.length ? r[0].v : null; }
    case 'SET': await q("INSERT INTO ib_kv(k,f,v) VALUES($1,'',$2) ON CONFLICT (k,f) DO UPDATE SET v=EXCLUDED.v", [k, f]); return 'OK';
    case 'HGET': { const r = await q('SELECT v FROM ib_kv WHERE k=$1 AND f=$2', [k, f]); return r.length ? r[0].v : null; }
    case 'HSET': await q('INSERT INTO ib_kv(k,f,v) VALUES($1,$2,$3) ON CONFLICT (k,f) DO UPDATE SET v=EXCLUDED.v', [k, f, v]); return 1;
    case 'HSETNX': { const r = await q('INSERT INTO ib_kv(k,f,v) VALUES($1,$2,$3) ON CONFLICT (k,f) DO NOTHING RETURNING k', [k, f, v]); return r.length; }
    case 'HDEL': await q('DELETE FROM ib_kv WHERE k=$1 AND f=$2', [k, f]); return 1;
    case 'HEXISTS': { const r = await q('SELECT 1 FROM ib_kv WHERE k=$1 AND f=$2', [k, f]); return r.length; }
    case 'HGETALL': { const r = await q("SELECT f, v FROM ib_kv WHERE k=$1 AND f<>'' ORDER BY f", [k]); return r.flatMap(x => [x.f, x.v]); }
    case 'RPUSH': await q('INSERT INTO ib_kv(k,f,v) VALUES($1,$2,$3)', [k, String(Date.now()).padStart(15, '0') + Math.random().toString(36).slice(2, 8), f]); return 1;
    case 'LRANGE': { const r = await q("SELECT v FROM ib_kv WHERE k=$1 AND f<>'' ORDER BY f", [k]); return r.map(x => x.v); }
    case 'LTRIM': await q("DELETE FROM ib_kv WHERE k=$1 AND f IN (SELECT f FROM ib_kv WHERE k=$1 AND f<>'' ORDER BY f DESC OFFSET 300)", [k]); return 'OK';
    case 'DEL': await q('DELETE FROM ib_kv WHERE k=$1', [k]); return 1;
  }
  throw new Error('Qoʻllab-quvvatlanmaydigan buyruq: ' + c);
}
const r = (...cmd) => (URL_ && TOKEN) ? redis(cmd) : pg(cmd);
const J = s => { try { return JSON.parse(s); } catch (e) { return null; } };
const hall = async key => { const a = (await r('HGETALL', key)) || []; const o = {}; for (let i = 0; i < a.length; i += 2) o[a[i]] = J(a[i + 1]); return o; };
const str = (v, n) => String(v == null ? '' : v).replace(/[<>]/g, '').trim().slice(0, n);
const code6 = v => str(v, 6).toUpperCase().replace(/[^A-Z0-9]/g, '');
const uidOk = v => /^[a-z0-9]{8,32}$/i.test(String(v || ''));
const now = () => new Date().toLocaleString('uz-UZ', { timeZone: 'Asia/Tashkent', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

async function ensureDefault() { await r('HSETNX', 'classes', 'BOLA5A', JSON.stringify({ nom: '5-A', code: 'BOLA5A' })); }
async function classOf(code) { const c = await r('HGET', 'classes', code); return J(c); }

const A = {};
// --- umumiy ---
A.tlogin = async (b) => ({ ok: true });
A.classinfo = async (b) => { const c = await classOf(code6(b.code)); return c ? { ok: true, nom: c.nom } : { ok: false, error: 'Bunday sinf topilmadi' }; };

// --- o'quvchi ---
A.join = async (b) => {
  const code = code6(b.code), name = str(b.name, 30);
  if (!uidOk(b.uid) || !name) return { ok: false, error: 'Maʼlumot toʻliq emas' };
  const c = await classOf(code); if (!c) return { ok: false, error: 'Bunday sinf topilmadi. Kodni ustozingizdan qayta soʻrang.' };
  const old = J(await r('GET', 'stu:' + b.uid));
  if (old && old.code && old.code !== code) { await r('HDEL', 'reqs:' + old.code, b.uid); await r('HDEL', 'members:' + old.code, b.uid); }
  const req = { uid: b.uid, name, time: now(), status: 'pending' };
  await r('HSET', 'reqs:' + code, b.uid, JSON.stringify(req));
  await r('SET', 'stu:' + b.uid, JSON.stringify({ ...(old || {}), uid: b.uid, name, code, status: 'pending' }));
  return { ok: true, nom: c.nom, status: 'pending' };
};
A.me = async (b) => {
  if (!uidOk(b.uid)) return { ok: false };
  const s = J(await r('GET', 'stu:' + b.uid)); if (!s || !s.code) return { ok: true, status: null };
  const c = await classOf(s.code);
  return { ok: true, status: s.status, code: s.code, nom: c ? c.nom : s.code };
};
A.leave = async (b) => {
  if (!uidOk(b.uid)) return { ok: false };
  const s = J(await r('GET', 'stu:' + b.uid));
  if (s && s.code) { await r('HDEL', 'reqs:' + s.code, b.uid); await r('HDEL', 'members:' + s.code, b.uid); s.code = null; s.status = null; await r('SET', 'stu:' + b.uid, JSON.stringify(s)); }
  return { ok: true };
};
A.sync = async (b) => {
  if (!uidOk(b.uid)) return { ok: false };
  const s = J(await r('GET', 'stu:' + b.uid)) || { uid: b.uid };
  s.name = str(b.name, 30) || s.name; s.xp = Math.max(0, Math.min(1e6, +b.xp || 0)); s.coin = Math.max(0, Math.min(1e6, +b.coin || 0));
  s.tests = Math.max(0, Math.min(100, +b.tests || 0)); s.avg = Math.max(0, Math.min(100, +b.avg || 0)); s.seen = now();
  await r('SET', 'stu:' + b.uid, JSON.stringify(s));
  if (s.code && s.status === 'approved') await r('HSET', 'members:' + s.code, b.uid, JSON.stringify({ name: s.name, xp: s.xp, coin: s.coin, tests: s.tests, avg: s.avg, seen: s.seen }));
  return { ok: true };
};
A.board = async () => {
  const cls = await hall('classes'), out = [];
  for (const code of Object.keys(cls)) { const m = await hall('members:' + code); for (const [uid, v] of Object.entries(m)) if (v) out.push({ uid, name: v.name, xp: v.xp || 0, cls: cls[code].nom }); }
  out.sort((a, b) => b.xp - a.xp); return { ok: true, list: out.slice(0, 100) };
};
A.fbsend = async (b) => { const c = str(b.fb, 3000); if (!c.startsWith('IBFIKR1;')) return { ok: false }; await r('RPUSH', 'fb', c); await r('LTRIM', 'fb', -300, -1); return { ok: true }; };

// --- ustoz (kod talab qilinadi) ---
const T = {};
T.classes = async () => {
  const cls = await hall('classes'), out = [];
  for (const [code, c] of Object.entries(cls)) {
    const reqs = await hall('reqs:' + code), mem = await hall('members:' + code);
    out.push({ code, nom: c.nom, members: Object.entries(mem).map(([uid, v]) => ({ uid, ...v })).sort((a, b) => (b.xp || 0) - (a.xp || 0)),
      pending: Object.values(reqs).filter(x => x && x.status === 'pending') });
  }
  return { ok: true, classes: out };
};
T.classadd = async (b) => {
  const nom = str(b.nom, 12); if (!nom) return { ok: false, error: 'Sinf nomini yozing' };
  let code; do { code = Array.from({ length: 6 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join(''); } while (await r('HEXISTS', 'classes', code));
  await r('HSET', 'classes', code, JSON.stringify({ nom, code })); return { ok: true, code, nom };
};
T.decide = async (b) => {
  const code = code6(b.code), status = b.status === 'approved' ? 'approved' : 'rejected';
  if (!uidOk(b.uid)) return { ok: false };
  const req = J(await r('HGET', 'reqs:' + code, b.uid)); if (!req) return { ok: false, error: 'Soʻrov topilmadi' };
  req.status = status; await r('HSET', 'reqs:' + code, b.uid, JSON.stringify(req));
  const s = J(await r('GET', 'stu:' + b.uid)) || { uid: b.uid, name: req.name, code };
  if (s.code === code) { s.status = status; await r('SET', 'stu:' + b.uid, JSON.stringify(s)); }
  if (status === 'approved') await r('HSET', 'members:' + code, b.uid, JSON.stringify({ name: s.name || req.name, xp: s.xp || 0, coin: s.coin || 0, tests: s.tests || 0, avg: s.avg || 0, seen: s.seen || '' }));
  else await r('HDEL', 'members:' + code, b.uid);
  return { ok: true };
};
T.remove = async (b) => { const code = code6(b.code); if (!uidOk(b.uid)) return { ok: false }; await r('HDEL', 'members:' + code, b.uid); await r('HDEL', 'reqs:' + code, b.uid); const s = J(await r('GET', 'stu:' + b.uid)); if (s && s.code === code) { s.status = 'rejected'; await r('SET', 'stu:' + b.uid, JSON.stringify(s)); } return { ok: true }; };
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
    if (A[b.action]) {
      if (b.action === 'tlogin' && String(b.pass || '').toUpperCase() !== TEACHER) return res.status(403).json({ ok: false, error: 'Kirish kodi notoʻgʻri' });
      return res.status(200).json(await A[b.action](b));
    }
    if (T[b.action]) {
      if (String(b.pass || '').toUpperCase() !== TEACHER) return res.status(403).json({ ok: false, error: 'Ustoz kodi notoʻgʻri' });
      return res.status(200).json(await T[b.action](b));
    }
    return res.status(400).json({ ok: false, error: 'Nomaʼlum amal' });
  } catch (e) { return res.status(500).json({ ok: false, error: e.message }); }
};
