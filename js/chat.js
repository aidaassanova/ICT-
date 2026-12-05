/* QazaqInflation — чат-помощник по терминам.
   Локальный словарь из 11 терминов на трёх языках. Помощник ищет термин по ключевым словам
   в вопросе и отвечает определением простыми словами. Чисел вне data.js не использует. */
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

  I.extend({
    ru: {
      "ch.ph": "Например: что такое ИПЦ?",
      "ch.send": "Отправить",
      "ch.label": "Вопрос чат-помощнику",
      "ch.terms": "Термины",
      "ch.you": "Вы",
      "ch.bot": "Помощник",
      "ch.hello": "Привет! Выберите термин или напишите вопрос — объясню простыми словами.",
      "ch.empty": "Напишите вопрос или выберите термин.",
      "ch.unknown": "Я пока знаю такие термины: {list}. Попробуйте спросить об одном из них. Вопросы о конкретных числах лучше задать во вкладке «Анализ данных».",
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
      "ch.ph": "Мысалы: ТБИ дегеніміз не?",
      "ch.send": "Жіберу",
      "ch.label": "Чат-көмекшіге сұрақ",
      "ch.terms": "Терминдер",
      "ch.you": "Сіз",
      "ch.bot": "Көмекші",
      "ch.hello": "Сәлем! Терминді таңдаңыз немесе сұрақ жазыңыз — қарапайым тілмен түсіндіремін.",
      "ch.empty": "Сұрақ жазыңыз немесе терминді таңдаңыз.",
      "ch.unknown": "Әзірге мына терминдерді білемін: {list}. Солардың бірі туралы сұрап көріңіз. Нақты сандар туралы сұрақтарды «Деректерді талдау» қойындысында қойған дұрыс.",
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
      "ch.ph": "For example: what is CPI?",
      "ch.send": "Send",
      "ch.label": "Question for the chat assistant",
      "ch.terms": "Terms",
      "ch.you": "You",
      "ch.bot": "Assistant",
      "ch.hello": "Hi! Pick a term or type a question — I’ll explain it in plain words.",
      "ch.empty": "Type a question or choose a term.",
      "ch.unknown": "So far I know these terms: {list}. Try asking about one of them. Questions about specific numbers are better asked in the “Data analysis” tab.",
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
  function reply(q) {
    var id = findTerm(q);
    if (id) return { title: t("term." + id), text: definition(id) };
    return { title: null, text: t("ch.unknown", { list: TERMS.map(function (x) { return t("term." + x.id); }).join(", ") }) };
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
  function chip(x) { return '<button type="button" class="chip" data-term="' + x.id + '">' + t("term." + x.id) + "</button>"; }
  function renderChips() {
    document.getElementById("chTerms").innerHTML = TERMS.filter(function (x) { return MAIN.indexOf(x.id) >= 0; }).map(chip).join("");
    var extra = document.getElementById("chTermsExtra");
    if (extra) extra.innerHTML = TERMS.filter(function (x) { return MAIN.indexOf(x.id) < 0; }).map(chip).join("");
    var more = document.getElementById("chMore");
    if (more) more.textContent = t(extra && !extra.hidden ? "ch.less" : "ch.more");
  }
  function init() {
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
        var b = e.target.closest("[data-term]"); if (b) send(t("term." + b.getAttribute("data-term")));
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

  window.QI_CHAT = { init: init, reply: reply, findTerm: findTerm };
})();
