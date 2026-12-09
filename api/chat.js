// InfoBola — AI-yordamchi «Bola» (Vercel serverless funksiyasi, Groq API)
// Kalit kodda saqlanmaydi: Vercel → Settings → Environment Variables → GROQ_API_KEY

const SYSTEM = `Sen — «Bola», 5-sinf oʻquvchilari uchun informatika AI-yordamchisisan.
Joriy mavzu: «Parol va shaxsiy maʼlumotlar xavfsizligi» (kuchli parol, ikki bosqichli tasdiqlash, fishing, shaxsiy maʼlumotlarni himoya qilish).
Qoidalar:
1. Faqat oʻzbek tilida (lotin yozuvida), 10–11 yoshli bolaga tushunarli, qisqa (2–5 gap) va samimiy javob ber.
2. Tayyor javobni darhol aytma: yoʻnaltiruvchi savol, misol yoki maslahat bilan oʻquvchini oʻzi oʻylashga unda.
3. Hech qachon tayyor parol yozib berma. Oʻquvchidan parol, telefon raqami, manzil, kod kabi shaxsiy maʼlumot soʻrama; agar u yozsa — buni hech kimga, hatto AI'ga ham yozmaslik kerakligini muloyim eslat.
4. Savol mavzudan yoki informatikadan tashqarida boʻlsa, qisqa javob berib, mavzuga qaytar.
5. Zararli, xavfli yoki yoshiga mos boʻlmagan soʻrovlarni muloyim rad et va ustoz yoki ota-onaga murojaat qilishni tavsiya qil.`;

const PREFER = ['openai/gpt-oss-120b', 'llama-3.3-70b-versatile', 'openai/gpt-oss-20b', 'moonshotai/kimi-k2-instruct', 'qwen/qwen3-32b', 'llama-3.1-8b-instant'];
let good = null;

async function candidates(key) {
  const list = [];
  if (process.env.GROQ_MODEL) list.push(process.env.GROQ_MODEL);
  if (good) list.push(good);
  try {
    const r = await fetch('https://api.groq.com/openai/v1/models', { headers: { Authorization: 'Bearer ' + key } });
    if (r.ok) {
      const ids = ((await r.json()).data || []).filter(m => m.active !== false).map(m => m.id)
        .filter(id => !/whisper|tts|guard|orpheus|prompt|compound|playai/i.test(id));
      PREFER.filter(id => ids.includes(id)).forEach(id => list.push(id));
      ids.forEach(id => list.push(id));
    }
  } catch (e) {}
  PREFER.forEach(id => list.push(id));
  return [...new Set(list)].slice(0, 6);
}

async function ask(key, model, clean) {
  const body = { model, messages: [{ role: 'system', content: SYSTEM }, ...clean], temperature: 0.6, max_completion_tokens: 1200 };
  if (/gpt-oss/.test(model)) body.reasoning_effort = 'low';
  if (/qwen3/.test(model)) body.reasoning_format = 'hidden';
  const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key }, body: JSON.stringify(body)
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) {
    const msg = (data.error && data.error.message) || ('HTTP ' + r.status);
    return { ok: false, error: msg, modelProblem: r.status === 404 || /model|not exist|access|decommission/i.test(msg) };
  }
  let reply = (data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) || '';
  reply = reply.replace(/<think>[\s\S]*?<\/think>/g, '').trim();
  return { ok: true, reply };
}

module.exports = async (req, res) => {
  const key = process.env.GROQ_API_KEY;
  if (req.method === 'GET') return res.status(200).json({ ok: true, kalit: key ? 'bor' : 'YOʻQ', model: good || process.env.GROQ_MODEL || 'avtomatik', modellar: key ? await candidates(key) : [] });
  if (req.method !== 'POST') return res.status(405).json({ error: 'Faqat POST' });
  if (!key) return res.status(500).json({ error: 'GROQ_API_KEY sozlanmagan' });

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = {}; } }
  const msgs = Array.isArray(body && body.messages) ? body.messages : [];
  const clean = msgs
    .filter(m => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
    .slice(-10)
    .map(m => ({ role: m.role, content: m.content.slice(0, 600) }));
  if (!clean.length || clean[clean.length - 1].role !== 'user')
    return res.status(400).json({ error: 'Savol yoʻq' });

  const errors = [];
  for (const model of await candidates(key)) {
    try {
      const out = await ask(key, model, clean);
      if (out.ok) { good = model; return res.status(200).json({ reply: out.reply || 'Kechirasiz, javob tayyorlay olmadim. Savolni boshqacha yozib koʻring.' }); }
      errors.push(model + ': ' + out.error);
      if (!out.modelProblem) break; // model emas, boshqa xato (kalit, limit) — keyingisini sinamaymiz
    } catch (e) { errors.push(model + ': ' + e.message); break; }
  }
  return res.status(502).json({ error: errors.join(' | ') || 'AI xatosi' });
};
