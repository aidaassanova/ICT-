/* QazaqInflation — AI-аналитик (демонстрационная версия без внешнего API).
   Как работает: 1) вопрос приводится к нижнему регистру; 2) по словарям ключевых слов RU/KZ/EN
   определяется тема (регион, категории, динамика и т.д.); 3) ответ собирается из чисел data.js,
   все производные (п.п., места, разрыв) вычисляются в коде; 4) под ответом показываются тема и источник.
   Если тема не распознана, аналитик честно говорит, что отвечает только по набору БНС. */
(function () {
  "use strict";
  var I = window.QI_I18N, D = window.QI_DATA;
  var t = I.t, num = I.num;

  I.extend({
    ru: {
      "ag.ph": "Например: какая инфляция в Астане?",
      "ag.ask": "Спросить",
      "ag.label": "Вопрос AI-аналитику",
      "ag.presets": "Готовые вопросы",
      "ag.demo": "Демо-AI: распознаёт тему вопроса по ключевым словам и отвечает только числами из проверенного набора БНС. Внешние API и ключи не используются.",
      "ag.you": "Вы",
      "ag.bot": "AI-аналитик",
      "ag.hello": "Здравствуйте! Спросите об инфляции по данным БНС за ноябрь 2026 года или выберите готовый вопрос.",
      "ag.empty": "Введите вопрос — например, «Где самая высокая инфляция?»",
      "ag.topicLine": "Тема: {topic} · Источник: БНС АСПиР РК, 01.12.2026",
      "ag.topicLineEst": "Тема: {topic} · Учебная расчётная оценка, не официальный показатель БНС",
      "ag.clear": "Очистить диалог",
      "ag.more": "Другие примеры",
      "ag.less": "Скрыть примеры",
      "ag.q1": "Какая годовая инфляция в ноябре 2026?",
      "ag.q2": "Где самая высокая инфляция?",
      "ag.q3": "Что дорожает быстрее всего?",
      "ag.q4": "Как изменилась инфляция с 2024 года?",
      "ag.q5": "Какая инфляция в Астане?",
      "ag.q6": "Что подешевело за год?",
      "ag.q7": "Сколько будет стоить корзина за 100 000 тенге?",
      "ag.topic.annual": "годовая инфляция",
      "ag.topic.monthly": "месячная инфляция",
      "ag.topic.trend": "динамика 2024–2026",
      "ag.topic.cats": "категории товаров и услуг",
      "ag.topic.max": "сравнение регионов",
      "ag.topic.region": "регион",
      "ag.topic.cheaper": "подешевевшие позиции",
      "ag.topic.contrib": "вклад в инфляцию",
      "ag.topic.basket": "потребительская корзина",
      "ag.topic.positions": "методика ИПЦ",
      "ag.topic.unknown": "тема не распознана",
      "ag.a.annual": "В ноябре 2026 года годовая инфляция в Казахстане составила {v}% (в октябре — {oct}%). Год назад было {prev}%: темп замедлился на {d} п.п. Цены продолжают расти, но медленнее.",
      "ag.a.monthly": "За ноябрь 2026 года цены выросли на {v}% к октябрю (в октябре — {oct}% к сентябрю). В ноябре прошлых лет: 2022 — {y22}%, 2023 — {y23}%, 2024 — {y24}%, 2025 — {y25}%.",
      "ag.a.trend": "Годовая инфляция в ноябре: 2024 — {a}%, 2025 — {b}%, 2026 — {c}%. В 2025 году темп ускорился на {d1} п.п., в 2026 году замедлился на {d2} п.п. По сравнению с ноябрём 2024 года инфляция всё ещё выше на {d3} п.п.",
      "ag.a.cats": "Быстрее всего за год дорожают платные услуги — {s}%, затем непродовольственные товары — {n}% и продовольственные — {f}%. Среди отдельных позиций лидирует «{item}»: +{rate}% за год.",
      "ag.a.max": "Самая высокая годовая инфляция в ноябре 2026 года — {maxName}: {max}%. Самая низкая — {minName}: {min}%. Разрыв — {gap} п.п. Выше среднего по стране ({kz}%) — {above} регионов из {n}.",
      "ag.a.region": "{name}: годовая инфляция в ноябре 2026 года — {v}%, {vs}; в 2025 году — {v25}%, в 2024 году — {v24}%. За год темп {dir} на {d} п.п. Место по уровню инфляции в 2026 году: {rank} из {n} (1 — самая высокая).",
      "ag.vs.above": "выше среднего по Казахстану ({kz}%) на {d} п.п.",
      "ag.vs.below": "ниже среднего по Казахстану ({kz}%) на {d} п.п.",
      "ag.vs.eq": "на уровне среднего по Казахстану ({kz}%)",
      "ag.dir.slower": "замедлился",
      "ag.dir.faster": "ускорился",
      "ag.a.cheaper": "За год подешевели: {list}. Это отдельные позиции — в целом продовольственные товары подорожали на {f}%.",
      "ag.a.contrib": "По учебной расчётной оценке авторов (не официальный показатель БНС): из {total}% годовой инфляции платные услуги дали {s} п.п., непродовольственные товары — {n} п.п., продовольственные — {f} п.п. Отдельно группа «жилищные услуги, вода, электроэнергия, газ и топливо» дала {h} п.п.",
      "ag.a.basket": "Если условная корзина сегодня стоит 100 000 ₸, то при годовой инфляции {v}% через год она может стоить {fut} ₸ — на {diff} ₸ больше. Свою сумму и расчёт по категориям можно сделать в калькуляторе ниже.",
      "ag.a.positions": "ИПЦ рассчитывается по набору из {n} позиций товаров и услуг. Цены регистрируются в торговых точках и местах оказания услуг во всех областных центрах, городах республиканского значения и выборочных районах.",
      "ag.a.unknown": "Я отвечаю только по проверенному набору данных БНС за ноябрь 2026 года. Спросите об инфляции в конкретном регионе, о категориях, динамике с 2024 года, о том, что подешевело, или о вкладе групп. Значения терминов объясняет вкладка «Объяснение терминов»."
    },
    kk: {
      "ag.ph": "Мысалы: Астанада инфляция қандай?",
      "ag.ask": "Сұрау",
      "ag.label": "AI-талдаушыға сұрақ",
      "ag.presets": "Дайын сұрақтар",
      "ag.demo": "Демо-AI: сұрақтың тақырыбын кілт сөздер арқылы анықтайды және тек ҰСБ-ның тексерілген жиынтығындағы сандармен жауап береді. Сыртқы API мен кілттер қолданылмайды.",
      "ag.you": "Сіз",
      "ag.bot": "AI-талдаушы",
      "ag.hello": "Сәлеметсіз бе! ҰСБ-ның 2026 жылғы қарашадағы деректері бойынша инфляция туралы сұраңыз немесе дайын сұрақты таңдаңыз.",
      "ag.empty": "Сұрақ енгізіңіз — мысалы, «Инфляция қай жерде ең жоғары?»",
      "ag.topicLine": "Тақырып: {topic} · Дереккөз: ҚР СЖРА ҰСБ, 01.12.2026",
      "ag.topicLineEst": "Тақырып: {topic} · Оқу мақсатындағы есептік бағалау, ҰСБ-ның ресми көрсеткіші емес",
      "ag.clear": "Диалогты тазарту",
      "ag.more": "Басқа мысалдар",
      "ag.less": "Мысалдарды жасыру",
      "ag.q1": "2026 жылғы қарашада жылдық инфляция қандай?",
      "ag.q2": "Инфляция қай жерде ең жоғары?",
      "ag.q3": "Не ең жылдам қымбаттап жатыр?",
      "ag.q4": "2024 жылдан бері инфляция қалай өзгерді?",
      "ag.q5": "Астанада инфляция қандай?",
      "ag.q6": "Бір жылда не арзандады?",
      "ag.q7": "100 000 теңгелік себет қанша тұрады?",
      "ag.topic.annual": "жылдық инфляция",
      "ag.topic.monthly": "айлық инфляция",
      "ag.topic.trend": "2024–2026 динамикасы",
      "ag.topic.cats": "тауарлар мен қызметтер санаттары",
      "ag.topic.max": "өңірлерді салыстыру",
      "ag.topic.region": "өңір",
      "ag.topic.cheaper": "арзандаған позициялар",
      "ag.topic.contrib": "инфляцияға үлес",
      "ag.topic.basket": "тұтыну себеті",
      "ag.topic.positions": "ТБИ әдістемесі",
      "ag.topic.unknown": "тақырып анықталмады",
      "ag.a.annual": "2026 жылғы қарашада Қазақстандағы жылдық инфляция {v}% болды (қазанда — {oct}%). Бір жыл бұрын {prev}% еді: қарқын {d} п.т. баяулады. Бағалар өсуін жалғастыруда, бірақ баяуырақ.",
      "ag.a.monthly": "2026 жылғы қарашада бағалар қазанмен салыстырғанда {v}%-ға өсті (қазанда — қыркүйекке қарағанда {oct}%). Өткен жылдардың қарашасында: 2022 — {y22}%, 2023 — {y23}%, 2024 — {y24}%, 2025 — {y25}%.",
      "ag.a.trend": "Қарашадағы жылдық инфляция: 2024 — {a}%, 2025 — {b}%, 2026 — {c}%. 2025 жылы қарқын {d1} п.т. жеделдеді, 2026 жылы {d2} п.т. баяулады. 2024 жылғы қарашамен салыстырғанда инфляция әлі де {d3} п.т. жоғары.",
      "ag.a.cats": "Бір жылда ақылы қызметтер ең жылдам қымбаттауда — {s}%, одан кейін азық-түлікке жатпайтын тауарлар — {n}% және азық-түлік тауарлары — {f}%. Жекелеген позициялар ішінде «{item}» көш бастап тұр: жылына +{rate}%.",
      "ag.a.max": "2026 жылғы қарашада ең жоғары жылдық инфляция — {maxName}: {max}%. Ең төмені — {minName}: {min}%. Алшақтық — {gap} п.т. Ел бойынша орташа мәннен ({kz}%) жоғары — {n} өңірдің {above}-і.",
      "ag.a.region": "{name}: 2026 жылғы қарашадағы жылдық инфляция — {v}%, {vs}. 2025 жылы — {v25}%, 2024 жылы — {v24}%. Бір жылда қарқын {d} п.т. {dir}. 2026 жылғы инфляция деңгейі бойынша орны: {n} өңірдің ішінде {rank}-орын (1 — ең жоғары).",
      "ag.vs.above": "Қазақстан бойынша орташа мәннен ({kz}%) {d} п.т. жоғары",
      "ag.vs.below": "Қазақстан бойынша орташа мәннен ({kz}%) {d} п.т. төмен",
      "ag.vs.eq": "Қазақстан бойынша орташа мән деңгейінде ({kz}%)",
      "ag.dir.slower": "баяулады",
      "ag.dir.faster": "жеделдеді",
      "ag.a.cheaper": "Бір жылда арзандағандар: {list}. Бұл жекелеген позициялар — жалпы алғанда азық-түлік тауарлары {f}%-ға қымбаттады.",
      "ag.a.contrib": "Авторлардың оқу мақсатындағы есептік бағалауы бойынша (ҰСБ-ның ресми көрсеткіші емес): {total}% жылдық инфляцияның ақылы қызметтер {s} п.т., азық-түлікке жатпайтын тауарлар {n} п.т., азық-түлік тауарлары {f} п.т. берді. Жеке алғанда «тұрғын үй қызметтері, су, электр энергиясы, газ және отын» тобы {h} п.т. берді.",
      "ag.a.basket": "Егер шартты себет бүгін 100 000 ₸ тұрса, {v}% жылдық инфляция кезінде бір жылдан кейін ол {fut} ₸ тұруы мүмкін — {diff} ₸ артық. Өз сомаңызды және санаттар бойынша есептеуді төмендегі калькуляторда жасауға болады.",
      "ag.a.positions": "ТБИ тауарлар мен қызметтердің {n} позициясынан тұратын жиынтық бойынша есептеледі. Бағалар барлық облыс орталықтарындағы, республикалық маңызы бар қалалардағы және іріктелген аудандардағы сауда нүктелері мен қызмет көрсету орындарында тіркеледі.",
      "ag.a.unknown": "Мен тек ҰСБ-ның 2026 жылғы қарашадағы тексерілген деректері бойынша жауап беремін. Нақты өңірдегі инфляция, санаттар, 2024 жылдан бергі динамика, не арзандағаны немесе топтардың үлесі туралы сұраңыз. Терминдердің мағынасын «Терминдерді түсіндіру» қойындысы түсіндіреді."
    },
    en: {
      "ag.ph": "For example: what is inflation in Astana?",
      "ag.ask": "Ask",
      "ag.label": "Question for the AI analyst",
      "ag.presets": "Ready-made questions",
      "ag.demo": "Demo AI: detects the topic of a question by keywords and answers only with numbers from the verified BNS dataset. No external APIs or keys are used.",
      "ag.you": "You",
      "ag.bot": "AI analyst",
      "ag.hello": "Hello! Ask about inflation using BNS data for November 2026, or pick a ready-made question.",
      "ag.empty": "Type a question — for example, “Where is inflation highest?”",
      "ag.topicLine": "Topic: {topic} · Source: BNS ASPR RK, 01.12.2026",
      "ag.topicLineEst": "Topic: {topic} · Educational estimate, not an official BNS indicator",
      "ag.clear": "Clear dialogue",
      "ag.more": "More examples",
      "ag.less": "Hide examples",
      "ag.q1": "What was annual inflation in November 2026?",
      "ag.q2": "Where is inflation highest?",
      "ag.q3": "What is getting more expensive fastest?",
      "ag.q4": "How has inflation changed since 2024?",
      "ag.q5": "What is inflation in Astana?",
      "ag.q6": "What became cheaper over the year?",
      "ag.q7": "How much will a 100,000 tenge basket cost?",
      "ag.topic.annual": "annual inflation",
      "ag.topic.monthly": "monthly inflation",
      "ag.topic.trend": "2024–2026 trend",
      "ag.topic.cats": "categories of goods and services",
      "ag.topic.max": "regional comparison",
      "ag.topic.region": "region",
      "ag.topic.cheaper": "items that became cheaper",
      "ag.topic.contrib": "contribution to inflation",
      "ag.topic.basket": "consumer basket",
      "ag.topic.positions": "CPI method",
      "ag.topic.unknown": "topic not recognised",
      "ag.a.annual": "In November 2026 annual inflation in Kazakhstan was {v}% (October: {oct}%). A year earlier it was {prev}%: the rate slowed by {d} pp. Prices keep rising, but more slowly.",
      "ag.a.monthly": "In November 2026 prices rose by {v}% compared with October (October: {oct}% vs September). In November of previous years: 2022 — {y22}%, 2023 — {y23}%, 2024 — {y24}%, 2025 — {y25}%.",
      "ag.a.trend": "Annual inflation in November: 2024 — {a}%, 2025 — {b}%, 2026 — {c}%. In 2025 the rate accelerated by {d1} pp, in 2026 it slowed by {d2} pp. Compared with November 2024, inflation is still {d3} pp higher.",
      "ag.a.cats": "Paid services are rising fastest over the year at {s}%, followed by non-food products at {n}% and food at {f}%. Among individual items, “{item}” leads with +{rate}% a year.",
      "ag.a.max": "The highest annual inflation in November 2026 is in {maxName}: {max}%. The lowest is in {minName}: {min}%. The gap is {gap} pp. {above} of {n} regions are above the national average ({kz}%).",
      "ag.a.region": "{name}: annual inflation in November 2026 was {v}%, {vs}. In 2025 it was {v25}%, in 2024 — {v24}%. Over the year the rate {dir} by {d} pp. Rank by inflation level in 2026: {rank} of {n} (1 = highest).",
      "ag.vs.above": "{d} pp above the national average ({kz}%)",
      "ag.vs.below": "{d} pp below the national average ({kz}%)",
      "ag.vs.eq": "equal to the national average ({kz}%)",
      "ag.dir.slower": "slowed",
      "ag.dir.faster": "accelerated",
      "ag.a.cheaper": "Over the year these became cheaper: {list}. These are individual items — overall, food prices rose by {f}%.",
      "ag.a.contrib": "By the authors’ educational estimate (not an official BNS indicator): of the {total}% annual inflation, paid services contributed {s} pp, non-food products {n} pp and food {f} pp. Separately, “housing, water, electricity, gas and fuels” contributed {h} pp.",
      "ag.a.basket": "If a notional basket costs 100,000 ₸ today, with annual inflation of {v}% it may cost {fut} ₸ in a year — {diff} ₸ more. You can enter your own amount and calculate by category in the calculator below.",
      "ag.a.positions": "The CPI is calculated from a basket of {n} items of goods and services. Prices are recorded in shops and service outlets in all regional centres, cities of national significance and selected districts.",
      "ag.a.unknown": "I answer only from the verified BNS dataset for November 2026. Ask about inflation in a specific region, categories, the trend since 2024, what became cheaper, or group contributions. The “Explaining terms” tab explains the terms."
    }
  });

  /* Ключевые слова регионов (RU / KZ / EN, включая областные центры). Порядок важен: Алматинская область раньше г. Алматы. */
  var REGION_KEYS = {
    alr: ["алматинск", "алматы облыс", "almaty region", "almaty oblast", "алматы обл", "конаев", "қонаев", "konaev"],
    sko: ["северо-казах", "северо казах", "ско", "солтүстік", "солтустик", "north kazakh", "петропавл", "petropavl"],
    wko: ["западно-казах", "западно казах", "зко", "батыс қазақ", "батыс казах", "west kazakh", "уральск", "орал", "oral", "uralsk"],
    vko: ["восточно-казах", "восточно казах", "вко", "шығыс", "шыгыс", "east kazakh", "усть-каменог", "өскемен", "оскемен", "oskemen", "ust-kamenog"],
    abai: ["абай", "abai", "abay", "семей", "semey"],
    akm: ["акмолин", "ақмола", "акмола", "akmola", "кокшет", "көкшет", "kokshet"],
    akt: ["актюб", "ақтөбе", "актобе", "aktob", "aktyub"],
    atr: ["атырау", "atyrau"],
    zhm: ["жамбыл", "zhambyl", "jambyl", "тараз", "taraz"],
    zht: ["жетісу", "жетысу", "жетису", "zhetysu", "талдыкорган", "талдықорған", "taldykorgan"],
    krg: ["караганд", "қарағанд", "karagand", "qaragand"],
    kst: ["костанай", "қостанай", "kostanay", "kostanai", "qostanay"],
    kzo: ["кызылорд", "қызылорд", "kyzylord", "qyzylord"],
    mng: ["мангист", "маңғыстау", "мангыстау", "mangyst", "mangist", "актау", "ақтау", "aktau"],
    pvl: ["павлодар", "pavlodar"],
    trk: ["туркестан", "түркістан", "turkistan", "turkestan"],
    ult: ["ұлытау", "улытау", "ulytau", "жезказган", "жезқазған", "zhezkazgan"],
    ast: ["астан", "astana"],
    alm: ["алматы", "алмате", "алмат", "almaty"],
    shm: ["шымкент", "shymkent"]
  };
  var TOPIC_KEYS = [
    ["basket", ["корзин", "basket", "себет", "калькул", "calculat", "есепте", "100 000", "100000"]],
    ["positions", ["позиц", "537", "items in", "позиция", "методик", "how is cpi", "как считают", "қалай есептел"]],
    ["cheaper", ["подешев", "дешеве", "снизились цен", "cheaper", "fell in price", "prices fell", "арзанд"]],
    ["contrib", ["вклад", "contribut", "үлес"]],
    ["cats", ["категор", "услуг", "продовол", "товар", "дорожа", "быстрее всего", "category", "categor", "service", "food", "fastest", "expensive", "санат", "қызмет", "азық", "қымбат"]],
    ["max", ["самая высок", "самый высок", "максим", "выше всего", "больше всего", "самая низк", "ниже всего", "миним", "разрыв", "регион", "highest", "lowest", "gap", "region", "where", "ең жоғары", "ең төмен", "алшақ", "өңір", "облыс", "где "]],
    ["trend", ["2022", "2023", "2024", "2025", "динамик", "сравн", "изменил", "тренд", "trend", "since", "compare", "changed", "dynamic", "салыстыр", "өзгер", "динамика"]],
    ["monthly", ["месяч", "за месяц", "в месяц", "monthly", "month", "айлық", "ай ішінде", "бір айда"]],
    ["annual", ["инфляц", "inflation", "годов", "annual", "жылдық", "ипц", "cpi", "тби", "цены", "prices", "баға"]]
  ];

  function norm(s) { return " " + String(s).toLowerCase().replace(/ё/g, "е").replace(/[«»"“”?!.,;:()]/g, " ").replace(/\s+/g, " ") + " "; }
  function hasKey(text, key) {
    if (key.length <= 3) {
      return new RegExp("(^|[^0-9a-zа-яәғқңөұүһі])" + key.replace(/[-]/g, "\\-") + "($|[^0-9a-zа-яәғқңөұүһі])").test(text);
    }
    return text.indexOf(key) >= 0;
  }
  function findRegion(text) {
    var ids = Object.keys(REGION_KEYS);
    for (var i = 0; i < ids.length; i++) {
      var keys = REGION_KEYS[ids[i]];
      for (var j = 0; j < keys.length; j++) if (hasKey(text, keys[j])) return D.regionalData.filter(function (r) { return r.id === ids[i]; })[0];
    }
    return null;
  }
  function detect(q) {
    var text = norm(q);
    var region = findRegion(text);
    if (hasKey(text, "корзин") || hasKey(text, "basket") || hasKey(text, "себет")) return { topic: "basket" };
    if (region && !/самая|самый|highest|lowest|ең жоғары|ең төмен|максим|миним/.test(text)) return { topic: "region", region: region };
    for (var i = 0; i < TOPIC_KEYS.length; i++) {
      var keys = TOPIC_KEYS[i][1];
      for (var j = 0; j < keys.length; j++) if (hasKey(text, keys[j])) return { topic: TOPIC_KEYS[i][0] };
    }
    return { topic: "unknown" };
  }

  function regName(r) { return r.name[I.lang] || r.name.ru; }
  function r1(x) { return Math.round(x * 10) / 10; }
  function money(v) {
    return new Intl.NumberFormat(I.lang === "en" ? "en-US" : "ru-RU", { maximumFractionDigits: 2 }).format(v);
  }

  function answer(det) {
    var k = D.kpi, a = D.annualNov, m = D.monthlyNov, dv = D.derived;
    var regions = D.regionalData.filter(function (r) { return r.type !== "country"; });
    switch (det.topic) {
      case "annual":
        return t("ag.a.annual", { v: num(k.annual), oct: num(k.annualOct), prev: num(a[1].value), d: num(dv.slowdown) });
      case "monthly":
        return t("ag.a.monthly", { v: num(k.monthly), oct: num(k.monthlyOct), y22: num(m[0].total), y23: num(m[1].total), y24: num(m[2].total), y25: num(m[3].total) });
      case "trend":
        return t("ag.a.trend", { a: num(a[0].value), b: num(a[1].value), c: num(a[2].value), d1: num(r1(a[1].value - a[0].value)), d2: num(r1(a[1].value - a[2].value)), d3: num(r1(a[2].value - a[0].value)) });
      case "cats": {
        var top = D.contributions.items.slice().sort(function (x, y) { return y.rate - x.rate; })[0];
        return t("ag.a.cats", { s: num(k.services), n: num(k.nonfood), f: num(k.food), item: top.name[I.lang] || top.name.ru, rate: num(top.rate) });
      }
      case "max": {
        var mx = dv.maxRegion, mn = dv.minRegion;
        return t("ag.a.max", { maxName: regName(mx), max: num(mx.y2026), minName: regName(mn), min: num(mn.y2026), gap: num(dv.gap), kz: num(k.annual), above: dv.regionsAboveKz, n: dv.regionCount });
      }
      case "region": {
        var r = det.region;
        if (r.type === "country") return answer({ topic: "annual" });
        var diffKz = r1(r.y2026 - k.annual);
        var vs = diffKz > 0 ? t("ag.vs.above", { kz: num(k.annual), d: num(diffKz) }) : diffKz < 0 ? t("ag.vs.below", { kz: num(k.annual), d: num(-diffKz) }) : t("ag.vs.eq", { kz: num(k.annual) });
        var d = r1(r.y2026 - r.y2025);
        var rank = 1 + regions.filter(function (x) { return x.y2026 > r.y2026; }).length;
        return t("ag.a.region", { name: regName(r), v: num(r.y2026), vs: vs, v25: num(r.y2025), v24: num(r.y2024),
          dir: d <= 0 ? t("ag.dir.slower") : t("ag.dir.faster"), d: num(Math.abs(d)), rank: rank, n: regions.length });
      }
      case "cheaper": {
        var list = D.contributions.items.filter(function (x) { return x.rate < 0; })
          .map(function (x) { return (x.name[I.lang] || x.name.ru).toLowerCase() + " (" + num(x.rate) + "%)"; }).join(", ");
        return t("ag.a.cheaper", { list: list, f: num(k.food) });
      }
      case "contrib": {
        var g = {}; D.contributions.groups.forEach(function (x) { g[x.id] = x.contrib; });
        var h = D.contributions.items.filter(function (x) { return x.id === "housing"; })[0];
        return t("ag.a.contrib", { total: num(k.annual), s: num(g.services, 3), n: num(g.nonfood, 3), f: num(g.food, 3), h: num(h.contrib, 3) });
      }
      case "basket": {
        var fut = Math.round(100000 * (1 + k.annual / 100) * 100) / 100;
        return t("ag.a.basket", { v: num(k.annual), fut: money(fut), diff: money(Math.round((fut - 100000) * 100) / 100) });
      }
      case "positions":
        return t("ag.a.positions", { n: k.positions });
      default:
        return t("ag.a.unknown");
    }
  }

  /* Сначала четыре основных вопроса, остальные — под кнопкой «Другие примеры» */
  var PRESETS = ["ag.q1", "ag.q2", "ag.q3", "ag.q6"];
  var PRESETS_EXTRA = ["ag.q4", "ag.q5", "ag.q7"];

  function bubble(log, who, text, meta) {
    var div = document.createElement("div");
    div.className = "msg msg--" + who;
    var name = document.createElement("span");
    name.className = "msg__who";
    name.textContent = who === "user" ? t("ag.you") : t("ag.bot");
    var p = document.createElement("p");
    p.textContent = text;
    div.appendChild(name); div.appendChild(p);
    if (meta) { var s = document.createElement("span"); s.className = "msg__meta"; s.textContent = meta; div.appendChild(s); }
    log.appendChild(div);
    log.scrollTop = log.scrollHeight;
    return div;
  }

  function ask(q) {
    var log = document.getElementById("agLog"), err = document.getElementById("agErr");
    q = String(q || "").trim();
    if (!q) { err.textContent = t("ag.empty"); err.hidden = false; return; }
    err.hidden = true;
    bubble(log, "user", q);
    var det = detect(q);
    var topic = det.topic === "region" ? t("ag.topic.region") + " — " + regName(det.region) : t("ag.topic." + det.topic);
    /* вклад групп — учебная расчётная оценка, а не официальный показатель БНС */
    bubble(log, "bot", answer(det), t(det.topic === "contrib" ? "ag.topicLineEst" : "ag.topicLine", { topic: topic }));
  }

  function chips(list) {
    return list.map(function (k) { return '<button type="button" class="chip" data-q="' + k + '">' + I.t(k).replace(/[<>&]/g, "") + "</button>"; }).join("");
  }
  function renderPresets() {
    document.getElementById("agPresets").innerHTML = chips(PRESETS);
    var extra = document.getElementById("agPresetsExtra");
    if (extra) extra.innerHTML = chips(PRESETS_EXTRA);
    var more = document.getElementById("agMore");
    if (more) more.textContent = t(extra && !extra.hidden ? "ag.less" : "ag.more");
  }

  function init() {
    var form = document.getElementById("agForm");
    if (!form) return;
    renderPresets();
    var log = document.getElementById("agLog");
    bubble(log, "bot", t("ag.hello"));
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var inp = document.getElementById("agInput");
      ask(inp.value); inp.value = ""; inp.focus();
    });
    ["agPresets", "agPresetsExtra"].forEach(function (id) {
      var host = document.getElementById(id);
      if (host) host.addEventListener("click", function (e) {
        var b = e.target.closest("[data-q]"); if (b) ask(t(b.getAttribute("data-q")));
      });
    });
    var more = document.getElementById("agMore"), extra = document.getElementById("agPresetsExtra");
    if (more && extra) more.addEventListener("click", function () {
      extra.hidden = !extra.hidden;
      more.setAttribute("aria-expanded", String(!extra.hidden));
      more.textContent = t(extra.hidden ? "ag.more" : "ag.less");
    });
    document.getElementById("agClear").addEventListener("click", function () {
      log.innerHTML = ""; bubble(log, "bot", t("ag.hello"));
    });
    document.addEventListener("langchange", renderPresets);
  }

  window.QI_AGENT = { init: init, detect: detect, answer: answer, ask: ask };
})();
