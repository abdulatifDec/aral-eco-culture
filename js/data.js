/* ARAL ECO-CULTURE — data. Edit this file to add places, routes and tour operators. */
window.AEC = window.AEC || {};

/* ---------- CONFIG ---------- */
AEC.CONFIG = {
  FORM_URL: "",   // paste your Google Form link here to show the "Leave feedback" button
  SITE_URL: "",   // optional: public address for the QR code (empty = current page address)
  START: [43.2, 59.6], // initial map centre (Nukus – Moynaq corridor)
  ZOOM: 8
};

/* ---------- PLACES (pilot region: Nukus – Moynaq) ----------
   Coordinates are approximate (±1–2 km). Verify on site before publishing.
   cat: museum | history | stop | nature
   dwell = recommended minutes spent at the place */
AEC.PLACES = [
  { id: "nukus", cat: "stop", lat: 42.4617, lng: 59.6003, dwell: 0,
    name: { ru: "Нукус", uz: "Nukus", en: "Nukus" },
    desc: { ru: "Столица Каракалпакстана. Начало маршрута: гостиницы, магазины, топливо и транспорт.",
            uz: "Qoraqalpog‘iston poytaxti. Marshrut boshlanishi: mehmonxonalar, do‘konlar, yoqilg‘i va transport.",
            en: "Capital of Karakalpakstan. Start of the route: hotels, shops, fuel and transport." } },
  { id: "savitsky", cat: "museum", lat: 42.4615, lng: 59.6040, dwell: 120,
    name: { ru: "Музей Савицкого", uz: "Savitskiy muzeyi", en: "Savitsky Museum" },
    desc: { ru: "Государственный музей искусств Каракалпакстана — одна из крупнейших коллекций русского авангарда и народного искусства региона.",
            uz: "Qoraqalpog‘iston davlat san’at muzeyi — rus avangardi va mintaqa xalq san’atining yirik to‘plamlaridan biri.",
            en: "Karakalpakstan State Museum of Art — one of the largest collections of Russian avant-garde and regional folk art." } },
  { id: "mizdakhan", cat: "history", lat: 42.4000, lng: 59.4500, dwell: 90,
    name: { ru: "Мизданхан (некрополь)", uz: "Mizdakhan (nekropol)", en: "Mizdakhan necropolis" },
    desc: { ru: "Древний некрополь и городище близ Нукуса: мавзолеи, холмы и панорама окрестностей.",
            uz: "Nukus yaqinidagi qadimiy nekropol va shahar xarobasi: maqbaralar, tepaliklar va manzara.",
            en: "Ancient necropolis and settlement near Nukus: mausoleums, hills and wide views." } },
  { id: "kungrad", cat: "stop", lat: 43.0689, lng: 58.9061, dwell: 20,
    name: { ru: "Кунград", uz: "Qo‘ng‘irot", en: "Kungrad" },
    desc: { ru: "Город примерно на полпути из Нукуса в Муйнак: удобная остановка — еда, топливо, отдых.",
            uz: "Nukusdan Mo‘ynoqqa yo‘lning taxminan yarmida: ovqat, yoqilg‘i va dam olish uchun qulay to‘xtash joyi.",
            en: "Town roughly halfway from Nukus to Moynaq: a convenient stop for food, fuel and rest." } },
  { id: "ships", cat: "history", lat: 43.7745, lng: 59.0105, dwell: 60,
    name: { ru: "Кладбище кораблей (Муйнак)", uz: "Kemalar qabristoni (Mo‘ynoq)", en: "Ship graveyard (Moynaq)" },
    desc: { ru: "Ржавые суда на песке — символ высохшего Арала. Лучший свет — утро и закат. Ходите по обозначенным дорожкам, не лазайте по хрупким конструкциям.",
            uz: "Qumdagi zanglagan kemalar — qurigan Orol ramzi. Eng yaxshi yorug‘lik — ertalab va kechqurun. Belgilangan yo‘llardan yuring, zaif konstruksiyalarga chiqmang.",
            en: "Rusting ships on the sand — the symbol of the vanished Aral. Best light at morning and sunset. Keep to marked paths and do not climb on fragile structures." } },
  { id: "museum", cat: "museum", lat: 43.7686, lng: 59.0215, dwell: 45,
    name: { ru: "Музей Муйнака", uz: "Mo‘ynoq muzeyi", en: "Moynaq museum" },
    desc: { ru: "Краеведческая экспозиция о рыбной промышленности, истории порта и жизни до и после ухода моря.",
            uz: "Baliqchilik, port tarixi va dengiz chekinishidan oldingi va keyingi hayot haqidagi o‘lkashunoslik ko‘rgazmasi.",
            en: "Local-history exhibition about the fishing industry, the port and life before and after the sea retreated." } }
];

/* Order along the pilot route (used to sort a custom plan) */
AEC.ORDER = ["nukus", "savitsky", "mizdakhan", "kungrad", "ships", "museum"];

/* Approximate ROAD distances between places, km (verify before travel).
   Missing pairs are estimated as straight-line distance × 1.3. */
AEC.LEGS = {
  "nukus|savitsky": 3, "nukus|mizdakhan": 25, "savitsky|mizdakhan": 25,
  "nukus|kungrad": 115, "kungrad|savitsky": 117, "kungrad|mizdakhan": 125,
  "nukus|ships": 212, "nukus|museum": 210,
  "kungrad|ships": 98, "kungrad|museum": 95,
  "ships|museum": 4, "savitsky|ships": 214, "savitsky|museum": 212
};

/* Ready-made trips. Each day: list of place ids and the default start time. */
AEC.PRESETS = {
  day1: { days: [ { stops: ["nukus", "kungrad", "ships", "museum", "nukus"], start: "06:00" } ] },
  day2: { days: [
    { stops: ["nukus", "savitsky", "mizdakhan", "nukus"], start: "09:00", night: "nukus" },
    { stops: ["nukus", "kungrad", "ships", "museum", "nukus"], start: "07:00" }
  ] }
};

/* ---------- TOUR OPERATORS ----------
   Add ONLY verified, licensed companies. Example entry (remove the // to use):
   { name: "Company name", phone: "+998 ...", telegram: "https://t.me/...", url: "https://...",
     langs: ["uz","ru","en"], note: { ru: "…", uz: "…", en: "…" } } */
AEC.OPERATORS = [
  { id: "sun", name: "Sun Travel Group", lat: 41.365, lng: 69.285,   /* map point = district level (approximate) */
    city: { ru: "Ташкент, Узбекистан", uz: "Toshkent, O‘zbekiston", en: "Tashkent, Uzbekistan" },
    address: "Abdulla Qodiriy Street 38/7, Yunusabad District, Tashkent, 100017",
    phones: ["+998 90 903 22 11", "+998 90 910 22 11"], email: "tashkent@suntravel.uz", url: "https://suntravel.uz",
    social: [{ n: "Instagram", u: "https://www.instagram.com/suntravel.uzb/" }, { n: "Facebook", u: "https://www.facebook.com/suntraveluz/" }],
    note: { ru: "Туроператор с 2013 года, туры по Центральной Азии. Спросите про маршрут Нукус – Муйнак.",
            uz: "2013-yildan beri turoperator, Markaziy Osiyo turlari. Nukus – Mo‘ynoq yo‘nalishi haqida so‘rang.",
            en: "Tour operator since 2013, trips across Central Asia. Ask about the Nukus – Moynaq route." },
    verify: { ru: "Адрес, телефоны и сайт совпадают с открытыми справочниками (Golden Pages, Yellow Pages Uzbekistan).",
              uz: "Manzil, telefonlar va sayt ochiq ma’lumotnomalar (Golden Pages, Yellow Pages Uzbekistan) bilan mos.",
              en: "Address, phones and website match public directories (Golden Pages, Yellow Pages Uzbekistan)." } },
  { id: "oasis", name: "Oasis International Travel (Tours to Uzbekistan – Oasis Travel Int.)", lat: 41.285, lng: 69.2,
    city: { ru: "Ташкент, Узбекистан", uz: "Toshkent, O‘zbekiston", en: "Tashkent, Uzbekistan" },
    address: "Baynalminal Street 52/2, Chilanzar District, Tashkent, 100096",
    phones: ["+998 93 511 31 11"], email: "", url: "",
    social: [],
    note: { ru: "По описанию компании, в программе есть экспедиция к высыхающему Аралу и индивидуальные туры.",
            uz: "Kompaniya ta’rifiga ko‘ra, dasturda qurib borayotgan Orolga ekspeditsiya va individual turlar bor.",
            en: "According to the company’s listing, its programme includes an expedition to the shrinking Aral Sea and tailor-made tours." },
    verify: { ru: "Адрес и телефон указаны в бизнес-каталоге; сайт не подтверждён — уточните по телефону.",
              uz: "Manzil va telefon biznes katalogida ko‘rsatilgan; sayt tasdiqlanmagan — telefon orqali aniqlang.",
              en: "Address and phone are listed in a business catalogue; the website is not confirmed — check by phone." } }
];

/* ---------- REAL OUTLINES traced from images/aral-map-1960.jpg ([lat, lon]) ---------- */
AEC.SHORE = [[46.7161,61.576],[46.7156,61.5114],[46.7539,61.4835],[46.7534,61.4189],[46.7144,61.3453],[46.6436,61.3365],[46.6426,61.1889],[46.6365,61.2443],[46.4755,61.236],[46.4558,61.19],[46.4472,60.8949],[46.4853,60.8208],[46.543,60.7744],[46.6074,60.774],[46.7106,60.8287],[46.736,60.7917],[46.7351,60.6625],[46.7538,60.5886],[46.7405,60.5241],[46.7157,60.6442],[46.665,60.7368],[46.5942,60.7372],[46.5421,60.6544],[46.5412,60.5253],[46.5858,60.4697],[46.5786,60.3682],[46.649,60.3125],[46.6679,60.257],[46.5898,60.1283],[46.5893,60.0637],[46.5175,59.935],[46.4984,59.972],[46.3888,59.9819],[46.3828,60.0465],[46.2992,60.1116],[46.2674,60.1855],[46.2415,60.1857],[46.2159,60.2227],[46.1445,60.2139],[46.1561,60.0294],[46.0712,59.956],[46.0705,59.8638],[46.1545,59.8172],[46.2323,59.8167],[46.2963,59.7149],[46.2954,59.5857],[46.3147,59.5764],[46.2624,59.5029],[46.2434,59.5584],[46.1338,59.642],[46.0688,59.6424],[45.9968,59.5782],[45.8862,59.5881],[45.8467,59.5422],[45.7617,59.515],[45.7409,59.3583],[45.7467,59.2568],[45.8185,59.2564],[45.8841,59.3021],[45.9695,59.4031],[45.9888,59.3661],[45.9687,59.2924],[45.916,59.2189],[45.9151,59.0898],[45.9407,59.025],[45.901,58.9422],[45.8806,58.8409],[45.8278,58.7489],[45.7031,58.6758],[45.5523,58.6582],[45.4929,58.6032],[45.3546,58.5671],[45.2682,58.4661],[45.2086,58.4296],[45.043,58.3844],[44.9897,58.3293],[44.91,58.3113],[44.8166,58.2473],[44.7236,58.257],[44.6109,58.3315],[44.5308,58.3319],[44.4501,58.2586],[44.2828,58.2687],[44.2227,58.306],[44.1096,58.445],[43.9007,58.4369],[43.7449,58.3916],[43.5965,58.4663],[43.6176,58.5676],[43.6589,58.6412],[43.6737,58.8072],[43.7013,58.8808],[43.7021,58.9731],[43.682,59.0009],[43.6956,59.0192],[43.6964,59.1115],[43.6762,59.1393],[43.7103,59.1668],[43.805,59.1662],[43.8544,59.4427],[43.8551,59.535],[43.7676,59.5724],[43.6864,59.5728],[43.6402,59.7299],[43.4568,59.7217],[43.4028,59.7681],[43.3347,59.7685],[43.3973,59.9434],[43.4993,59.9429],[43.5066,60.0074],[43.534,60.0349],[43.7441,60.043],[43.7849,60.0704],[43.8464,60.1531],[43.8541,60.273],[43.8812,60.2913],[43.8816,60.3467],[43.9223,60.3649],[43.9295,60.4294],[43.97,60.4292],[44.011,60.512],[44.078,60.4655],[44.1452,60.4651],[44.1594,60.5665],[44.2603,60.5936],[44.3483,60.7038],[44.4558,60.7586],[44.503,60.8137],[44.5101,60.8782],[44.5769,60.8778],[44.6582,61.0527],[44.7335,61.3198],[44.8128,61.264],[44.9177,61.0881],[45.1228,61.0685],[45.1489,61.0315],[45.2611,61.0308],[45.4054,60.9654],[45.5491,60.8631],[45.6669,60.844],[45.7254,60.7883],[45.8038,60.7879],[45.8243,60.9169],[45.89,60.9719],[45.9812,60.9806],[46.0325,60.8788],[46.0975,60.8784],[46.124,60.9613],[46.1633,61.0072],[46.1704,61.0902],[46.2492,61.2281],[46.5021,61.3558],[46.6323,61.5396]];
AEC.WATER = [[[45.943,59.3387],[45.8769,59.2099],[45.8825,59.0899],[45.8694,59.0808],[45.8691,59.0439],[45.8559,59.0255],[45.8686,58.9701],[45.8548,58.8687],[45.8415,58.8411],[45.8088,58.8321],[45.8085,58.7859],[45.6772,58.7129],[45.5659,58.7135],[45.5329,58.686],[45.5066,58.6862],[45.4999,58.6585],[45.4669,58.6403],[45.3483,58.6133],[45.2222,58.4848],[45.0501,58.4397],[44.9834,58.3755],[44.9037,58.3575],[44.8103,58.2934],[44.7173,58.3032],[44.578,58.387],[44.5178,58.3781],[44.4773,58.323],[44.4438,58.3047],[44.3635,58.3052],[44.3435,58.3237],[44.344,58.3791],[44.3781,58.4711],[44.4321,58.5262],[44.7128,58.5984],[44.7731,58.6534],[44.7997,58.6533],[44.8524,58.5976],[44.879,58.5975],[44.9323,58.6341],[44.9785,58.6061],[45.0387,58.6888],[45.0918,58.707],[45.197,58.651],[45.2696,58.6506],[45.3884,58.6961],[45.4282,58.742],[45.4612,58.751],[45.5278,58.8798],[45.5873,58.944],[45.7182,58.9433],[45.7445,58.9616],[45.7775,59.0167],[45.7779,59.0629],[45.8369,59.0994],[45.8116,59.2103],[45.8315,59.2471]],[[46.0328,60.0485],[46.0324,59.9839],[45.9857,59.8274],[45.9535,59.8737],[45.9798,59.9197],[45.9737,59.9658],[45.9411,59.966],[45.9344,59.9384],[45.8822,59.9295],[45.8826,59.9848],[45.9089,60.0123],[45.909,60.0308],[46.007,60.0671]],[[46.518,60.0088],[46.4086,60.0371],[46.3514,60.1758],[46.3788,60.3786],[46.3021,60.499],[46.2768,60.573],[46.3033,60.6651],[46.349,60.7201],[46.33,60.7756],[46.227,60.85],[46.1556,60.8412],[46.1165,60.8137],[46.0967,60.7769],[46.0645,60.814],[46.0711,60.8324],[46.1233,60.8598],[46.1303,60.9336],[46.1762,60.9979],[46.1898,61.0808],[46.2226,61.1268],[46.236,61.1913],[46.366,61.2736],[46.4303,61.2363],[46.4093,61.015],[46.4149,60.895],[46.4595,60.8118],[46.5363,60.7467],[46.5557,60.7466],[46.5033,60.6362],[46.5027,60.5532],[46.5217,60.507],[46.4635,60.4796],[46.4565,60.4151],[46.4755,60.3688],[46.5592,60.3499],[46.6359,60.2849],[46.5642,60.1561],[46.5573,60.0916]],[[46.6449,61.5026],[46.6574,61.4656],[46.657,61.401],[46.5858,61.3461],[46.5467,61.2817],[46.4888,61.3005],[46.489,61.3282],[46.515,61.3465],[46.5737,61.4476],[46.6256,61.5027]]];

/* Cities used on the then-and-now map */
AEC.CITIES = [
  { n: "Aralsk", lat: 46.79, lng: 61.66, dx: -6 },
  { n: "Moynaq", lat: 43.7683, lng: 59.0206, dx: 6 }
];

