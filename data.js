// InfoBola 2.0 — 5-sinf informatika kontenti
const D = {
 "bolimlar": [
  {
   "id": "b1",
   "nom": "Kompyuter bilan tanishuv",
   "ic": "💻",
   "c1": "#5b6bf5",
   "c2": "#8b5cf6",
   "mavzular": [
    "t1",
    "t2",
    "t3",
    "t4"
   ]
  },
  {
   "id": "b2",
   "nom": "Internet va xavfsizlik",
   "ic": "🌐",
   "c1": "#0ea5e9",
   "c2": "#22c55e",
   "mavzular": [
    "t5",
    "t6",
    "t7",
    "t8"
   ]
  },
  {
   "id": "b3",
   "nom": "Algoritmlar",
   "ic": "🧩",
   "c1": "#f59e0b",
   "c2": "#ef4444",
   "mavzular": [
    "t9",
    "t10",
    "t11",
    "t12"
   ]
  },
  {
   "id": "b4",
   "nom": "Scratch dasturlash",
   "ic": "🧱",
   "c1": "#f97316",
   "c2": "#eab308",
   "mavzular": [
    "t13",
    "t14",
    "t15"
   ]
  },
  {
   "id": "b5",
   "nom": "Matn va grafika",
   "ic": "🎨",
   "c1": "#ec4899",
   "c2": "#8b5cf6",
   "mavzular": [
    "t16",
    "t17"
   ]
  }
 ],
 "mavzular": [
  {
   "id": "t1",
   "bolim": "b1",
   "nom": "Kompyuter va uning qurilmalari",
   "ic": "🖥️",
   "xulosa": [
    "Kompyuter — maʼlumotni qabul qiladigan, qayta ishlaydigan, saqlaydigan va natijani chiqaradigan qurilma.",
    "Asosiy qismlari: tizim bloki (protsessor va xotira shu yerda), monitor, klaviatura va sichqoncha.",
    "Protsessor — kompyuterning «miyasi»: barcha hisob-kitoblarni bajaradi.",
    "Tezkor xotira (RAM) kompyuter oʻchganda tozalanadi, qattiq disk esa fayllarni uzoq saqlaydi."
   ],
   "test": [
    {
     "q": "Kompyuterning «miyasi» deb qaysi qism ataladi?",
     "o": [
      "Protsessor",
      "Monitor",
      "Sichqoncha",
      "Karnay"
     ],
     "a": 0,
     "h": "U barcha hisob-kitoblarni bajaradi."
    },
    {
     "q": "Kompyuter oʻchirilganda qaysi xotiradagi maʼlumot oʻchib ketadi?",
     "o": [
      "Tezkor xotira (RAM)",
      "Qattiq disk",
      "Fleshka",
      "Kompakt-disk"
     ],
     "a": 0,
     "h": "Bu xotira faqat kompyuter ishlab turganda ishlaydi."
    },
    {
     "q": "Fayllarni uzoq muddat saqlash uchun nima ishlatiladi?",
     "o": [
      "Qattiq disk",
      "Protsessor",
      "Monitor",
      "Klaviatura"
     ],
     "a": 0
    },
    {
     "q": "Protsessor va xotira kompyuterning qaysi qismida joylashgan?",
     "o": [
      "Tizim blokida",
      "Monitorda",
      "Klaviaturada",
      "Printerda"
     ],
     "a": 0
    },
    {
     "q": "Noutbukning stol kompyuteridan asosiy farqi nimada?",
     "o": [
      "Uni koʻtarib yurish mumkin",
      "Protsessori yoʻq",
      "Xotirasi yoʻq",
      "Unda dastur ishlamaydi"
     ],
     "a": 0
    }
   ],
   "match": [
    [
     "Protsessor",
     "Hisob-kitoblarni bajaradi"
    ],
    [
     "Monitor",
     "Tasvirni koʻrsatadi"
    ],
    [
     "Qattiq disk",
     "Fayllarni saqlaydi"
    ],
    [
     "Klaviatura",
     "Matn kiritadi"
    ]
   ]
  },
  {
   "id": "t2",
   "bolim": "b1",
   "nom": "Kiritish va chiqarish qurilmalari",
   "ic": "🖨️",
   "xulosa": [
    "Kiritish qurilmalari kompyuterga maʼlumot beradi: klaviatura, sichqoncha, mikrofon, skaner, veb-kamera.",
    "Chiqarish qurilmalari natijani bizga yetkazadi: monitor, printer, karnay, quloqchin.",
    "Sensorli ekran ham kiritish, ham chiqarish qurilmasi hisoblanadi."
   ],
   "test": [
    {
     "q": "Qaysi biri kiritish qurilmasi?",
     "o": [
      "Mikrofon",
      "Printer",
      "Monitor",
      "Karnay"
     ],
     "a": 0,
     "h": "Bu qurilma orqali kompyuterga ovoz beramiz."
    },
    {
     "q": "Qaysi biri chiqarish qurilmasi?",
     "o": [
      "Printer",
      "Skaner",
      "Klaviatura",
      "Veb-kamera"
     ],
     "a": 0
    },
    {
     "q": "Hujjatni qogʻozga chop etish uchun qaysi qurilma kerak?",
     "o": [
      "Printer",
      "Skaner",
      "Mikrofon",
      "Sichqoncha"
     ],
     "a": 0
    },
    {
     "q": "Qogʻozdagi rasmni kompyuterga oʻtkazish uchun nima kerak?",
     "o": [
      "Skaner",
      "Karnay",
      "Monitor",
      "Printer"
     ],
     "a": 0
    },
    {
     "q": "Smartfonning sensorli ekrani qanday qurilma?",
     "o": [
      "Ham kiritish, ham chiqarish",
      "Faqat kiritish",
      "Faqat chiqarish",
      "Xotira qurilmasi"
     ],
     "a": 0,
     "h": "Ekranga tegib buyruq beramiz va undan tasvirni koʻramiz."
    }
   ],
   "sort": {
    "zones": [
     "Kiritish",
     "Chiqarish"
    ],
    "items": [
     [
      "Klaviatura",
      "Kiritish"
     ],
     [
      "Sichqoncha",
      "Kiritish"
     ],
     [
      "Mikrofon",
      "Kiritish"
     ],
     [
      "Skaner",
      "Kiritish"
     ],
     [
      "Veb-kamera",
      "Kiritish"
     ],
     [
      "Monitor",
      "Chiqarish"
     ],
     [
      "Printer",
      "Chiqarish"
     ],
     [
      "Karnay",
      "Chiqarish"
     ],
     [
      "Quloqchin",
      "Chiqarish"
     ]
    ]
   }
  },
  {
   "id": "t3",
   "bolim": "b1",
   "nom": "Fayl va papkalar",
   "ic": "📁",
   "xulosa": [
    "Fayl — kompyuterda nom berilgan maʼlumot: matn, rasm, musiqa yoki dastur.",
    "Fayl nomi nom va kengaytmadan iborat, masalan «insho.docx»: «docx» — kengaytma.",
    "Papka fayllarni tartibli saqlash uchun kerak; papka ichida boshqa papka ham boʻlishi mumkin.",
    "Oʻchirilgan fayl odatda «Savat»ga tushadi va undan qayta tiklash mumkin."
   ],
   "test": [
    {
     "q": "«rasm.png» faylining kengaytmasi qaysi?",
     "o": [
      "png",
      "rasm",
      "rasm.png",
      "fayl"
     ],
     "a": 0,
     "h": "Kengaytma nuqtadan keyin yoziladi."
    },
    {
     "q": "Fayllarni tartibli saqlash uchun nima ishlatiladi?",
     "o": [
      "Papka",
      "Protsessor",
      "Monitor",
      "Karnay"
     ],
     "a": 0
    },
    {
     "q": "Oʻchirilgan fayl odatda qayerga tushadi?",
     "o": [
      "«Savat»ga",
      "Internetga",
      "Printerga",
      "Monitorga"
     ],
     "a": 0
    },
    {
     "q": "Qaysi kengaytma musiqa fayliga tegishli?",
     "o": [
      ".mp3",
      ".docx",
      ".jpg",
      ".exe"
     ],
     "a": 0
    },
    {
     "q": "Papka ichida yana papka boʻlishi mumkinmi?",
     "o": [
      "Ha, mumkin",
      "Yoʻq, hech qachon",
      "Faqat bitta fayl boʻladi",
      "Faqat rasm boʻladi"
     ],
     "a": 0
    }
   ],
   "match": [
    [
     ".docx",
     "Matnli hujjat"
    ],
    [
     ".jpg",
     "Rasm"
    ],
    [
     ".mp3",
     "Musiqa"
    ],
    [
     ".mp4",
     "Video"
    ]
   ]
  },
  {
   "id": "t4",
   "bolim": "b1",
   "nom": "Klaviatura va sichqoncha",
   "ic": "⌨️",
   "xulosa": [
    "Klaviatura harf, raqam va maxsus tugmalardan iborat.",
    "Enter — yangi qatorga oʻtish yoki buyruqni tasdiqlash; Backspace — kursordan chapdagi belgini oʻchirish; Probel — soʻzlar orasiga boʻsh joy qoʻyish.",
    "Shift tugmasini bosib turib harf yozilsa, katta harf chiqadi.",
    "Sichqonchaning chap tugmasi bilan tanlaymiz, ikki marta bosib ochamiz, oʻng tugma kontekst menyuni chiqaradi."
   ],
   "test": [
    {
     "q": "Katta harf yozish uchun harf bilan birga qaysi tugma bosib turiladi?",
     "o": [
      "Shift",
      "Enter",
      "Backspace",
      "Esc"
     ],
     "a": 0
    },
    {
     "q": "Kursordan chapdagi belgini qaysi tugma oʻchiradi?",
     "o": [
      "Backspace",
      "Enter",
      "Shift",
      "Tab"
     ],
     "a": 0
    },
    {
     "q": "Soʻzlar orasiga boʻsh joy qaysi tugma bilan qoʻyiladi?",
     "o": [
      "Probel (Space)",
      "Ctrl",
      "Alt",
      "Esc"
     ],
     "a": 0
    },
    {
     "q": "Papkani ochish uchun sichqoncha bilan nima qilinadi?",
     "o": [
      "Chap tugma ikki marta bosiladi",
      "Oʻng tugma bir marta bosiladi",
      "Gʻildirak aylantiriladi",
      "Hech narsa qilinmaydi"
     ],
     "a": 0
    },
    {
     "q": "Sichqonchaning oʻng tugmasi nimani chiqaradi?",
     "o": [
      "Kontekst menyuni",
      "Katta harfni",
      "Yangi kompyuterni",
      "Ovozni"
     ],
     "a": 0
    }
   ]
  },
  {
   "id": "t5",
   "bolim": "b2",
   "nom": "Internet va brauzer",
   "ic": "🧭",
   "xulosa": [
    "Internet — butun dunyodagi kompyuterlarni bogʻlovchi ulkan tarmoq.",
    "Brauzer — veb-sahifalarni ochadigan dastur: Google Chrome, Mozilla Firefox, Microsoft Edge, Safari.",
    "Har bir saytning manzili bor, masalan «ziyonet.uz»; u brauzerning manzil satriga yoziladi.",
    "Havola bosilganda boshqa sahifaga oʻtiladi."
   ],
   "test": [
    {
     "q": "Veb-sahifalarni ochish uchun qanday dastur kerak?",
     "o": [
      "Brauzer",
      "Kalkulyator",
      "Paint",
      "Bloknot"
     ],
     "a": 0
    },
    {
     "q": "Qaysi biri brauzer?",
     "o": [
      "Google Chrome",
      "Microsoft Word",
      "Scratch",
      "Paint"
     ],
     "a": 0
    },
    {
     "q": "Internet nima?",
     "o": [
      "Dunyo boʻylab kompyuterlarni bogʻlovchi tarmoq",
      "Bitta kompyuter",
      "Printer turi",
      "Fayl kengaytmasi"
     ],
     "a": 0
    },
    {
     "q": "Bosilganda boshqa sahifaga oʻtkazadigan matn yoki rasm nima deb ataladi?",
     "o": [
      "Havola",
      "Papka",
      "Fayl",
      "Kursor"
     ],
     "a": 0
    },
    {
     "q": "Sayt manzili brauzerning qayeriga yoziladi?",
     "o": [
      "Manzil satriga",
      "«Savat»ga",
      "Ish stoliga",
      "Printerga"
     ],
     "a": 0
    }
   ]
  },
  {
   "id": "t6",
   "bolim": "b2",
   "nom": "Qidiruv tizimlari",
   "ic": "🔎",
   "xulosa": [
    "Qidiruv tizimi internetdan kerakli maʼlumotni topib beradi: Google, Yandex, Bing.",
    "Soʻrovni qisqa va aniq kalit soʻzlar bilan yozish kerak.",
    "Topilgan maʼlumotni bir nechta ishonchli manbadan tekshirish lozim.",
    "Rasmlar, videolar va yangiliklarni alohida boʻlimlarda qidirish mumkin."
   ],
   "test": [
    {
     "q": "Qaysi biri qidiruv tizimi?",
     "o": [
      "Google",
      "Paint",
      "Excel",
      "Scratch"
     ],
     "a": 0
    },
    {
     "q": "Yaxshi qidiruv soʻrovi qanday boʻladi?",
     "o": [
      "Qisqa va aniq kalit soʻzlar",
      "Juda uzun gap",
      "Faqat raqamlar",
      "Boʻsh qator"
     ],
     "a": 0
    },
    {
     "q": "Internetdan topilgan maʼlumotga qanday munosabatda boʻlish kerak?",
     "o": [
      "Bir nechta manbadan tekshirish",
      "Darhol hammasiga ishonish",
      "Hech qachon oʻqimaslik",
      "Faqat rasmiga qarash"
     ],
     "a": 0
    },
    {
     "q": "«Oʻzbekiston poytaxti» — bu nima?",
     "o": [
      "Qidiruv soʻrovi",
      "Brauzer",
      "Fayl kengaytmasi",
      "Parol"
     ],
     "a": 0
    },
    {
     "q": "Faqat rasmlarni qidirish uchun qaysi boʻlim tanlanadi?",
     "o": [
      "«Rasmlar»",
      "«Xaritalar»",
      "«Savat»",
      "«Sozlamalar»"
     ],
     "a": 0
    }
   ]
  },
  {
   "id": "t7",
   "bolim": "b2",
   "nom": "Parol va shaxsiy maʼlumotlar xavfsizligi",
   "ic": "🔐",
   "xulosa": [
    "Shaxsiy maʼlumot — ism-familiya, manzil, telefon, maktab, parol kabi sizni topishga yordam beradigan axborot.",
    "Parol — akkauntingizning maxfiy kaliti, login esa hamma bilishi mumkin boʻlgan nom.",
    "«123456», ism yoki tugʻilgan yildan iborat parollar kuchsiz: ularni oson topishadi.",
    "Kuchli parol: kamida 12 belgi, katta-kichik harf, raqam va belgi aralash.",
    "Eslab qolish uchun «jumla usuli»dan foydalaning va har bir saytga alohida parol qoʻying.",
    "Parol va SMS-kodni hech kimga aytmang; umumiy kompyuterda akkauntdan chiqing.",
    "Sovgʻa vaʼda qilib parol soʻragan xabar — fishing: bosmang, kattalarga koʻrsating."
   ],
   "test": [
    {
     "q": "Quyidagilardan qaysi biri shaxsiy maʼlumot hisoblanadi?",
     "o": [
      "Uy manzili",
      "Sevimli multfilm",
      "Ob-havo",
      "Sevimli rang"
     ],
     "a": 0,
     "h": "Bu maʼlumot orqali begona odam sizni topa oladi."
    },
    {
     "q": "Parolni nimaga oʻxshatish mumkin?",
     "o": [
      "Uy eshigining kalitiga",
      "Daftar muqovasiga",
      "Kompyuter ekraniga",
      "Maktab qoʻngʻirogʻiga"
     ],
     "a": 0
    },
    {
     "q": "Qaysi parol eng kuchli?",
     "o": [
      "Mhk2tko!Bola",
      "123456",
      "Ali2014",
      "qwerty"
     ],
     "a": 0,
     "h": "Uzun, harf, raqam va belgi aralash parolni toping."
    },
    {
     "q": "«Ali2014» paroli nima uchun kuchsiz?",
     "o": [
      "Ism va tugʻilgan yildan iborat",
      "Juda uzun",
      "Belgilar koʻp",
      "Katta harf bor"
     ],
     "a": 0,
     "h": "Bu parolda nimalar bor: ism va yil. Ularni begona taxmin qila oladimi?"
    },
    {
     "q": "Kuchli parol kamida nechta belgidan iborat boʻlishi tavsiya etiladi?",
     "o": [
      "12 ta",
      "4 ta",
      "6 ta",
      "2 ta"
     ],
     "a": 0
    },
    {
     "q": "Parolni kimga aytish mumkin?",
     "o": [
      "Hech kimga (faqat ota-onaga)",
      "Eng yaqin doʻstga",
      "Sinfdoshga",
      "Oʻyindagi yangi tanishga"
     ],
     "a": 0,
     "h": "Parol — uyingiz kaliti. Kalitni kimlarga berasiz?"
    },
    {
     "q": "Login va parolning farqi nimada?",
     "o": [
      "Login — hamma bilishi mumkin boʻlgan nom, parol — maxfiy kalit",
      "Login — maxfiy, parol — ochiq",
      "Ikkalasi bir xil",
      "Parol kerak emas"
     ],
     "a": 0
    },
    {
     "q": "Maktab kompyuteridan foydalanib boʻlgach nima qilish kerak?",
     "o": [
      "Akkauntdan chiqish",
      "Parolni ekranga yozib qoʻyish",
      "Brauzerni ochiq qoldirish",
      "Parolni saqlab qoʻyish"
     ],
     "a": 0
    },
    {
     "q": "Barcha saytlar uchun bitta parol ishlatsa nima boʻladi?",
     "o": [
      "Bitta parol bilinsa, barcha akkauntlar xavf ostida qoladi",
      "Hech narsa",
      "Saytlar tezroq ochiladi",
      "Parol kuchliroq boʻladi"
     ],
     "a": 0,
     "h": "Bitta kalit barcha eshiklarni ochsa nima boʻladi?"
    },
    {
     "q": "Ikki bosqichli tasdiqlashda parolga qoʻshimcha nima kiritiladi?",
     "o": [
      "Telefonga kelgan SMS-kod",
      "Tugʻilgan kun",
      "Maktab raqami",
      "Sevimli rang"
     ],
     "a": 0
    },
    {
     "q": "Sizdan SMS-kodni soʻragan odam kim boʻlishi mumkin?",
     "o": [
      "Firibgar",
      "Oʻqituvchi",
      "Doʻst",
      "Shifokor"
     ],
     "a": 0,
     "h": "Haqiqiy kompaniya va oʻqituvchilar SMS-kodni hech qachon soʻramaydi."
    },
    {
     "q": "«Fishing» soʻzi qaysi faoliyatdan olingan?",
     "o": [
      "Baliq ovlash",
      "Futbol",
      "Rasm chizish",
      "Qoʻshiq aytish"
     ],
     "a": 0
    },
    {
     "q": "Quyidagilardan qaysi biri fishing belgisi?",
     "o": [
      "«1000 olmos yutdingiz, parolingizni yozing!»",
      "Darslik matni",
      "Oʻqituvchining uy vazifasi",
      "Ob-havo maʼlumoti"
     ],
     "a": 0,
     "h": "Kutilmagan sovgʻa va parol soʻrash — qaysi javobda bor?"
    },
    {
     "q": "Shubhali havolali xabar kelsa, nima qilish kerak?",
     "o": [
      "Bosmaslik va kattalarga koʻrsatish",
      "Darhol bosish",
      "Doʻstlarga yuborish",
      "Parolni yozib javob berish"
     ],
     "a": 0
    },
    {
     "q": "Parolingizni kimdir bilib qolganini sezsangiz, birinchi navbatda nima qilasiz?",
     "o": [
      "Parolni darhol oʻzgartiraman",
      "Hech narsa qilmayman",
      "Akkauntni unutaman",
      "Yangi oʻyin oʻynayman"
     ],
     "a": 0,
     "h": "Kalitni yoʻqotsangiz, qulfni almashtirasiz."
    }
   ],
   "video": "video_namuna.mp4",
   "sort": {
    "zones": [
     "Kuchsiz",
     "Kuchli"
    ],
    "items": [
     [
      "123456",
      "Kuchsiz"
     ],
     [
      "qwerty",
      "Kuchsiz"
     ],
     [
      "Ali2014",
      "Kuchsiz"
     ],
     [
      "parol",
      "Kuchsiz"
     ],
     [
      "Sardor",
      "Kuchsiz"
     ],
     [
      "111111",
      "Kuchsiz"
     ],
     [
      "Kitob#7Quyosh!Yoz",
      "Kuchli"
     ],
     [
      "Mhk2tko!Bola",
      "Kuchli"
     ],
     [
      "Olma9?Daryo&Kok",
      "Kuchli"
     ],
     [
      "Togda7!Bulut#Qor",
      "Kuchli"
     ]
    ]
   },
   "match": [
    [
     "Parol",
     "Akkauntni himoya qiluvchi maxfiy kalit"
    ],
    [
     "Login",
     "Hamma bilishi mumkin boʻlgan foydalanuvchi nomi"
    ],
    [
     "Fishing",
     "Aldab parol yoki maʼlumot olishga urinish"
    ],
    [
     "SMS-kod",
     "Ikki bosqichli tasdiqlashdagi qoʻshimcha himoya"
    ],
    [
     "Shaxsiy maʼlumot",
     "Sizni topishga yordam beradigan axborot"
    ]
   ],
   "tutor": [
    [
     "Menga kuchli parol yozib ber",
     "Parolni men yozib bersam, u endi sir boʻlmaydi! Oʻzingiz tuzib koʻring: yaxshi eslaydigan bitta jumlani oʻylang. Undagi soʻzlarning birinchi harflarini oling — keyin nima qoʻshsangiz parol kuchliroq boʻladi?"
    ],
    [
     "Nega ismimni parol qilsam boʻlmaydi?",
     "Oʻylab koʻring: sizning ismingizni kimlar biladi? Sinfdoshlar, qoʻshnilar, hatto profilingizni koʻrganlar ham. Kalit hamma biladigan narsadan yasalsa, eshik qanchalik himoyalangan boʻladi?"
    ],
    [
     "Doʻstim parolimni soʻrayapti, nima qilay?",
     "Yaxshi savol! Parol — uy kaliti kabi. Doʻstingiz yaxshi odam boʻlsa ham, kalitni bersangiz nima boʻlishi mumkin? Darsda parolni kimga aytish mumkin deyilgan edi — eslay olasizmi?"
    ],
    [
     "«1000 olmos yutdingiz» xabari keldi",
     "Toʻxtang va oʻylang: bu xabar sizdan nimani soʻrayapti? Agar parol yoki kod soʻrasa, darsdagi qaysi tushunchaga mos keladi? Bunday paytda kimga koʻrsatish kerak edi?"
    ]
   ]
  },
  {
   "id": "t8",
   "bolim": "b2",
   "nom": "Fishing va internet odobi",
   "ic": "🎣",
   "xulosa": [
    "Fishing — aldov yoʻli bilan parol, kod yoki karta maʼlumotlarini oʻgʻirlashga urinish.",
    "«Siz yutdingiz!», «Hisobingiz bloklanadi!» kabi shoshiltiruvchi xabarlarga ishonmang.",
    "Notanish havolalarni bosmang, SMS-kodni hech kimga aytmang.",
    "Internetda ham hurmat bilan yozing: haqoratlamang, birovning rasmini ruxsatsiz tarqatmang.",
    "Shubhali xabarni ota-onangiz yoki ustozingizga koʻrsating."
   ],
   "test": [
    {
     "q": "«Tabriklaymiz! Siz telefon yutdingiz, kodni yuboring» xabari kelsa, nima qilish kerak?",
     "o": [
      "Javob bermay, kattalarga koʻrsatish",
      "Kodni darhol yuborish",
      "Havolani doʻstlarga tarqatish",
      "Parolni yozib yuborish"
     ],
     "a": 0
    },
    {
     "q": "Fishingning maqsadi nima?",
     "o": [
      "Parol va shaxsiy maʼlumotni oʻgʻirlash",
      "Oʻyin oʻrgatish",
      "Kompyuterni tozalash",
      "Ob-havoni aytish"
     ],
     "a": 0
    },
    {
     "q": "SMS orqali kelgan tasdiqlash kodini kimga aytish mumkin?",
     "o": [
      "Hech kimga",
      "Notanish odamga",
      "Oʻzini bank xodimi deb tanishtirgan odamga",
      "Ijtimoiy tarmoqdagi doʻstga"
     ],
     "a": 0
    },
    {
     "q": "Internet odobiga qaysi biri mos keladi?",
     "o": [
      "Hurmat bilan yozish",
      "Boshqalarni haqoratlash",
      "Birovning rasmini ruxsatsiz tarqatish",
      "Yolgʻon xabar yoyish"
     ],
     "a": 0
    },
    {
     "q": "Fishing xabarining belgisi qaysi?",
     "o": [
      "Shoshiltirish va qoʻrqitish",
      "Dars jadvali",
      "Darslik matni",
      "Ob-havo maʼlumoti"
     ],
     "a": 0
    }
   ],
   "sort": {
    "zones": [
     "Xavfsiz",
     "Xavfli"
    ],
    "items": [
     [
      "Ustozdan uy vazifasi haqida xabar",
      "Xavfsiz"
     ],
     [
      "«Hisobingiz bloklanadi, parolni yuboring»",
      "Xavfli"
     ],
     [
      "Notanishdan «1000 olmos yutdingiz» havolasi",
      "Xavfli"
     ],
     [
      "Onangizdan «Uyga qachon kelasan?» xabari",
      "Xavfsiz"
     ],
     [
      "«SMS-kodni ayting, sovgʻa beramiz»",
      "Xavfli"
     ],
     [
      "Maktab saytidagi dars jadvali",
      "Xavfsiz"
     ]
    ]
   }
  },
  {
   "id": "t9",
   "bolim": "b3",
   "nom": "Algoritm nima?",
   "ic": "🧠",
   "xulosa": [
    "Algoritm — maqsadga erishish uchun bajariladigan aniq va tartibli koʻrsatmalar ketma-ketligi.",
    "Kundalik hayotda ham algoritmlar bor: tish yuvish, choy damlash, maktabga borish.",
    "Algoritm aniq, tushunarli va oxiriga yetadigan boʻlishi kerak.",
    "Algoritmni soʻz bilan, blok-sxema (shakl va strelkalar) bilan yoki dastur koʻrinishida yozish mumkin."
   ],
   "test": [
    {
     "q": "Algoritm nima?",
     "o": [
      "Maqsadga olib boruvchi aniq va tartibli koʻrsatmalar",
      "Tasodifiy harakatlar",
      "Kompyuter qismi",
      "Rasm turi"
     ],
     "a": 0
    },
    {
     "q": "Algoritm qanday boʻlishi kerak?",
     "o": [
      "Aniq va tushunarli",
      "Tushunarsiz",
      "Hech qachon tugamaydigan",
      "Tartibsiz"
     ],
     "a": 0
    },
    {
     "q": "Kundalik hayotdagi algoritmga misol:",
     "o": [
      "Tish yuvish tartibi",
      "Osmonning rangi",
      "Tasodifiy soʻz",
      "Daraxtning nomi"
     ],
     "a": 0
    },
    {
     "q": "Algoritmni shakl va strelkalar yordamida tasvirlash nima deb ataladi?",
     "o": [
      "Blok-sxema",
      "Jadval",
      "Papka",
      "Fayl"
     ],
     "a": 0
    },
    {
     "q": "Algoritmdagi qadamlar oʻrni almashsa nima boʻlishi mumkin?",
     "o": [
      "Natija notoʻgʻri chiqishi mumkin",
      "Hech narsa oʻzgarmaydi",
      "Kompyuter oʻchadi",
      "Algoritm tezlashadi"
     ],
     "a": 0
    }
   ],
   "order": [
    "Tish choʻtkasini olish",
    "Unga tish pastasini surtish",
    "Tishlarni 2 daqiqa yuvish",
    "Ogʻizni chayish",
    "Choʻtkani yuvib joyiga qoʻyish"
   ]
  },
  {
   "id": "t10",
   "bolim": "b3",
   "nom": "Chiziqli algoritmlar",
   "ic": "➡️",
   "xulosa": [
    "Chiziqli algoritmda buyruqlar birin-ketin, hech qanday shartsiz bajariladi.",
    "Har bir qadam bir marta va belgilangan tartibda bajariladi.",
    "Misol — choy damlash: suvni qaynatish, choynakka choy solish, qaynoq suv quyish, damlash."
   ],
   "test": [
    {
     "q": "Chiziqli algoritmda buyruqlar qanday bajariladi?",
     "o": [
      "Birin-ketin, tartib bilan",
      "Shartga qarab",
      "Cheksiz takrorlanib",
      "Tasodifiy"
     ],
     "a": 0
    },
    {
     "q": "Quyidagilardan qaysi biri chiziqli algoritm?",
     "o": [
      "Sendvich tayyorlash qadamlari",
      "«Yomgʻir yogʻsa, soyabon ol»",
      "«10 marta sakra»",
      "«Yashil chiroq yonguncha kut»"
     ],
     "a": 0
    },
    {
     "q": "Chiziqli algoritmda har bir qadam necha marta bajariladi?",
     "o": [
      "Bir marta",
      "Har doim ikki marta",
      "Hech qachon",
      "Cheksiz"
     ],
     "a": 0
    },
    {
     "q": "Choy damlashda birinchi qadam qaysi?",
     "o": [
      "Suvni qaynatish",
      "Choyni piyolaga quyish",
      "Choyni ichish",
      "Piyolani yuvib qoʻyish"
     ],
     "a": 0
    },
    {
     "q": "Chiziqli algoritmda «agar…» sharti ishlatiladimi?",
     "o": [
      "Yoʻq",
      "Ha, har doim",
      "Faqat oxirida",
      "Faqat boshida"
     ],
     "a": 0
    }
   ],
   "order": [
    "Suvni qaynatish",
    "Choynakka quruq choy solish",
    "Choynakka qaynoq suv quyish",
    "5 daqiqa damlash",
    "Choyni piyolaga quyish"
   ]
  },
  {
   "id": "t11",
   "bolim": "b3",
   "nom": "Tarmoqlanuvchi algoritmlar",
   "ic": "🔀",
   "xulosa": [
    "Tarmoqlanuvchi algoritmda shartga qarab ikki yoʻldan biri tanlanadi.",
    "Shart «Agar …, unda …, aks holda …» koʻrinishida yoziladi.",
    "Misol: «Agar yomgʻir yogʻsa, soyabon ol, aks holda kepka kiy».",
    "Blok-sxemada shart romb shaklida chiziladi."
   ],
   "test": [
    {
     "q": "«Agar yomgʻir yogʻsa, soyabon ol» — bu qanday algoritm?",
     "o": [
      "Tarmoqlanuvchi",
      "Chiziqli",
      "Takrorlanuvchi",
      "Algoritm emas"
     ],
     "a": 0
    },
    {
     "q": "Blok-sxemada shart qanday shaklda chiziladi?",
     "o": [
      "Romb",
      "Doira",
      "Uchburchak",
      "Yulduz"
     ],
     "a": 0
    },
    {
     "q": "Shart bajarilmasa, qaysi qism ishlaydi?",
     "o": [
      "«Aks holda» qismi",
      "«Unda» qismi",
      "Hech biri",
      "Ikkalasi ham"
     ],
     "a": 0
    },
    {
     "q": "«Agar svetofor yashil boʻlsa, yoʻldan oʻt, aks holda …» davomi qaysi?",
     "o": [
      "kut",
      "yugur",
      "uxla",
      "qoʻshiq ayt"
     ],
     "a": 0
    },
    {
     "q": "Oddiy tarmoqlanuvchi algoritmda nechta yoʻl boʻladi?",
     "o": [
      "2",
      "1",
      "0",
      "Cheksiz"
     ],
     "a": 0
    }
   ]
  },
  {
   "id": "t12",
   "bolim": "b3",
   "nom": "Takrorlanuvchi algoritmlar",
   "ic": "🔁",
   "xulosa": [
    "Takrorlanuvchi algoritmda (siklda) bir xil buyruqlar bir necha marta bajariladi.",
    "Takrorlash soni oldindan aytiladi («10 marta sakra») yoki shart bilan beriladi («qoʻngʻiroq chalinguncha yugur»).",
    "Sikl dasturni qisqa qiladi: 100 ta bir xil buyruq oʻrniga bitta «100 marta takrorla»."
   ],
   "test": [
    {
     "q": "Bir xil harakatni bir necha marta bajaradigan algoritm qanday ataladi?",
     "o": [
      "Takrorlanuvchi",
      "Chiziqli",
      "Tarmoqlanuvchi",
      "Tasodifiy"
     ],
     "a": 0
    },
    {
     "q": "«10 marta qarsak chal» buyrugʻida qarsak necha marta chalinadi?",
     "o": [
      "10",
      "1",
      "5",
      "100"
     ],
     "a": 0
    },
    {
     "q": "Siklning foydasi nimada?",
     "o": [
      "Dasturni qisqartiradi",
      "Kompyuterni oʻchiradi",
      "Xatoni koʻpaytiradi",
      "Ekranni qoraytiradi"
     ],
     "a": 0
    },
    {
     "q": "Kvadrat chizish uchun «10 qadam yur, 90° buril» necha marta takrorlanadi?",
     "o": [
      "4",
      "2",
      "3",
      "6"
     ],
     "a": 0,
     "h": "Kvadratning nechta tomoni bor?"
    },
    {
     "q": "Qaysi biri takrorlanuvchi algoritmga misol?",
     "o": [
      "20 marta oʻtirib-turish",
      "Eshikni bir marta ochish",
      "«Agar sovuq boʻlsa, kurtka kiy»",
      "Ismingni bir marta yozish"
     ],
     "a": 0
    }
   ]
  },
  {
   "id": "t13",
   "bolim": "b4",
   "nom": "Scratch muhiti bilan tanishuv",
   "ic": "🧱",
   "xulosa": [
    "Scratch — bloklarni yigʻib dastur tuzadigan bepul vizual dasturlash muhiti (scratch.mit.edu).",
    "Sahna — dastur natijasi koʻrinadigan joy, sprayt — sahnadagi personaj yoki obyekt.",
    "Bloklar rangli guruhlarga boʻlingan: Harakat, Koʻrinish, Ovoz, Hodisalar, Boshqaruv.",
    "Dastur yashil bayroqcha bosilganda ishga tushadi, qizil tugma bilan toʻxtatiladi."
   ],
   "test": [
    {
     "q": "Scratchʼda sahnadagi personaj nima deb ataladi?",
     "o": [
      "Sprayt",
      "Fayl",
      "Papka",
      "Kursor"
     ],
     "a": 0
    },
    {
     "q": "Scratch dasturi qaysi tugma bilan ishga tushiriladi?",
     "o": [
      "Yashil bayroqcha",
      "Qizil tugma",
      "«Savat»",
      "Esc"
     ],
     "a": 0
    },
    {
     "q": "Dastur natijasi Scratchʼning qaysi qismida koʻrinadi?",
     "o": [
      "Sahnada",
      "Bloklar roʻyxatida",
      "«Savat»da",
      "Menyuda"
     ],
     "a": 0
    },
    {
     "q": "Scratchʼda dastur qanday tuziladi?",
     "o": [
      "Bloklarni yigʻib",
      "Faqat uzun matn yozib",
      "Faqat rasm chizib",
      "Faqat ovoz yozib"
     ],
     "a": 0
    },
    {
     "q": "Spraytni yurgizadigan bloklar qaysi guruhda?",
     "o": [
      "Harakat",
      "Ovoz",
      "Koʻrinish",
      "Hodisalar"
     ],
     "a": 0
    }
   ],
   "match": [
    [
     "Harakat",
     "Spraytni yurgizadi va buradi"
    ],
    [
     "Koʻrinish",
     "Gap va kostyumni oʻzgartiradi"
    ],
    [
     "Ovoz",
     "Tovush chaladi"
    ],
    [
     "Hodisalar",
     "Dasturni ishga tushiradi"
    ]
   ]
  },
  {
   "id": "t14",
   "bolim": "b4",
   "nom": "Spraytni harakatlantirish",
   "ic": "🏃",
   "xulosa": [
    "«10 qadam yur» bloki spraytni oldinga siljitadi, «15° buril» bloki uni buradi.",
    "Sahnadagi har bir nuqta x (gorizontal) va y (vertikal) koordinatalari bilan aniqlanadi.",
    "Sahna markazi — x: 0, y: 0; «x: 0 y: 0 ga oʻt» bloki spraytni markazga qaytaradi."
   ],
   "test": [
    {
     "q": "Spraytni oldinga siljitadigan blok qaysi?",
     "o": [
      "«10 qadam yur»",
      "«Salom! de»",
      "«Ovozni chal»",
      "«Kostyumni almashtir»"
     ],
     "a": 0
    },
    {
     "q": "Sahna markazining koordinatalari qanday?",
     "o": [
      "x: 0, y: 0",
      "x: 100, y: 100",
      "x: 240, y: 180",
      "x: 50, y: 0"
     ],
     "a": 0
    },
    {
     "q": "Gorizontal (chapdan oʻngga) joylashuv qaysi koordinata bilan belgilanadi?",
     "o": [
      "x",
      "y",
      "z",
      "r"
     ],
     "a": 0
    },
    {
     "q": "Spraytni burish uchun qaysi blok ishlatiladi?",
     "o": [
      "«15° buril»",
      "«10 qadam yur»",
      "«Ovozni chal»",
      "«2 soniya kut»"
     ],
     "a": 0
    },
    {
     "q": "Kvadrat chizishda sprayt har burchakda necha gradusga buriladi?",
     "o": [
      "90°",
      "45°",
      "180°",
      "360°"
     ],
     "a": 0
    }
   ],
   "order": [
    "«Bayroqcha bosilganda»",
    "«x: 0 y: 0 ga oʻt»",
    "«4 marta takrorla»",
    "«100 qadam yur»",
    "«90° buril»"
   ]
  },
  {
   "id": "t15",
   "bolim": "b4",
   "nom": "Hodisalar va ovozlar",
   "ic": "🔊",
   "xulosa": [
    "Hodisa — dasturni ishga tushiradigan voqea: bayroqcha bosilishi, tugma bosilishi, spraytga bosish.",
    "«Bayroqcha bosilganda» bloki dasturning boshida turadi.",
    "«… tugmasi bosilganda» bloklari bilan spraytni klaviaturadan boshqarish mumkin.",
    "Ovoz bloklari tovush chaladi, «1 soniya kut» bloki pauza qiladi."
   ],
   "test": [
    {
     "q": "Dasturni ishga tushiradigan voqea nima deb ataladi?",
     "o": [
      "Hodisa",
      "Sprayt",
      "Sahna",
      "Kostyum"
     ],
     "a": 0
    },
    {
     "q": "Dastur boshida odatda qaysi blok turadi?",
     "o": [
      "«Bayroqcha bosilganda»",
      "«10 qadam yur»",
      "«Ovozni chal»",
      "«Hammasini toʻxtat»"
     ],
     "a": 0
    },
    {
     "q": "Spraytni klaviatura strelkasi bilan boshqarish uchun qaysi blok kerak?",
     "o": [
      "«… tugmasi bosilganda»",
      "«Salom! de»",
      "«Kostyumni almashtir»",
      "«Ovozni chal»"
     ],
     "a": 0
    },
    {
     "q": "Ikki harakat orasida pauza qilish uchun qaysi blok ishlatiladi?",
     "o": [
      "«1 soniya kut»",
      "«10 qadam yur»",
      "«15° buril»",
      "«Yashir»"
     ],
     "a": 0
    },
    {
     "q": "Tovush chaladigan bloklar qaysi guruhda?",
     "o": [
      "Ovoz",
      "Harakat",
      "Hodisalar",
      "Operatorlar"
     ],
     "a": 0
    }
   ]
  },
  {
   "id": "t16",
   "bolim": "b5",
   "nom": "Matn muharriri",
   "ic": "📝",
   "xulosa": [
    "Matn muharriri — matn yozish va bezash dasturi: Bloknot, Microsoft Word, LibreOffice Writer.",
    "Matnni qalin (B), kursiv (I) va tagiga chizilgan (U) qilish mumkin.",
    "Shrift turi, oʻlchami va rangini oʻzgartirish mumkin.",
    "Ishni yoʻqotmaslik uchun hujjatni tez-tez saqlang (Ctrl+S)."
   ],
   "test": [
    {
     "q": "Qaysi biri matn muharriri?",
     "o": [
      "Microsoft Word",
      "Paint",
      "Scratch",
      "Google Chrome"
     ],
     "a": 0
    },
    {
     "q": "Matnni qalin qiladigan tugma qaysi harf bilan belgilangan?",
     "o": [
      "B",
      "I",
      "U",
      "S"
     ],
     "a": 0
    },
    {
     "q": "Hujjatni saqlash uchun qaysi tugmalar birikmasi ishlatiladi?",
     "o": [
      "Ctrl+S",
      "Ctrl+P",
      "Alt+F4",
      "Shift+A"
     ],
     "a": 0
    },
    {
     "q": "Harflarning kattaligi nima deb ataladi?",
     "o": [
      "Shrift oʻlchami",
      "Kengaytma",
      "Papka",
      "Havola"
     ],
     "a": 0
    },
    {
     "q": "«I» tugmasi matnni qanday qiladi?",
     "o": [
      "Kursiv (qiya)",
      "Qalin",
      "Tagiga chizilgan",
      "Oʻchiradi"
     ],
     "a": 0
    }
   ],
   "match": [
    [
     "B",
     "Qalin"
    ],
    [
     "I",
     "Kursiv"
    ],
    [
     "U",
     "Tagiga chizilgan"
    ],
    [
     "Ctrl+S",
     "Saqlash"
    ]
   ]
  },
  {
   "id": "t17",
   "bolim": "b5",
   "nom": "Grafik muharrir",
   "ic": "🖌️",
   "xulosa": [
    "Grafik muharrir — kompyuterda rasm chizish dasturi, masalan Paint.",
    "Asosiy asboblar: qalam, moʻyqalam, oʻchirgʻich, boʻyoq chelagi, shakllar va matn.",
    "Boʻyoq chelagi yopiq sohani tanlangan rang bilan toʻldiradi.",
    "Rasm «.png» yoki «.jpg» kengaytmali fayl sifatida saqlanadi."
   ],
   "test": [
    {
     "q": "Qaysi biri grafik muharrir?",
     "o": [
      "Paint",
      "Word",
      "Bloknot",
      "Kalkulyator"
     ],
     "a": 0
    },
    {
     "q": "Yopiq sohani rang bilan toʻldiradigan asbob qaysi?",
     "o": [
      "Boʻyoq chelagi",
      "Oʻchirgʻich",
      "Qalam",
      "Lupa"
     ],
     "a": 0
    },
    {
     "q": "Rasmning keraksiz qismini qaysi asbob oʻchiradi?",
     "o": [
      "Oʻchirgʻich",
      "Moʻyqalam",
      "Matn",
      "Shakllar"
     ],
     "a": 0
    },
    {
     "q": "Rasm fayli qaysi kengaytma bilan saqlanadi?",
     "o": [
      ".png",
      ".mp3",
      ".docx",
      ".exe"
     ],
     "a": 0
    },
    {
     "q": "Tekis doira chizish uchun nima ishlatiladi?",
     "o": [
      "«Shakllar» asbobi",
      "Oʻchirgʻich",
      "Boʻyoq chelagi",
      "Matn asbobi"
     ],
     "a": 0
    }
   ],
   "sort": {
    "zones": [
     "Chizish",
     "Tahrirlash"
    ],
    "items": [
     [
      "Qalam",
      "Chizish"
     ],
     [
      "Moʻyqalam",
      "Chizish"
     ],
     [
      "Shakllar",
      "Chizish"
     ],
     [
      "Oʻchirgʻich",
      "Tahrirlash"
     ],
     [
      "Boʻyoq chelagi",
      "Tahrirlash"
     ],
     [
      "Kesib olish",
      "Tahrirlash"
     ]
    ]
   }
  }
 ],
 "survey": [
  "Kursning maqsadi va tuzilishi tushunarli.",
  "Mavzu bosqichlari (video, xulosa, topshiriq, quiz, oʻyin) mantiqiy ketma-ketlikda joylashgan.",
  "Video va AI xulosa mavzuni tushunishga yordam berdi.",
  "Topshiriqlar va quiz mavzuni faol mustahkamlashga undaydi.",
  "Xato javobdan keyingi maslahatlar foydali boʻldi.",
  "XP, nishonlar va oʻyin oʻqishga qiziqish uygʻotadi.",
  "Interfeys qulay: tugmalar, matn va navigatsiya tushunarli (telefonda ham).",
  "Oʻqituvchi paneli sinfni boshqarish uchun foydali."
 ],
 "tutorUmumiy": [
  [
   "Bu mavzuni sodda tushuntir",
   null
  ],
  [
   "Menga hayotiy misol keltir",
   null
  ],
  [
   "Meni sinab koʻr: bitta savol ber",
   null
  ]
 ],
 "yangiliklar": [
  [
   "🧱",
   "Yangi boʻlim: Scratch dasturlash",
   "Uchta yangi mavzu va bloklarni moslash oʻyini qoʻshildi."
  ],
  [
   "🏆",
   "Haftalik musobaqa",
   "Eng koʻp tanga toʻplagan sinf yakshanba kuni eʼlon qilinadi."
  ],
  [
   "🤖",
   "AI-yordamchi Bola",
   "Endi istalgan mavzu boʻyicha savol bering — Bola oʻylashga yordam beradi."
  ],
  [
   "🎡",
   "Omad barabani",
   "Barabanni aylantiring, tasodifiy savolga javob bering va tanga yuting."
  ]
 ],
 "oquvchilar": [
  [
   "Madina Y.",
   "5-A",
   640
  ],
  [
   "Jasur T.",
   "5-B",
   585
  ],
  [
   "Shahzoda R.",
   "5-A",
   530
  ],
  [
   "Bekzod N.",
   "5-V",
   470
  ],
  [
   "Dilnoza K.",
   "5-B",
   415
  ],
  [
   "Abdulloh S.",
   "5-A",
   360
  ],
  [
   "Sevinch M.",
   "5-V",
   290
  ],
  [
   "Temur O.",
   "5-B",
   240
  ],
  [
   "Malika R.",
   "5-A",
   185
  ]
 ],
 "sinflar": [
  [
   "5-A",
   2710
  ],
  [
   "5-B",
   2390
  ],
  [
   "5-V",
   1820
  ]
 ],
 "reqs": [
  [
   "Abdulloh K.",
   "bugun, 08:12"
  ],
  [
   "Malika R.",
   "bugun, 08:40"
  ],
  [
   "Temur S.",
   "kecha, 19:05"
  ]
 ],
 "rep": [
  [
   "Kompyuter va uning qurilmalari",
   88
  ],
  [
   "Kiritish va chiqarish qurilmalari",
   81
  ],
  [
   "Fayl va papkalar",
   74
  ],
  [
   "Parol va shaxsiy maʼlumotlar xavfsizligi",
   72
  ],
  [
   "Fishing va internet odobi",
   56
  ],
  [
   "Algoritm nima?",
   69
  ]
 ]
};
