# InfoBola

5-sinf informatika fani uchun interaktiv oʻquv platformasi prototipi (statik sayt).

Fayllar: `index.html`, `style.css`, `data.js`, `app.js`, `video_namuna.mp4`.

Vercel: repozitoriyni import qiling, Framework Preset — **Other**, Build Command boʻsh qoldiriladi. `index.html` ildiz papkada.

## AI-yordamchi (Groq)

`api/chat.js` — Vercel serverless funksiyasi. Vercel → Project → Settings → Environment Variables:
- `GROQ_API_KEY` — Groq kaliti (majburiy)
- `GROQ_MODEL` — ixtiyoriy, standart: `llama-3.3-70b-versatile`

Kalitni hech qachon kodga yozmang.
