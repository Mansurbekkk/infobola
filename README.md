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

Bosh sahifa → «Roʻyxatdan oʻtish» (oʻquvchi: ism, login, parol, sinf) yoki «Kirish».
Ustoz hisobi roʻyxatdan oʻtmaydi: login/parol administrator tomonidan beriladi. Oʻzgartirish uchun Vercel’da `TEACHER_LOGIN`, `TEACHER_PASSWORD` va `TEACHER_NAME` (kabinetda koʻrinadigan ism) muhit oʻzgaruvchilarini kiriting.
Ustoz kabineti: Boshqaruv, Darslar (video, matn, test, AI bilan savol tuzish), Vazifalar (dars/test/nazorat, muddat, natijalar), Sinflar (oʻquvchilar, parol tiklash), Statistika.

## Fayllar
`index.html`, `style.css`, `data.js` (kontent), `app.js` (mantiq), `api/chat.js` (AI), `api/db.js` (maʼlumotlar bazasi), `video_namuna.mp4`.

## AI-yordamchi (Groq)
Vercel → Project → Settings → Environment Variables:
- `GROQ_API_KEY` — Groq kaliti (majburiy)
- `GROQ_MODEL` — ixtiyoriy; koʻrsatilmasa, mavjud model avtomatik tanlanadi

Kalitni hech qachon kodga yozmang. Tekshirish: `/api/chat` manzilini brauzerda oching.

## Maʼlumotlar bazasi
Ikkalasidan biri yetadi:
- **Neon Postgres** — Vercel → Storage → Neon. `DATABASE_URL` oʻzi qoʻshiladi; jadval (`ib_kv`) birinchi soʻrovda avtomatik yaratiladi.
- **Upstash Redis** — `KV_REST_API_URL` va `KV_REST_API_TOKEN`.

Ulagandan keyin **Redeploy** qiling. 
Tekshirish: `/api/db` → `{"ok":true,"db":true}`. Baza ulanmagan boʻlsa, sayt oflayn rejimda (faqat shu brauzerda) ishlaydi.

Jonli ishlaydi: oʻquvchi sinf kodi bilan soʻrov yuboradi → ustozda darhol koʻrinadi → tasdiqlash/rad etish → oʻquvchida avtomatik yangilanadi; oʻquvchilar XP va test natijalari ustozga va reytingga boradi; fikr-mulohazalar ustoz paneliga avtomatik keladi.
