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

module.exports = async (req, res) => {
  const key = process.env.GROQ_API_KEY;
  if (req.method === 'GET') return res.status(200).json({ ok: true, kalit: key ? 'bor' : 'YOʻQ', model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile' });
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

  try {
    const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
        messages: [{ role: 'system', content: SYSTEM }, ...clean],
        temperature: 0.6,
        max_tokens: 400
      })
    });
    const data = await r.json();
    if (!r.ok) return res.status(502).json({ error: (data.error && data.error.message) || 'AI xatosi' });
    const reply = data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
    return res.status(200).json({ reply: (reply || '').trim() || 'Kechirasiz, javob tayyorlay olmadim. Savolni boshqacha yozib koʻring.' });
  } catch (e) {
    return res.status(502).json({ error: 'AI bilan bogʻlanib boʻlmadi' });
  }
};
