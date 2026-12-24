/* QazaqInflation — проверенный локальный набор данных.
   Источник всех значений: Бюро национальной статистики АСПиР РК,
   «Инфляция в Республике Казахстан (ноябрь 2026г.)», опубликовано 01.12.2026.
   https://stat.gov.kz/ru/industries/economy/prices/publications/358651/
   Значения перенесены со страницы публикации 03.12.2026. Ничего не рассчитано «на глаз»:
   производные показатели (п.п., разрыв) вычисляются в коде из этих чисел. */
(function () {
  "use strict";

  var sources = {
    bns: {
      url: "https://stat.gov.kz/ru/industries/economy/prices/publications/358651/",
      date: "01.12.2026"
    },
    bnsHome: { url: "https://stat.gov.kz/" },
    nbk: { url: "https://nationalbank.kz/ru" },
    egov: { url: "https://data.egov.kz/" }
  };

  /* Ключевые показатели, ноябрь 2026 */
  var kpi = {
    annual: 9.2,          // годовая инфляция, % к ноябрю 2025
    annualOct: 9.2,       // годовая инфляция в октябре 2026
    monthly: 0.8,         // за месяц, % к октябрю 2026
    monthlyOct: 0.5,      // за предыдущий месяц
    food: 6.9, foodOct: 7.6,
    nonfood: 10.3, nonfoodOct: 10.4,
    services: 11.3, servicesOct: 10.3,
    positions: 537        // позиций в наборе товаров и услуг ИПЦ
  };

  /* Годовая инфляция, ноябрь к ноябрю предыдущего года, % */
  var annualNov = [
    { year: 2024, value: 8.4 },
    { year: 2025, value: 12.4 },
    { year: 2026, value: 9.2 }
  ];

  /* Инфляция за месяц (ноябрь к октябрю), % */
  var monthlyNov = [
    { year: 2022, total: 1.4, food: 1.8, nonfood: 1.6, services: 0.8 },
    { year: 2023, total: 1.0, food: 0.7, nonfood: 0.5, services: 1.7 },
    { year: 2024, total: 0.9, food: 1.1, nonfood: 0.7, services: 0.8 },
    { year: 2025, total: 0.8, food: 1.0, nonfood: 0.9, services: 0.3 },
    { year: 2026, total: 0.8, food: 0.4, nonfood: 0.8, services: 1.3 }
  ];

  /* Годовая инфляция в регионах на конец периода (ноябрь), % прироста */
  var regionalData = [
    { id: "kz",   type: "country", y2026: 9.2,  y2025: 12.4, y2024: 8.4,  name: { ru: "Республика Казахстан", kk: "Қазақстан Республикасы", en: "Republic of Kazakhstan" } },
    { id: "abai", type: "region",  y2026: 7.3,  y2025: 11.9, y2024: 9.3,  name: { ru: "Область Абай", kk: "Абай облысы", en: "Abai Region" } },
    { id: "akm",  type: "region",  y2026: 9.9,  y2025: 13.8, y2024: 8.8,  name: { ru: "Акмолинская область", kk: "Ақмола облысы", en: "Akmola Region" } },
    { id: "akt",  type: "region",  y2026: 7.2,  y2025: 12.9, y2024: 8.3,  name: { ru: "Актюбинская область", kk: "Ақтөбе облысы", en: "Aktobe Region" } },
    { id: "alr",  type: "region",  y2026: 10.0, y2025: 12.7, y2024: 6.5,  name: { ru: "Алматинская область", kk: "Алматы облысы", en: "Almaty Region" } },
    { id: "atr",  type: "region",  y2026: 9.3,  y2025: 13.5, y2024: 8.8,  name: { ru: "Атырауская область", kk: "Атырау облысы", en: "Atyrau Region" } },
    { id: "wko",  type: "region",  y2026: 8.8,  y2025: 12.1, y2024: 9.0,  name: { ru: "Западно-Казахстанская область", kk: "Батыс Қазақстан облысы", en: "West Kazakhstan Region" } },
    { id: "zhm",  type: "region",  y2026: 8.7,  y2025: 11.8, y2024: 6.3,  name: { ru: "Жамбылская область", kk: "Жамбыл облысы", en: "Zhambyl Region" } },
    { id: "zht",  type: "region",  y2026: 9.8,  y2025: 12.7, y2024: 8.4,  name: { ru: "Область Жетісу", kk: "Жетісу облысы", en: "Zhetysu Region" } },
    { id: "krg",  type: "region",  y2026: 7.8,  y2025: 13.1, y2024: 8.9,  name: { ru: "Карагандинская область", kk: "Қарағанды облысы", en: "Karaganda Region" } },
    { id: "kst",  type: "region",  y2026: 9.0,  y2025: 12.0, y2024: 7.6,  name: { ru: "Костанайская область", kk: "Қостанай облысы", en: "Kostanay Region" } },
    { id: "kzo",  type: "region",  y2026: 8.8,  y2025: 11.7, y2024: 8.0,  name: { ru: "Кызылординская область", kk: "Қызылорда облысы", en: "Kyzylorda Region" } },
    { id: "mng",  type: "region",  y2026: 7.7,  y2025: 11.6, y2024: 9.4,  name: { ru: "Мангистауская область", kk: "Маңғыстау облысы", en: "Mangystau Region" } },
    { id: "pvl",  type: "region",  y2026: 6.6,  y2025: 12.9, y2024: 7.8,  name: { ru: "Павлодарская область", kk: "Павлодар облысы", en: "Pavlodar Region" } },
    { id: "sko",  type: "region",  y2026: 10.8, y2025: 13.4, y2024: 9.4,  name: { ru: "Северо-Казахстанская область", kk: "Солтүстік Қазақстан облысы", en: "North Kazakhstan Region" } },
    { id: "trk",  type: "region",  y2026: 10.0, y2025: 12.3, y2024: 7.6,  name: { ru: "Туркестанская область", kk: "Түркістан облысы", en: "Turkistan Region" } },
    { id: "ult",  type: "region",  y2026: 8.2,  y2025: 14.0, y2024: 6.9,  name: { ru: "Область Ұлытау", kk: "Ұлытау облысы", en: "Ulytau Region" } },
    { id: "vko",  type: "region",  y2026: 8.8,  y2025: 12.5, y2024: 8.9,  name: { ru: "Восточно-Казахстанская область", kk: "Шығыс Қазақстан облысы", en: "East Kazakhstan Region" } },
    { id: "ast",  type: "city",    y2026: 10.5, y2025: 12.9, y2024: 10.3, name: { ru: "г. Астана", kk: "Астана қ.", en: "Astana city" } },
    { id: "alm",  type: "city",    y2026: 10.0, y2025: 11.4, y2024: 9.0,  name: { ru: "г. Алматы", kk: "Алматы қ.", en: "Almaty city" } },
    { id: "shm",  type: "city",    y2026: 9.2,  y2025: 11.8, y2024: 7.7,  name: { ru: "г. Шымкент", kk: "Шымкент қ.", en: "Shymkent city" } }
  ];

  /* Вклад групп и отдельных позиций в годовую инфляцию, ноябрь 2026 (темп, %; вклад, п.п.) */
  var contributions = {
    groups: [
      { id: "food", rate: 6.9, contrib: 2.769 },
      { id: "nonfood", rate: 10.3, contrib: 2.977 },
      { id: "services", rate: 11.3, contrib: 3.467 }
    ],
    items: [
      { id: "gas", group: "services", rate: 31.4, contrib: 0.293, name: { ru: "Газ", kk: "Газ", en: "Gas" } },
      { id: "sewer", group: "services", rate: 24.9, contrib: 0.045, name: { ru: "Водоотведение", kk: "Су бұру", en: "Sewerage" } },
      { id: "coldwater", group: "services", rate: 21.5, contrib: 0.113, name: { ru: "Холодная вода", kk: "Суық су", en: "Cold water" } },
      { id: "housing", group: "services", rate: 14.2, contrib: 1.368, name: { ru: "Жилищные услуги, вода, электроэнергия, газ и топливо", kk: "Тұрғын үй қызметтері, су, электр энергиясы, газ және отын", en: "Housing, water, electricity, gas and fuels" } },
      { id: "power", group: "services", rate: 13.6, contrib: 0.202, name: { ru: "Электроэнергия", kk: "Электр энергиясы", en: "Electricity" } },
      { id: "rent", group: "services", rate: 12.8, contrib: 0.217, name: { ru: "Аренда жилья", kk: "Тұрғын үй жалдау", en: "Housing rent" } },
      { id: "shoes", group: "nonfood", rate: 11.4, contrib: 0.375, name: { ru: "Обувь", kk: "Аяқ киім", en: "Footwear" } },
      { id: "clothes", group: "nonfood", rate: 10.7, contrib: 0.647, name: { ru: "Одежда", kk: "Киім", en: "Clothing" } },
      { id: "sausage", group: "food", rate: 10.3, contrib: 0.362, name: { ru: "Колбасы, изделия из мяса", kk: "Шұжықтар, ет өнімдері", en: "Sausages and meat products" } },
      { id: "bread", group: "food", rate: 9.9, contrib: 0.311, name: { ru: "Хлеб и хлебобулочные изделия", kk: "Нан және нан өнімдері", en: "Bread and bakery products" } },
      { id: "petrol", group: "nonfood", rate: 9.1, contrib: 0.315, name: { ru: "Бензин", kk: "Бензин", en: "Petrol" } },
      { id: "meat", group: "food", rate: 7.9, contrib: 0.735, name: { ru: "Мясо и птица", kk: "Ет және құс еті", en: "Meat and poultry" } },
      { id: "milk", group: "food", rate: 7.7, contrib: 0.110, name: { ru: "Молоко питьевое", kk: "Ауыз сүт", en: "Drinking milk" } },
      { id: "grain", group: "food", rate: 3.2, contrib: 0.043, name: { ru: "Крупы", kk: "Жармалар", en: "Cereals" } },
      { id: "veg", group: "food", rate: -2.1, contrib: -0.113, name: { ru: "Овощи", kk: "Көкөністер", en: "Vegetables" } },
      { id: "fruit", group: "food", rate: -3.1, contrib: -0.136, name: { ru: "Фрукты, ягоды и орехи", kk: "Жемістер, жидектер және жаңғақтар", en: "Fruit, berries and nuts" } },
      { id: "sugar", group: "food", rate: -6.7, contrib: -0.050, name: { ru: "Сахар", kk: "Қант", en: "Sugar" } }
    ]
  };

  /* Структура корзины для калькулятора, % — учебное допущение авторов, в публикации БНС этих долей нет. */
  var weights = { food: 41.1, nonfood: 28.4, services: 30.5 };

  /* Средние розничные цены на продукты, ноябрь каждого года, ₸ (Республика Казахстан).
     Источник: БНС, «Розничные цены на отдельные товары и услуги в Республике Казахстан», таблица 1.
     Взяты только позиции, название которых не менялось с 2022 по 2026 год. null — БНС не публикует цену за этот год.
     qty — условный набор авторов для новогоднего стола, не официальная норма. */
  var foodPrices = {
    years: [2022, 2023, 2024, 2025, 2026],
    files: { 2022: 5507, 2023: 6205, 2024: 196835, 2025: 358656, 2026: 358657 },
    date: "09.12.2026",
    items: [
      { id: "beef",     cat: "meat",    unit: "kg",  qty: 2,   p: [2421, 2633, 2691, 3491, 3808], name: { ru: "Говядина с костями", kk: "Сүйекті сиыр еті", en: "Beef, bone-in" } },
      { id: "chicken",  cat: "meat",    unit: "kg",  qty: 2,   p: [1380, 1447, 1490, 1634, 1746], name: { ru: "Куры", kk: "Тауық еті", en: "Chicken" } },
      { id: "sausage",  cat: "meat",    unit: "kg",  qty: 0.5, p: [2591, 2817, 2971, 3358, 3749], name: { ru: "Колбаса варёная", kk: "Пісірілген шұжық", en: "Boiled sausage" } },
      { id: "herring",  cat: "meat",    unit: "kg",  qty: 0.5, p: [1560, 1647, 1804, 2335, 2680], name: { ru: "Сельдь солёная", kk: "Тұздалған майшабақ", en: "Salted herring" } },
      { id: "sprats",   cat: "meat",    unit: "can", qty: 1,   p: [803, 937, 1048, 1095, 1260],   name: { ru: "Шпроты в масле", kk: "Майдағы шпрот", en: "Sprats in oil" } },
      { id: "eggs",     cat: "dairy",   unit: "ten", qty: 2,   p: [468, 521, 542, 561, 613],      name: { ru: "Яйца, 1 категория", kk: "Жұмыртқа, 1-санат", en: "Eggs, category 1" } },
      { id: "smetana",  cat: "dairy",   unit: "kg",  qty: 0.5, p: [1724, 1920, 2023, 2252, 2372], name: { ru: "Сметана", kk: "Қаймақ", en: "Sour cream" } },
      { id: "tvorog",   cat: "dairy",   unit: "kg",  qty: 0,   p: [1870, 2116, 2173, 2300, 2535], name: { ru: "Творог 5–9%", kk: "Сүзбе 5–9%", en: "Cottage cheese 5–9%" } },
      { id: "potato",   cat: "veg",     unit: "kg",  qty: 3,   p: [155, 136, 177, 189, 213],      name: { ru: "Картофель", kk: "Картоп", en: "Potatoes" } },
      { id: "carrot",   cat: "veg",     unit: "kg",  qty: 1,   p: [145, 169, 152, 178, 204],      name: { ru: "Морковь", kk: "Сәбіз", en: "Carrots" } },
      { id: "onion",    cat: "veg",     unit: "kg",  qty: 1,   p: [116, 109, 127, 124, 133],      name: { ru: "Лук репчатый", kk: "Пияз", en: "Onions" } },
      { id: "beet",     cat: "veg",     unit: "kg",  qty: 1,   p: [226, 244, 263, 293, 323],      name: { ru: "Свёкла", kk: "Қызылша", en: "Beetroot" } },
      { id: "cucumber", cat: "veg",     unit: "kg",  qty: 1,   p: [691, 648, 824, 833, 754],      name: { ru: "Огурцы", kk: "Қияр", en: "Cucumbers" } },
      { id: "tomato",   cat: "veg",     unit: "kg",  qty: 1,   p: [678, 727, 937, 892, 798],      name: { ru: "Помидоры", kk: "Қызанақ", en: "Tomatoes" } },
      { id: "orange",   cat: "fruit",   unit: "kg",  qty: 3,   p: [959, 1143, 1192, 1262, 1154],  name: { ru: "Апельсины", kk: "Апельсин", en: "Oranges" } },
      { id: "apple",    cat: "fruit",   unit: "kg",  qty: 2,   p: [528, 598, 655, 755, 658],      name: { ru: "Яблоки", kk: "Алма", en: "Apples" } },
      { id: "banana",   cat: "fruit",   unit: "kg",  qty: 0,   p: [867, 878, 944, 1054, 961],     name: { ru: "Бананы", kk: "Банан", en: "Bananas" } },
      { id: "lemon",    cat: "fruit",   unit: "kg",  qty: 0,   p: [1181, 1293, 1166, 1745, 1384], name: { ru: "Лимоны", kk: "Лимон", en: "Lemons" } },
      { id: "mayo",     cat: "grocery", unit: "kg",  qty: 0.5, p: [1677, 1777, 1863, 2116, 2393], name: { ru: "Майонез", kk: "Майонез", en: "Mayonnaise" } },
      { id: "oil",      cat: "grocery", unit: "l",   qty: 1,   p: [909, 748, 706, 854, 889],      name: { ru: "Масло подсолнечное", kk: "Күнбағыс майы", en: "Sunflower oil" } },
      { id: "sugar",    cat: "grocery", unit: "kg",  qty: 1,   p: [505, 412, 395, 420, 383],      name: { ru: "Сахар-песок", kk: "Құмшекер", en: "Granulated sugar" } },
      { id: "rice",     cat: "grocery", unit: "kg",  qty: 0,   p: [489, 664, 664, 621, 543],      name: { ru: "Рис шлифованный", kk: "Ақталған күріш", en: "Polished rice" } },
      { id: "bread",    cat: "grocery", unit: "kg",  qty: 1,   p: [197, 199, 213, 223, 232],      name: { ru: "Хлеб пшеничный, 1 сорт", kk: "Бидай наны, 1-сұрып", en: "Wheat bread, grade 1" } },
      { id: "caramel",  cat: "grocery", unit: "kg",  qty: 0.5, p: [1136, 1426, 1532, 1637, 1783], name: { ru: "Карамель", kk: "Карамель", en: "Caramel sweets" } },
      { id: "candy",    cat: "grocery", unit: "kg",  qty: 0,   p: [1665, 1943, 2098, 2308, null], name: { ru: "Конфеты неглазированные шоколадом", kk: "Шоколадпен жылтыратылмаған кәмпиттер", en: "Sweets without chocolate glaze" } }
    ]
  };
  function priceOf(item, year) { var v = item.p[foodPrices.years.indexOf(year)]; return typeof v === "number" ? v : null; }
  /* Стоимость набора в двух годах. Товар без цены хотя бы в одном из них пропускается и попадает в skipped. */
  function basketCost(yearA, yearB, qty) {
    var a = 0, b = 0, used = 0, skipped = [];
    foodPrices.items.forEach(function (it) {
      var q = qty ? qty[it.id] : it.qty;
      if (!(q > 0)) return;
      var pa = priceOf(it, yearA), pb = priceOf(it, yearB);
      if (pa === null || pb === null) { skipped.push(it); return; }
      a += pa * q; b += pb * q; used++;
    });
    return { a: a, b: b, diff: b - a, pct: a > 0 ? (b - a) / a * 100 : null, used: used, skipped: skipped };
  }
  /* Рейтинг продуктов по изменению средней цены, % */
  function rankPrices(yearA, yearB) {
    return foodPrices.items.filter(function (it) { return priceOf(it, yearA) !== null && priceOf(it, yearB) !== null; })
      .map(function (it) { var a = priceOf(it, yearA), b = priceOf(it, yearB); return { item: it, a: a, b: b, diff: b - a, pct: (b - a) / a * 100 }; })
      .sort(function (x, y) { return y.pct - x.pct; });
  }
  /* Накопленный рост цен: годовые показатели ноября перемножаются, а не складываются */
  function accumulated(fromYear) {
    return annualNov.reduce(function (k, r) { return r.year > fromYear ? k * (1 + r.value / 100) : k; }, 1);
  }

  /* Заявление Председателя Национального Банка РК о базовой ставке, 04.12.2026. Прогнозы — не факт. */
  var nbk = {
    url: "https://nationalbank.kz/ru/news/informacionnye-soobshcheniya/20934", date: "04.12.2026",
    baseRate: 15.75, expectations: 11.4, utilities: 19.3, marketServices: 10.2,
    forecast2026: [9, 9.5], forecast2027: [7, 9], forecast2028: 5
  };

  /* Производные показатели — считаются, а не вводятся вручную */
  function round1(x) { return Math.round(x * 10) / 10; }
  var regionsOnly = regionalData.filter(function (r) { return r.type !== "country"; });
  var max2026 = regionsOnly.reduce(function (a, b) { return b.y2026 > a.y2026 ? b : a; });
  var min2026 = regionsOnly.reduce(function (a, b) { return b.y2026 < a.y2026 ? b : a; });
  var derived = {
    slowdown: round1(annualNov[1].value - annualNov[2].value),      // 12,4 − 9,2 = 3,2 п.п.
    vs2024: round1(annualNov[2].value - annualNov[0].value),        // 9,2 − 8,4 = 0,8 п.п.
    monthlyChange: round1(kpi.monthly - kpi.monthlyOct),            // 0,8 − 0,5 = 0,3 п.п.
    maxRegion: max2026,
    minRegion: min2026,
    gap: round1(max2026.y2026 - min2026.y2026),                     // 10,8 − 6,6 = 4,2 п.п.
    regionsSlowed: regionsOnly.filter(function (r) { return r.y2026 < r.y2025; }).length,
    regionsAboveKz: regionsOnly.filter(function (r) { return r.y2026 > kpi.annual; }).length,
    regionCount: regionsOnly.length
  };

  window.QI_DATA = {
    sources: sources, kpi: kpi, annualNov: annualNov, monthlyNov: monthlyNov,
    regionalData: regionalData, contributions: contributions, weights: weights, derived: derived,
    foodPrices: foodPrices, priceOf: priceOf, basketCost: basketCost, rankPrices: rankPrices, accumulated: accumulated, nbk: nbk
  };
})();
