/* QazaqInflation — чат-помощник: простыми словами объясняет термины и отвечает на частые вопросы.
   Отличие от AI-агента: агент (agent.js) анализирует данные и считает, чат-помощник объясняет.
   На странице «AI-анализ» чат стоит во вкладке, на остальных открывается круглой кнопкой справа внизу.
   Числа берутся только из data.js. */
(function () {
  "use strict";
  var I = window.QI_I18N, D = window.QI_DATA;
  var t = I.t, num = I.num;

  var TERMS = [
    { id: "inflation", keys: ["инфляц", "inflation", "инфляция"] },
    { id: "cpi", keys: ["ипц", "индекс потреб", "cpi", "consumer price", "тби", "тұтыну бағалары"] },
    { id: "pp", keys: ["п.п", "процентн", "пункт", "percentage point", " pp ", "п.т", "пайыздық тармақ", "тармақ"] },
    { id: "annualMonthly", keys: ["годов", "месяч", "annual", "monthly", "year-on-year", "жылдық", "айлық"] },
    { id: "disinflation", keys: ["дезинфляц", "замедлен", "disinflation", "slowdown", "баяула"] },
    { id: "deflation", keys: ["дефляц", "deflation", "подешев", "снижение цен", "cheaper", "арзанда", "бағалардың төмендеу"] },
    { id: "basket", keys: ["корзин", "basket", "себет"] },
    { id: "contribution", keys: ["вклад", "contribution", "үлес"] },
    { id: "baseRate", keys: ["базов", "ставк", "base rate", "policy rate", "interest rate", "базалық", "мөлшерлеме"] },
    { id: "bns", keys: ["бнс", "бюро", "статистик", "bns", "bureau", "statistic", "ұсб", "статистика бюро"] },
    { id: "gap", keys: ["разрыв", "регион", "gap", "region", "алшақ", "өңір"] }
  ];
  /* Частые вопросы: проверяются раньше терминов, потому что слово «инфляция» есть почти в каждом */
  var FAQ = [
    { id: "hello", re: /^ (привет|здравствуй|здравствуйте|салем|сәлем|сәлеметсіз|hello|hi|hey) / },
    { id: "thanks", re: /спасибо|рахмет|thank/ },
    { id: "forecast", re: /прогноз|forecast|болжам|2027|2028/ },
    { id: "nybasket", re: /новогод|новый год|нового года|new year|жаңа жыл/ },
    { id: "power", re: /покупательн|обесцен|purchasing|сатып алу қабілет|құнсыз/ },
    { id: "why", re: /почему|причин|из-за чего|отчего|why|cause|неге|себеп/ },
    { id: "maxYear", re: /каком году|какой год|which year|what year|when was|қай жыл/ },
    { id: "products", re: /(продукт|товар|product|food|өнім|тауар).*(подорож|дорож|вырос|сильнее|больше|rose|rise|expensive|most|қымбат|өсті)|(подорож|дорожа|қымбат).*(продукт|товар|өнім|тауар)/ },
    { id: "you", re: /кто ты|что ты уме|who are you|what can you|сен кімсің|не істей аласың/ }
  ];

  I.extend({
    ru: {
      "ch.open": "Открыть чат-помощник", "ch.close": "Закрыть чат", "ch.title": "Чат-помощник",
      "faq.q.why": "Почему растут цены?", "faq.q.maxYear": "В каком году инфляция была самой высокой?", "faq.q.products": "Какие продукты подорожали сильнее всего?", "faq.q.power": "Как изменилась покупательная способность тенге?", "faq.q.nybasket": "Сколько стоила новогодняя корзина?",
      "faq.hello": "Здравствуйте! Спросите, что такое инфляция, почему растут цены или что подорожало сильнее всего.",
      "faq.thanks": "Пожалуйста! Если появится ещё вопрос — пишите.",
      "faq.you": "Я чат-помощник сайта: объясняю термины и отвечаю на частые вопросы по данным БНС. Для сравнений и расчётов есть AI-агент на странице «AI-анализ».",
      "faq.why": "Главные причины сейчас: выросли тарифы на коммунальные услуги (+{u}% за год), люди и бизнес покупают больше, чем экономика успевает произвести, дорожает топливо и растут цены за границей. Так это объясняет Национальный Банк (04.12.2026).",
      "faq.maxYear": "Самая высокая годовая инфляция среди представленных лет была в ноябре {y} года — {v}%. Для сравнения: в 2024 году — {a}%, в 2026 году — {c}%.",
      "faq.products": "За год, к ноябрю 2026, сильнее всего выросли средние цены: {list}. А вот {low} за это время стали дешевле.",
      "faq.power": "Покупательная способность — это сколько товаров можно купить на ту же сумму. Она снизилась: сегодня 10 000 ₸ — это примерно {v} ₸ в ценах ноября 2023 года.",
      "faq.nybasket": "Наш условный набор из {n} продуктов стоил по ценам ноября: {list}. Состав можно изменить на странице «Регионы и цены».",
      "faq.forecast": "Национальный Банк ожидает 9–9,5% в 2026 году и 7–9% в 2027 году. Это прогноз, а не факт: он может измениться.",
      "ch.ph": "Например: что такое ИПЦ?",
      "ch.send": "Отправить",
      "ch.label": "Вопрос чат-помощнику",
      "ch.terms": "Термины",
      "ch.you": "Вы",
      "ch.bot": "Помощник",
      "ch.hello": "Привет! Выберите термин или напишите вопрос — объясню простыми словами.",
      "ch.empty": "Напишите вопрос или выберите термин.",
      "ch.unknown": "Я не нашёл ответа на этот вопрос. Я объясняю термины ({list}) и отвечаю, почему растут цены, что подорожало и как изменилась покупательная способность. Для расчётов откройте «Анализ данных» на странице «AI-анализ».",
      "ch.clear": "Очистить чат",
      "ch.more": "Все термины",
      "ch.less": "Свернуть термины",
      "term.inflation": "Инфляция",
      "term.cpi": "ИПЦ",
      "term.pp": "Процентный пункт",
      "term.annualMonthly": "Годовая и месячная",
      "term.disinflation": "Замедление инфляции",
      "term.deflation": "Дефляция",
      "term.basket": "Потребительская корзина",
      "term.contribution": "Вклад в инфляцию",
      "term.baseRate": "Базовая ставка",
      "term.bns": "БНС",
      "term.gap": "Региональный разрыв",
      "def.inflation": "Инфляция — это рост среднего уровня цен на товары и услуги, которые покупает население. Когда инфляция 9,2%, тот же набор покупок в среднем стоит на 9,2% дороже, чем год назад.",
      "def.cpi": "ИПЦ (индекс потребительских цен) — показатель, по которому измеряют инфляцию. БНС следит за ценами {n} позиций товаров и услуг и учитывает, какую долю расходов семьи занимает каждая группа.",
      "def.pp": "Процентный пункт (п.п.) — разница между двумя процентами. Если инфляция снизилась с 12,4% до 9,2%, она снизилась на 3,2 п.п., а не на 3,2%.",
      "def.annualMonthly": "Годовая инфляция сравнивает цены с тем же месяцем прошлого года (ноябрь 2026 к ноябрю 2025). Месячная — с предыдущим месяцем (ноябрь к октябрю). Поэтому месячные значения намного меньше годовых.",
      "def.disinflation": "Замедление инфляции (дезинфляция) — цены продолжают расти, но медленнее. Снижение годовой инфляции с 12,4% до 9,2% — это именно замедление, а не снижение цен.",
      "def.deflation": "Дефляция — снижение общего уровня цен. Отдельные товары могут дешеветь (например, овощи или сахар за год), но если общий индекс растёт, дефляции нет.",
      "def.basket": "Потребительская корзина — условный набор товаров и услуг для расчёта. В калькуляторе на этой странице можно ввести её стоимость и увидеть, сколько она может стоить через год при выбранной инфляции.",
      "def.contribution": "Вклад — сколько процентных пунктов общей инфляции дала конкретная группа. Он зависит и от роста цен в группе, и от её доли в расходах населения.",
      "def.baseRate": "Базовая ставка — главный инструмент Национального Банка. Повышая ставку, Нацбанк делает кредиты дороже и сдерживает рост цен; снижая — поддерживает экономику. Конкретное значение смотрите на nationalbank.kz.",
      "def.bns": "БНС — Бюро национальной статистики Агентства по стратегическому планированию и реформам РК. Оно ежемесячно публикует данные об инфляции; именно эти данные использует наш сайт.",
      "def.gap": "Региональный разрыв — разница между самым высоким и самым низким уровнем инфляции среди регионов. В ноябре 2026 года это {max}% − {min}% = {gap} п.п."
    },
    kk: {
      "ch.open": "Чат-көмекшіні ашу", "ch.close": "Чатты жабу", "ch.title": "Чат-көмекші",
      "faq.q.why": "Баға неге өседі?", "faq.q.maxYear": "Инфляция қай жылы ең жоғары болды?", "faq.q.products": "Қай өнімдер ең көп қымбаттады?", "faq.q.power": "Теңгенің сатып алу қабілеті қалай өзгерді?", "faq.q.nybasket": "Жаңа жылдық себет қанша тұрды?",
      "faq.hello": "Сәлеметсіз бе! Инфляция дегеніміз не, баға неге өседі немесе не ең көп қымбаттады деп сұраңыз.",
      "faq.thanks": "Оқасы жоқ! Тағы сұрақ туындаса, жазыңыз.",
      "faq.you": "Мен — сайттың чат-көмекшісімін: терминдерді түсіндіріп, ҰСБ деректері бойынша жиі қойылатын сұрақтарға жауап беремін. Салыстыру мен есептеу үшін «AI-талдау» бетінде AI-агент бар.",
      "faq.why": "Қазіргі негізгі себептер: коммуналдық тарифтер өсті (бір жылда +{u}%), халық пен бизнес экономика өндіріп үлгергеннен көп сатып алады, отын қымбаттауда және шетелде баға өсуде. Ұлттық Банк осылай түсіндіреді (04.12.2026).",
      "faq.maxYear": "Ұсынылған жылдардың ішінде ең жоғары жылдық инфляция {y} жылғы қарашада болды — {v}%. Салыстыру үшін: 2024 жылы — {a}%, 2026 жылы — {c}%.",
      "faq.products": "2026 жылғы қарашаға дейінгі бір жылда орташа бағасы ең көп өскендер: {list}. Ал мыналар арзандады: {low}.",
      "faq.power": "Сатып алу қабілеті — бір сомаға қанша тауар алуға болатыны. Ол төмендеді: бүгінгі 10 000 ₸ — 2023 жылғы қараша бағасымен шамамен {v} ₸.",
      "faq.nybasket": "{n} өнімнен тұратын шартты жиынтығымыздың қарашадағы бағасы: {list}. Құрамын «Өңірлер мен бағалар» бетінде өзгертуге болады.",
      "faq.forecast": "Ұлттық Банк 2026 жылы 9–9,5%, 2027 жылы 7–9% инфляция күтеді. Бұл — болжам, факт емес: ол өзгеруі мүмкін.",
      "ch.ph": "Мысалы: ТБИ дегеніміз не?",
      "ch.send": "Жіберу",
      "ch.label": "Чат-көмекшіге сұрақ",
      "ch.terms": "Терминдер",
      "ch.you": "Сіз",
      "ch.bot": "Көмекші",
      "ch.hello": "Сәлем! Терминді таңдаңыз немесе сұрақ жазыңыз — қарапайым тілмен түсіндіремін.",
      "ch.empty": "Сұрақ жазыңыз немесе терминді таңдаңыз.",
      "ch.unknown": "Бұл сұраққа жауап таппадым. Мен терминдерді түсіндіремін ({list}) және баға неге өсетінін, не қымбаттағанын, сатып алу қабілеті қалай өзгергенін айтамын. Есептеулер үшін «AI-талдау» бетіндегі «Деректерді талдау» қойындысын ашыңыз.",
      "ch.clear": "Чатты тазарту",
      "ch.more": "Барлық терминдер",
      "ch.less": "Терминдерді жию",
      "term.inflation": "Инфляция",
      "term.cpi": "ТБИ",
      "term.pp": "Пайыздық тармақ",
      "term.annualMonthly": "Жылдық және айлық",
      "term.disinflation": "Инфляцияның баяулауы",
      "term.deflation": "Дефляция",
      "term.basket": "Тұтыну себеті",
      "term.contribution": "Инфляцияға үлес",
      "term.baseRate": "Базалық мөлшерлеме",
      "term.bns": "ҰСБ",
      "term.gap": "Өңірлік алшақтық",
      "def.inflation": "Инфляция — халық сатып алатын тауарлар мен қызметтер бағасының орташа деңгейінің өсуі. Инфляция 9,2% болса, сол сатып алулар жиынтығы орта есеппен бір жыл бұрынғыдан 9,2% қымбат.",
      "def.cpi": "ТБИ (тұтыну бағаларының индексі) — инфляцияны өлшейтін көрсеткіш. ҰСБ тауарлар мен қызметтердің {n} позициясының бағасын бақылайды және әр топтың отбасы шығыстарындағы үлесін ескереді.",
      "def.pp": "Пайыздық тармақ (п.т.) — екі пайыздың айырмасы. Инфляция 12,4%-дан 9,2%-ға төмендесе, ол 3,2%-ға емес, 3,2 п.т.-ға төмендеді.",
      "def.annualMonthly": "Жылдық инфляция бағаларды өткен жылдың сол айымен салыстырады (2026 жылғы қараша мен 2025 жылғы қараша). Айлық — алдыңғы аймен (қараша мен қазан). Сондықтан айлық мәндер жылдық мәндерден әлдеқайда аз.",
      "def.disinflation": "Инфляцияның баяулауы (дезинфляция) — бағалар өсуін жалғастырады, бірақ баяуырақ. Жылдық инфляцияның 12,4%-дан 9,2%-ға төмендеуі — бағалардың төмендеуі емес, дәл осы баяулау.",
      "def.deflation": "Дефляция — бағалардың жалпы деңгейінің төмендеуі. Жекелеген тауарлар арзандауы мүмкін (мысалы, бір жылда көкөністер немесе қант), бірақ жалпы индекс өссе, дефляция жоқ.",
      "def.basket": "Тұтыну себеті — есептеуге арналған тауарлар мен қызметтердің шартты жиынтығы. Осы беттегі калькуляторда оның құнын енгізіп, таңдалған инфляция кезінде бір жылдан кейін қанша тұруы мүмкін екенін көруге болады.",
      "def.contribution": "Үлес — нақты топтың жалпы инфляцияға қанша пайыздық тармақ бергені. Ол топтағы бағалардың өсуіне де, оның халық шығыстарындағы үлесіне де байланысты.",
      "def.baseRate": "Базалық мөлшерлеме — Ұлттық Банктің негізгі құралы. Мөлшерлемені көтергенде Ұлттық Банк несиелерді қымбаттатып, бағалардың өсуін тежейді; төмендеткенде экономиканы қолдайды. Нақты мәнін nationalbank.kz сайтынан қараңыз.",
      "def.bns": "ҰСБ — ҚР Стратегиялық жоспарлау және реформалар агенттігінің Ұлттық статистика бюросы. Ол инфляция туралы деректерді ай сайын жариялайды; біздің сайт дәл осы деректерді қолданады.",
      "def.gap": "Өңірлік алшақтық — өңірлер арасындағы ең жоғары және ең төмен инфляция деңгейінің айырмасы. 2026 жылғы қарашада бұл {max}% − {min}% = {gap} п.т."
    },
    en: {
      "ch.open": "Open the chat assistant", "ch.close": "Close chat", "ch.title": "Chat assistant",
      "faq.q.why": "Why do prices rise?", "faq.q.maxYear": "In which year was inflation highest?", "faq.q.products": "Which food products rose in price the most?", "faq.q.power": "How has the purchasing power of the tenge changed?", "faq.q.nybasket": "How much did the New Year basket cost?",
      "faq.hello": "Hello! Ask what inflation is, why prices rise or what became most expensive.",
      "faq.thanks": "You’re welcome! Write again if you have another question.",
      "faq.you": "I am the site’s chat assistant: I explain terms and answer common questions using BNS data. For comparisons and calculations, use the AI agent on the “AI analysis” page.",
      "faq.why": "The main causes now: utility tariffs rose (+{u}% over the year), people and businesses buy more than the economy can produce, fuel is getting more expensive and prices abroad are rising. This is how the National Bank explains it (04.12.2026).",
      "faq.maxYear": "Among the years shown, annual inflation was highest in November {y}: {v}%. For comparison: {a}% in 2024 and {c}% in 2026.",
      "faq.products": "Over the year to November 2026, average prices rose most for: {list}. These became cheaper: {low}.",
      "faq.power": "Purchasing power is how much you can buy for the same sum. It has fallen: 10,000 ₸ today is about {v} ₸ in November 2023 prices.",
      "faq.nybasket": "Our notional set of {n} products cost, at November prices: {list}. You can change it on the “Regions & prices” page.",
      "faq.forecast": "The National Bank expects 9–9.5% in 2026 and 7–9% in 2027. This is a forecast, not a fact, and it may change.",
      "ch.ph": "For example: what is CPI?",
      "ch.send": "Send",
      "ch.label": "Question for the chat assistant",
      "ch.terms": "Terms",
      "ch.you": "You",
      "ch.bot": "Assistant",
      "ch.hello": "Hi! Pick a term or type a question — I’ll explain it in plain words.",
      "ch.empty": "Type a question or choose a term.",
      "ch.unknown": "I could not find an answer to this question. I explain terms ({list}) and answer why prices rise, what became more expensive and how purchasing power changed. For calculations, open “Data analysis” on the “AI analysis” page.",
      "ch.clear": "Clear chat",
      "ch.more": "All terms",
      "ch.less": "Collapse terms",
      "term.inflation": "Inflation",
      "term.cpi": "CPI",
      "term.pp": "Percentage point",
      "term.annualMonthly": "Annual vs monthly",
      "term.disinflation": "Disinflation",
      "term.deflation": "Deflation",
      "term.basket": "Consumer basket",
      "term.contribution": "Contribution to inflation",
      "term.baseRate": "Base rate",
      "term.bns": "BNS",
      "term.gap": "Regional gap",
      "def.inflation": "Inflation is a rise in the average level of prices for goods and services that households buy. With inflation at 9.2%, the same set of purchases costs on average 9.2% more than a year ago.",
      "def.cpi": "The CPI (consumer price index) is the measure used for inflation. BNS tracks prices of {n} items of goods and services and takes into account the share of each group in household spending.",
      "def.pp": "A percentage point (pp) is the difference between two percentages. If inflation fell from 12.4% to 9.2%, it fell by 3.2 pp, not by 3.2%.",
      "def.annualMonthly": "Annual inflation compares prices with the same month of the previous year (November 2026 vs November 2025). Monthly inflation compares with the previous month (November vs October). That is why monthly values are much smaller.",
      "def.disinflation": "Disinflation means prices keep rising, but more slowly. The fall in annual inflation from 12.4% to 9.2% is exactly that — a slowdown, not a fall in prices.",
      "def.deflation": "Deflation is a fall in the general price level. Individual goods may get cheaper (for example, vegetables or sugar over the year), but if the overall index rises, there is no deflation.",
      "def.basket": "A consumer basket is a notional set of goods and services used for calculations. In the calculator on this page you can enter its cost and see what it may cost in a year at the chosen inflation rate.",
      "def.contribution": "A contribution shows how many percentage points of total inflation a specific group added. It depends both on price growth in the group and on its share in household spending.",
      "def.baseRate": "The base rate is the National Bank’s main tool. Raising it makes loans more expensive and restrains price growth; lowering it supports the economy. See nationalbank.kz for the current value.",
      "def.bns": "BNS is the Bureau of National Statistics of the Agency for Strategic Planning and Reforms of Kazakhstan. It publishes inflation data every month; our site uses exactly these data.",
      "def.gap": "The regional gap is the difference between the highest and lowest inflation among regions. In November 2026 it was {max}% − {min}% = {gap} pp."
    }
  });

  function norm(s) { return " " + String(s).toLowerCase().replace(/ё/g, "е").replace(/[«»"“”?!,;:()]/g, " ").replace(/\s+/g, " ") + " "; }
  function definition(id) {
    var dv = D.derived;
    return t("def." + id, { n: D.kpi.positions, max: num(dv.maxRegion.y2026), min: num(dv.minRegion.y2026), gap: num(dv.gap) });
  }
  function findTerm(q) {
    var text = norm(q);
    /* сначала проверяем более узкие термины, затем общие («инфляция» встречается почти везде) */
    var order = ["disinflation", "deflation", "pp", "annualMonthly", "contribution", "baseRate", "basket", "bns", "gap", "cpi", "inflation"];
    for (var i = 0; i < order.length; i++) {
      var term = TERMS.filter(function (x) { return x.id === order[i]; })[0];
      for (var j = 0; j < term.keys.length; j++) if (text.indexOf(term.keys[j]) >= 0) return term.id;
    }
    return null;
  }
  function faqText(id) {
    var a = D.annualNov, FP = D.foodPrices, nm = function (it) { return (it.name[I.lang] || it.name.ru).toLowerCase(); };
    var whole = function (v) { return num(Math.round(v), 0); };
    switch (id) {
      case "why": return t("faq.why", { u: num(D.nbk.utilities) });
      case "maxYear": { var m = a.reduce(function (x, y) { return y.value > x.value ? y : x; }); return t("faq.maxYear", { y: m.year, v: num(m.value), a: num(a[0].value), c: num(a[2].value) }); }
      case "products": {
        var r = D.rankPrices(2025, 2026);
        return t("faq.products", { list: r.slice(0, 3).map(function (x) { return nm(x.item) + " (" + I.signed(Math.round(x.pct * 10) / 10) + "%)"; }).join(", "), low: r.slice(-3).reverse().map(function (x) { return nm(x.item); }).join(", ") });
      }
      case "power": return t("faq.power", { v: whole(10000 / D.accumulated(2023)) });
      case "nybasket": return t("faq.nybasket", { n: D.basketCost(2025, 2026).used, list: FP.years.map(function (y) { return y + " — " + whole(D.basketCost(y, y).a) + " ₸"; }).join("; ") });
      default: return t("faq." + id);
    }
  }
  function define(q) { var id = findTerm(q); return id ? { title: t("term." + id), text: definition(id) } : null; }
  /* Вопрос с годом, регионом, товаром или группой разбирает агент (agent.js); чат показывает его короткий ответ.
     Термины и частые вопросы без таких уточнений объясняются готовым текстом. */
  var talk = { last: null }, SAME = { why: 1, power: 1, nybasket: 1, maxYear: 1, forecast: 1 };
  function reply(q) {
    var text = norm(q), plain = String(q).trim().toLowerCase(), A = window.QI_AGENT;
    var exact = TERMS.filter(function (x) { return t("term." + x.id).toLowerCase() === plain; })[0];
    if (exact) return { title: t("term." + exact.id), text: definition(exact.id) };
    var det = A.detect(q, talk), f = det.frame, slots = f.years.length || f.regions.length || f.items.length || f.rate || f.groups.length;
    var social = FAQ.filter(function (x) { return /^(hello|thanks|you)$/.test(x.id) && x.re.test(text); })[0];
    if (social && (det.topic === "unknown" || social.id === "you")) return { title: null, text: faqText(social.id) };
    if (det.topic === "define" || (det.topic !== "unknown" && !slots && !f.months.length && !f.place && f.amount === null && f.words <= 2)) { var d = define(q); if (d) return d; }
    if (SAME[det.topic] && !f.years.length) return { title: null, text: faqText(det.topic) };
    if (det.topic === "rank" && det.plain) return { title: null, text: faqText("products") };
    if (det.topic !== "unknown" && det.topic !== "define") {
      if (!/^(no|ask)/.test(det.topic)) talk.last = f;
      return { title: null, text: A.analyse(det).text };
    }
    return define(q) || { title: null, text: t("ch.unknown", { list: TERMS.map(function (x) { return t("term." + x.id); }).join(", ") }) };
  }

  function bubble(log, who, text, title) {
    var div = document.createElement("div");
    div.className = "msg msg--" + who;
    var name = document.createElement("span");
    name.className = "msg__who";
    name.textContent = who === "user" ? t("ch.you") : t("ch.bot");
    div.appendChild(name);
    if (title) { var h = document.createElement("strong"); h.className = "msg__title"; h.textContent = title; div.appendChild(h); }
    var p = document.createElement("p"); p.textContent = text; div.appendChild(p);
    log.appendChild(div);
    log.scrollTop = log.scrollHeight;
  }
  function send(q) {
    var log = document.getElementById("chLog"), err = document.getElementById("chErr");
    q = String(q || "").trim();
    if (!q) { err.textContent = t("ch.empty"); err.hidden = false; return; }
    err.hidden = true;
    bubble(log, "user", q);
    var r = reply(q);
    bubble(log, "bot", r.text, r.title);
  }
  /* Сначала пять основных терминов, остальные шесть — под кнопкой «Все термины» */
  var MAIN = ["inflation", "cpi", "pp", "annualMonthly", "basket"];
  var QUESTIONS = ["why", "products", "maxYear", "power", "nybasket"];
  function qchip(id) { return '<button type="button" class="chip" data-faq="' + id + '">' + t("faq.q." + id) + "</button>"; }
  function chip(x) { return '<button type="button" class="chip" data-term="' + x.id + '">' + t("term." + x.id) + "</button>"; }
  function renderChips() {
    var pop = document.getElementById("chatPop");
    document.getElementById("chTerms").innerHTML = (pop ? QUESTIONS.slice(0, 3) : QUESTIONS).map(qchip).join("") + TERMS.filter(function (x) { return (pop ? ["inflation"] : MAIN).indexOf(x.id) >= 0; }).map(chip).join("");
    var extra = document.getElementById("chTermsExtra");
    if (extra) extra.innerHTML = TERMS.filter(function (x) { return MAIN.indexOf(x.id) < 0; }).map(chip).join("");
    var more = document.getElementById("chMore");
    if (more) more.textContent = t(extra && !extra.hidden ? "ch.less" : "ch.more");
  }
  /* Плавающая кнопка и окно чата на страницах без вкладки «Объяснение терминов» */
  function mountFab() {
    var X = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    var BUBBLE = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16v11H10l-5 4v-4H4z"/><path d="M8 9.2h8M8 12.2h5"/></svg>';
    var box = document.createElement("div");
    box.innerHTML = '<section class="chat-pop" id="chatPop" role="dialog" aria-labelledby="chatPopTitle" hidden>' +
      '<div class="chat-pop__head"><h2 id="chatPopTitle" data-i18n="ch.title"></h2><button type="button" class="chat-pop__close" id="chatClose" data-i18n-attr="aria-label:ch.close; title:ch.close">' + X + "</button></div>" +
      '<div class="log" id="chLog" role="log" aria-live="polite" data-i18n-attr="aria-label:ch.title"></div><div class="chips" id="chTerms"></div>' +
      '<form class="ask" id="chForm" novalidate><input id="chInput" type="text" autocomplete="off" maxlength="200" data-i18n-attr="placeholder:ch.ph; aria-label:ch.label"><button type="submit" class="btn btn--primary" data-i18n="ch.send"></button></form>' +
      '<p class="form-err" id="chErr" role="alert" hidden></p><div><button type="button" class="btn-link" id="chClear" data-i18n="ch.clear"></button></div></section>' +
      '<button type="button" class="chat-fab" id="chatFab" aria-expanded="false" aria-controls="chatPop" data-i18n-attr="aria-label:ch.open; title:ch.open">' + BUBBLE + "</button>";
    while (box.firstChild) document.body.appendChild(box.firstChild);
    document.body.classList.add("has-fab");
    var pop = document.getElementById("chatPop"), fab = document.getElementById("chatFab");
    I.apply(pop); I.apply();
    function toggle(open) {
      pop.hidden = !open; fab.setAttribute("aria-expanded", String(open));
      (open ? document.getElementById("chInput") : fab).focus({ preventScroll: true });
    }
    fab.addEventListener("click", function () { toggle(pop.hidden); });
    document.getElementById("chatClose").addEventListener("click", function () { toggle(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !pop.hidden) toggle(false); });
  }
  function init() {
    if (!document.getElementById("chForm")) mountFab();
    var form = document.getElementById("chForm");
    if (!form) return;
    renderChips();
    var log = document.getElementById("chLog");
    bubble(log, "bot", t("ch.hello"));
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var inp = document.getElementById("chInput");
      send(inp.value); inp.value = ""; inp.focus();
    });
    ["chTerms", "chTermsExtra"].forEach(function (id) {
      var host = document.getElementById(id);
      if (host) host.addEventListener("click", function (e) {
        var b = e.target.closest("[data-term], [data-faq]"); if (!b) return;
        send(b.hasAttribute("data-faq") ? t("faq.q." + b.getAttribute("data-faq")) : t("term." + b.getAttribute("data-term")));
      });
    });
    var more = document.getElementById("chMore"), extra = document.getElementById("chTermsExtra");
    if (more && extra) more.addEventListener("click", function () {
      extra.hidden = !extra.hidden;
      more.setAttribute("aria-expanded", String(!extra.hidden));
      more.textContent = t(extra.hidden ? "ch.more" : "ch.less");
    });
    document.getElementById("chClear").addEventListener("click", function () { log.innerHTML = ""; bubble(log, "bot", t("ch.hello")); });
    document.addEventListener("langchange", renderChips);
  }

  window.QI_CHAT = { init: init, reply: reply, findTerm: findTerm, define: define };
})();
