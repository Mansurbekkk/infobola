# InfoBola

5-sinf informatika fani uchun interaktiv oʻquv platformasi (statik sayt + Vercel serverless AI).

## Boʻlimlar
- **Asosiy** — tezkor havolalar, kunlik vazifa, sinf, saqlangan fan, tayyor darslar.
- **Kutubxona** — 5 boʻlim, 17 mavzu: video, AI xulosa, topshiriq-oʻyinlar (saralash, juftini top, tartibga sol), test, AI-yordamchi.
- **Sinflarim** — oʻquvchi sinf kodi bilan soʻrov yuboradi, ustoz tasdiqlaydi; imtihonlar, sinf reytingi.
- **Viktorina** — mavzu testlari (95 savol), omad barabani, 60 soniyalik tezkor raund, aralash test.
- **Reyting** — oʻquvchilar va sinflar, haftalik/mavsumiy.
- **Profil** — tanga, XP, daraja, nishonlar va sertifikatlar, fikr bildirish soʻrovnomasi.
- **Ustoz paneli** — YouTube video biriktirish, AI test generatori, test sinovi natijalari.

Prototip kodlari: sinf — `BOLA5A`, ustoz — `USTOZ`.

## Fayllar
`index.html`, `style.css`, `data.js` (kontent), `app.js` (mantiq), `api/chat.js` (AI), `video_namuna.mp4`.

## AI-yordamchi (Groq)
Vercel → Project → Settings → Environment Variables:
- `GROQ_API_KEY` — Groq kaliti (majburiy)
- `GROQ_MODEL` — ixtiyoriy; koʻrsatilmasa, mavjud model avtomatik tanlanadi

Kalitni hech qachon kodga yozmang. Tekshirish: `/api/chat` manzilini brauzerda oching.
