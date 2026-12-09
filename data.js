// InfoBola prototipi uchun maʼlumotlar
const D = {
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
  "summary": [
    "Shaxsiy maʼlumot — ism-familiya, manzil, telefon, maktab, parol kabi sizni topishga yordam beradigan axborot.",
    "Parol — akkauntingizning maxfiy kaliti, login esa hamma bilishi mumkin boʻlgan nom.",
    "«123456», ism yoki tugʻilgan yildan iborat parollar kuchsiz: ularni oson topishadi.",
    "Kuchli parol: kamida 12 belgi, katta-kichik harf, raqam va belgi aralash.",
    "Eslab qolish uchun «jumla usuli»dan foydalaning va har bir saytga alohida parol qoʻying.",
    "Parol va SMS-kodni hech kimga aytmang; umumiy kompyuterda akkauntdan chiqing.",
    "Sovgʻa vaʼda qilib parol soʻragan xabar — fishing: bosmang, kattalarga koʻrsating."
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
  ],
  "board": [
    [
      "Madina",
      215
    ],
    [
      "Jasur",
      190
    ],
    [
      "Shahzoda",
      160
    ],
    [
      "Bekzod",
      120
    ],
    [
      "Dilnoza",
      95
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
      "Axborot va uning turlari",
      88
    ],
    [
      "Kiritish va chiqarish qurilmalari",
      81
    ],
    [
      "Fayl, papka va kengaytmalar",
      74
    ],
    [
      "Matnni formatlash",
      69
    ],
    [
      "Fishing va firibgarlikni tanish",
      56
    ],
    [
      "Parol va shaxsiy maʼlumotlar xavfsizligi",
      72
    ]
  ],
  "ai": [
    [
      "Qaysi parol kuchliroq: «Sardor2014» yoki «Qor#9Bulut!Ota»?",
      "«Qor#9Bulut!Ota»"
    ],
    [
      "Ikki bosqichli tasdiqlashda telefonga nima keladi?",
      "SMS-kod"
    ],
    [
      "Fishing xabari koʻpincha nimani soʻraydi?",
      "Parol yoki kod"
    ]
  ],
  "sort": [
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
  ],
  "zones": [
    "Kuchsiz",
    "Kuchli"
  ],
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
  "tests": [
    {
      "q": "Quyidagilardan qaysi biri shaxsiy maʼlumot hisoblanadi?",
      "o": [
        "Sevimli multfilm",
        "Uy manzili",
        "Ob-havo",
        "Sevimli rang"
      ],
      "a": 1,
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
      "a": 0,
      "h": ""
    },
    {
      "q": "Qaysi parol eng kuchli?",
      "o": [
        "123456",
        "Ali2014",
        "qwerty",
        "Mhk2tko!Bola"
      ],
      "a": 3,
      "h": "Uzun, harf, raqam va belgi aralash parolni toping."
    },
    {
      "q": "«Ali2014» paroli nima uchun kuchsiz?",
      "o": [
        "Juda uzun",
        "Ism va tugʻilgan yildan iborat",
        "Belgilar koʻp",
        "Katta harf bor"
      ],
      "a": 1,
      "h": "Bu parolda nimalar bor: ism va yil. Ularni begona taxmin qila oladimi?"
    },
    {
      "q": "Kuchli parol kamida nechta belgidan iborat boʻlishi tavsiya etiladi?",
      "o": [
        "4 ta",
        "6 ta",
        "12 ta",
        "2 ta"
      ],
      "a": 2,
      "h": ""
    },
    {
      "q": "Parolni kimga aytish mumkin?",
      "o": [
        "Eng yaqin doʻstga",
        "Sinfdoshga",
        "Hech kimga (faqat ota-onaga)",
        "Oʻyindagi yangi tanishga"
      ],
      "a": 2,
      "h": "Parol — uyingiz kaliti. Kalitni kimlarga berasiz?"
    },
    {
      "q": "Login va parolning farqi nimada?",
      "o": [
        "Login — maxfiy, parol — ochiq",
        "Login — hamma bilishi mumkin boʻlgan nom, parol — maxfiy kalit",
        "Ikkalasi bir xil",
        "Parol kerak emas"
      ],
      "a": 1,
      "h": ""
    },
    {
      "q": "Maktab kompyuteridan foydalanib boʻlgach nima qilish kerak?",
      "o": [
        "Akkauntdan chiqish",
        "Parolni ekranga yozib qoʻyish",
        "Brauzerni ochiq qoldirish",
        "Parolni saqlab qoʻyish"
      ],
      "a": 0,
      "h": ""
    },
    {
      "q": "Barcha saytlar uchun bitta parol ishlatsa nima boʻladi?",
      "o": [
        "Hech narsa",
        "Bitta parol bilinsa, barcha akkauntlar xavf ostida qoladi",
        "Saytlar tezroq ochiladi",
        "Parol kuchliroq boʻladi"
      ],
      "a": 1,
      "h": "Bitta kalit barcha eshiklarni ochsa nima boʻladi?"
    },
    {
      "q": "Ikki bosqichli tasdiqlashda parolga qoʻshimcha nima kiritiladi?",
      "o": [
        "Tugʻilgan kun",
        "Telefonga kelgan SMS-kod",
        "Maktab raqami",
        "Sevimli rang"
      ],
      "a": 1,
      "h": ""
    },
    {
      "q": "Sizdan SMS-kodni soʻragan odam kim boʻlishi mumkin?",
      "o": [
        "Oʻqituvchi",
        "Firibgar",
        "Doʻst",
        "Shifokor"
      ],
      "a": 1,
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
      "a": 0,
      "h": ""
    },
    {
      "q": "Quyidagilardan qaysi biri fishing belgisi?",
      "o": [
        "Darslik matni",
        "«1000 olmos yutdingiz, parolingizni yozing!»",
        "Oʻqituvchining uy vazifasi",
        "Ob-havo maʼlumoti"
      ],
      "a": 1,
      "h": "Kutilmagan sovgʻa va parol soʻrash — qaysi javobda bor?"
    },
    {
      "q": "Shubhali havolali xabar kelsa, nima qilish kerak?",
      "o": [
        "Darhol bosish",
        "Doʻstlarga yuborish",
        "Bosmaslik va kattalarga koʻrsatish",
        "Parolni yozib javob berish"
      ],
      "a": 2,
      "h": ""
    },
    {
      "q": "Parolingizni kimdir bilib qolganini sezsangiz, birinchi navbatda nima qilasiz?",
      "o": [
        "Hech narsa qilmayman",
        "Parolni darhol oʻzgartiraman",
        "Akkauntni unutaman",
        "Yangi oʻyin oʻynayman"
      ],
      "a": 1,
      "h": "Kalitni yoʻqotsangiz, qulfni almashtirasiz."
    }
  ]
};
