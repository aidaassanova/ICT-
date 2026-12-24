/* QazaqInflation — «Сколько стоит Новый год в Казахстане?» (страница «Регионы и цены»)
   и раздел «Почему растут цены» (страница «Динамика»).
   Цены — средние розничные цены БНС за ноябрь (data.js → foodPrices). Расчёты выполняются в коде. */
(function () {
  "use strict";
  var I = window.QI_I18N, D = window.QI_DATA, C = window.QI_CHARTS;
  var t = I.t, num = I.num, signed = I.signed, esc = C.esc;

  I.extend({
    ru: {
      "nb.title": "Сколько стоит Новый год в Казахстане?",
      "nb.lead": "Выберите продукты, количество и два года — сайт сравнит стоимость по средним ценам БНС за ноябрь.",
      "nb.from": "Было, ноябрь", "nb.to": "Стало, ноябрь", "nb.cat": "Категория", "nb.search": "Поиск товара", "nb.searchPh": "Например: яйца", "nb.reset": "Сбросить",
      "nb.cat.all": "Все продукты", "nb.cat.meat": "Мясо и рыба", "nb.cat.dairy": "Яйца и молочное", "nb.cat.veg": "Овощи", "nb.cat.fruit": "Фрукты", "nb.cat.grocery": "Бакалея и сладкое", "nb.cat.mine": "Только моя корзина",
      "nb.col.name": "Товар", "nb.col.qty": "Кол-во", "nb.col.diff": "Разница, ₸", "nb.col.pct": "Изменение, %",
      "nb.unit.kg": "кг", "nb.unit.l": "л", "nb.unit.ten": "десяток", "nb.unit.can": "банка 240 г",
      "nb.caption": "Средние цены, ₸ за единицу", "nb.count": "Показано товаров: {n} из {m}", "nb.empty": "Ничего не найдено. Измените поиск или категорию.",
      "nb.mandarin": "Отдельной цены на мандарины в таблицах БНС нет, поэтому в корзине — апельсины.",
      "nb.qtyLabel": "Количество: {name}, {unit}", "nb.noData": "нет данных",
      "nb.sum.was": "Корзина, {y}", "nb.sum.diff": "Разница", "nb.sum.pct": "Изменение",
      "nb.none": "Корзина пуста: укажите количество хотя бы одного товара.",
      "nb.same": "Выбран один и тот же год. Чтобы увидеть изменение, выберите разные годы.",
      "nb.concl": "Тот же набор из {n} товаров в ноябре {b} года стоит {vb} ₸ против {va} ₸ в ноябре {a} года: {dir} на {d} ₸ ({p}%). Сильнее всего на сумму влияет «{top}»: {td} ₸.",
      "nb.up": "дороже", "nb.down": "дешевле", "nb.eq": "без изменений",
      "nb.skipped": "Не вошли в расчёт из-за отсутствия цены: {list}.",
      "nb.years": "Стоимость вашей корзины по годам, ₸", "nb.yearsSkipped": "В сравнении по годам нет товаров без цены за один из годов: {list}.",
      "nb.note": "Количество продуктов — условный набор авторов, а не официальная норма. Средняя цена и индекс цен считаются по-разному, поэтому изменения могут немного отличаться от официальной инфляции.",
      "nb.src": "БНС, «Розничные цены на отдельные товары и услуги», ноябрь:", "nb.unitMeta": "₸ за кг, литр, десяток или банку",
      "nb.tree.h": "Факты на новогодней ёлке", "nb.tree.p": "Нажмите на монету — появится факт, рассчитанный по данным БНС.", "nb.tree.coin": "Факт {n}",
      "nb.fact1": "Десяток яиц в ноябре 2022 года стоил {a} ₸, в ноябре 2026 года — {b} ₸ ({p}%).",
      "nb.fact2": "Сахар дешевле, чем четыре года назад: {a} ₸ за кг в 2022 году и {b} ₸ в 2026 году.",
      "nb.fact3": "Сильнее всего с 2022 года подорожал товар «{n}»: с {a} до {b} ₸ ({p}%).",
      "nb.fact4": "На сумму, которой в ноябре 2025 года хватало на покупки в 10 000 ₸, теперь можно купить примерно на {v} ₸ в прежних ценах.",
      "nb.fact5": "Условный новогодний набор с 2025 года подорожал на {d} ₸ ({p}%).",
      "why.title": "Почему растут цены и что это значит для людей",
      "why.lead": "Факты БНС за ноябрь 2026 года и объяснения Национального Банка от 04.12.2026.",
      "why.causes.h": "Причины роста цен",
      "why.causes.1": "Тарифы: регулируемые жилищно-коммунальные услуги за год подорожали на {u}% — они дали основной вклад в ускорение роста цен на услуги.",
      "why.causes.2": "Спрос: по оценке Нацбанка, он всё ещё превышает предложение.",
      "why.causes.3": "Топливо: цены на него постепенно перестают регулировать, это повышает и расходы бизнеса.",
      "why.causes.4": "Внешние цены: дорогая нефть и инфляция у торговых партнёров. Крепкий тенге, наоборот, сдерживает рост цен.",
      "why.prices.h": "Что происходит с продуктами",
      "why.prices.1": "Больше всего с ноября 2025 года выросла средняя цена товара «{n1}»: {p1}%. Далее — «{n2}» ({p2}%) и «{n3}» ({p3}%).",
      "why.prices.2": "Сильнее всего снизилась цена товара «{m1}»: {q1}%.",
      "why.prices.3": "За четыре года, с 2022 по 2026, говядина подорожала на {beef}%, яйца — на {eggs}%, а сахар подешевел на {sugar}%.",
      "why.people.h": "Влияние на население",
      "why.people.1": "Покупательная способность: 10 000 ₸ сейчас — это примерно {v1} ₸ в ценах ноября 2025 года и {v3} ₸ в ценах ноября 2023 года.",
      "why.people.2": "Рост цен заметнее для семей, которые много тратят на еду и коммунальные услуги: отложить эти расходы трудно.",
      "why.people.3": "Ожидания: в ноябре 2026 года население ждало инфляцию {e}% на год вперёд.",
      "why.concl": "Вывод: инфляция ниже, чем год назад, но накопленный рост цен остаётся. С ноября 2023 по ноябрь 2026 года цены выросли примерно на {acc}%.",
      "why.forecast": "Прогноз Нацбанка, не факт: 9–9,5% на 2026 год и 7–9% на 2027 год.",
      "why.srcNbk": "Национальный Банк РК, 04.12.2026", "why.srcPrices": "БНС, розничные цены, ноябрь 2026"
    },
    kk: {
      "nb.title": "Қазақстанда Жаңа жыл қанша тұрады?",
      "nb.lead": "Өнімдерді, мөлшерін және екі жылды таңдаңыз — сайт құнын ҰСБ-ның қарашадағы орташа бағалары бойынша салыстырады.",
      "nb.from": "Бұрын, қараша", "nb.to": "Кейін, қараша", "nb.cat": "Санат", "nb.search": "Тауарды іздеу", "nb.searchPh": "Мысалы: алма", "nb.reset": "Қалпына келтіру",
      "nb.cat.all": "Барлық өнімдер", "nb.cat.meat": "Ет және балық", "nb.cat.dairy": "Жұмыртқа және сүт өнімдері", "nb.cat.veg": "Көкөністер", "nb.cat.fruit": "Жемістер", "nb.cat.grocery": "Азық-түлік және тәттілер", "nb.cat.mine": "Тек менің себетім",
      "nb.col.name": "Тауар", "nb.col.qty": "Мөлшері", "nb.col.diff": "Айырма, ₸", "nb.col.pct": "Өзгеріс, %",
      "nb.unit.kg": "кг", "nb.unit.l": "л", "nb.unit.ten": "ондық", "nb.unit.can": "240 г банка",
      "nb.caption": "Орташа бағалар, бірлігіне ₸", "nb.count": "Көрсетілген тауарлар: {m} ішінен {n}", "nb.empty": "Ештеңе табылмады. Іздеуді немесе санатты өзгертіңіз.",
      "nb.mandarin": "ҰСБ кестелерінде мандариннің жеке бағасы жоқ, сондықтан себетте апельсин бар.",
      "nb.qtyLabel": "Мөлшері: {name}, {unit}", "nb.noData": "дерек жоқ",
      "nb.sum.was": "Себет, {y}", "nb.sum.diff": "Айырма", "nb.sum.pct": "Өзгеріс",
      "nb.none": "Себет бос: кемінде бір тауардың мөлшерін көрсетіңіз.",
      "nb.same": "Бір жыл екі рет таңдалған. Өзгерісті көру үшін әртүрлі жылдарды таңдаңыз.",
      "nb.concl": "{n} тауардан тұратын сол жиынтық {b} жылғы қарашада {vb} ₸, ал {a} жылғы қарашада {va} ₸ тұрады: {d} ₸ ({p}%) {dir}. Сомаға ең көп әсер ететін тауар — «{top}»: {td} ₸.",
      "nb.up": "қымбат", "nb.down": "арзан", "nb.eq": "өзгеріссіз",
      "nb.skipped": "Бағасы болмағандықтан есепке кірмеді: {list}.",
      "nb.years": "Себетіңіздің жылдар бойынша құны, ₸", "nb.yearsSkipped": "Жылдық салыстыруға бір жылда бағасы жоқ тауарлар кірмеді: {list}.",
      "nb.note": "Өнімдердің мөлшері — ресми норма емес, авторлардың шартты жиынтығы. Орташа баға мен баға индексі әртүрлі есептеледі, сондықтан өзгерістер ресми инфляциядан сәл өзгеше болуы мүмкін.",
      "nb.src": "ҰСБ, жекелеген тауарлар мен қызметтердің бөлшек бағалары, қараша:", "nb.unitMeta": "кг, литр, ондық немесе банка үшін ₸",
      "nb.tree.h": "Жаңа жылдық шыршадағы деректер", "nb.tree.p": "Тиынды басыңыз — ҰСБ деректері бойынша есептелген дерек шығады.", "nb.tree.coin": "{n}-дерек",
      "nb.fact1": "Он жұмыртқа 2022 жылғы қарашада {a} ₸, 2026 жылғы қарашада {b} ₸ тұрды ({p}%).",
      "nb.fact2": "Қант төрт жыл бұрынғыдан арзан: кг бағасы 2022 жылы {a} ₸, 2026 жылы {b} ₸.",
      "nb.fact3": "2022 жылдан бері ең көп қымбаттаған тауар — «{n}»: {a} ₸-ден {b} ₸-ге дейін ({p}%).",
      "nb.fact4": "2025 жылғы қарашада 10 000 ₸ болған сомаға қазір бұрынғы бағамен шамамен {v} ₸-нің тауарын алуға болады.",
      "nb.fact5": "Шартты жаңа жылдық жиынтық 2025 жылдан бері {d} ₸ ({p}%) қымбаттады.",
      "why.title": "Баға неге өседі және бұл адамдар үшін нені білдіреді",
      "why.lead": "ҰСБ-ның 2026 жылғы қарашадағы деректері және Ұлттық Банктің 04.12.2026 түсіндірмелері.",
      "why.causes.h": "Бағаның өсу себептері",
      "why.causes.1": "Тарифтер: реттелетін тұрғын үй-коммуналдық қызметтер бір жылда {u}% қымбаттады — қызметтер бағасының жеделдеуіне негізгі үлесті солар қосты.",
      "why.causes.2": "Сұраныс: Ұлттық Банктің бағалауынша, ол әлі де ұсыныстан жоғары.",
      "why.causes.3": "Отын: оның бағасын реттеу біртіндеп тоқтатылуда, бұл бизнестің шығынын да арттырады.",
      "why.causes.4": "Сыртқы бағалар: қымбат мұнай және сауда серіктестеріндегі инфляция. Ал теңгенің нығаюы бағаның өсуін тежейді.",
      "why.prices.h": "Азық-түлікпен не болып жатыр",
      "why.prices.1": "2025 жылғы қарашадан бері орташа бағасы ең көп өскен тауар — «{n1}»: {p1}%. Одан кейін «{n2}» ({p2}%) және «{n3}» ({p3}%).",
      "why.prices.2": "Бағасы ең көп төмендеген тауар — «{m1}»: {q1}%.",
      "why.prices.3": "Төрт жылда, 2022–2026 жылдары, сиыр еті {beef}%, жұмыртқа {eggs}% қымбаттады, ал қант {sugar}% арзандады.",
      "why.people.h": "Халыққа әсері",
      "why.people.1": "Сатып алу қабілеті: қазіргі 10 000 ₸ — 2025 жылғы қараша бағасымен шамамен {v1} ₸, ал 2023 жылғы қараша бағасымен {v3} ₸.",
      "why.people.2": "Бағаның өсуі тамақ пен коммуналдық қызметтерге көп жұмсайтын отбасыларға көбірек сезіледі: бұл шығындарды кейінге қалдыру қиын.",
      "why.people.3": "Күтулер: 2026 жылғы қарашада халық алдағы жылға {e}% инфляция күтті.",
      "why.concl": "Қорытынды: инфляция бір жыл бұрынғыдан төмен, бірақ бағаның жинақталған өсуі сақталады. 2023 жылғы қарашадан 2026 жылғы қарашаға дейін баға шамамен {acc}% өсті.",
      "why.forecast": "Ұлттық Банктің болжамы (факт емес): 2026 жылға 9–9,5%, 2027 жылға 7–9%.",
      "why.srcNbk": "ҚР Ұлттық Банкі, 04.12.2026", "why.srcPrices": "ҰСБ, бөлшек бағалар, 2026 жылғы қараша"
    },
    en: {
      "nb.title": "How much does New Year cost in Kazakhstan?",
      "nb.lead": "Choose products, quantities and two years — the site compares the cost using average BNS prices for November.",
      "nb.from": "Before, November", "nb.to": "After, November", "nb.cat": "Category", "nb.search": "Find a product", "nb.searchPh": "E.g. eggs", "nb.reset": "Reset",
      "nb.cat.all": "All products", "nb.cat.meat": "Meat and fish", "nb.cat.dairy": "Eggs and dairy", "nb.cat.veg": "Vegetables", "nb.cat.fruit": "Fruit", "nb.cat.grocery": "Groceries and sweets", "nb.cat.mine": "My basket only",
      "nb.col.name": "Product", "nb.col.qty": "Quantity", "nb.col.diff": "Difference, ₸", "nb.col.pct": "Change, %",
      "nb.unit.kg": "kg", "nb.unit.l": "l", "nb.unit.ten": "ten", "nb.unit.can": "240 g can",
      "nb.caption": "Average prices, ₸ per unit", "nb.count": "Products shown: {n} of {m}", "nb.empty": "Nothing found. Change the search or the category.",
      "nb.mandarin": "BNS tables have no separate price for mandarins, so the basket includes oranges.",
      "nb.qtyLabel": "Quantity: {name}, {unit}", "nb.noData": "no data",
      "nb.sum.was": "Basket, {y}", "nb.sum.diff": "Difference", "nb.sum.pct": "Change",
      "nb.none": "The basket is empty: enter a quantity for at least one product.",
      "nb.same": "The same year is selected twice. Choose different years to see the change.",
      "nb.concl": "The same set of {n} products costs {vb} ₸ in November {b} versus {va} ₸ in November {a}: {d} ₸ ({p}%) {dir}. The item affecting the total most is “{top}”: {td} ₸.",
      "nb.up": "more", "nb.down": "less", "nb.eq": "no change",
      "nb.skipped": "Not included because there is no price: {list}.",
      "nb.years": "Cost of your basket by year, ₸", "nb.yearsSkipped": "Products without a price in one of the years are left out of the yearly comparison: {list}.",
      "nb.note": "Quantities are the authors’ notional set, not an official norm. Average prices and price indices are calculated differently, so changes may differ slightly from official inflation.",
      "nb.src": "BNS, retail prices of selected goods and services, November:", "nb.unitMeta": "₸ per kg, litre, ten or can",
      "nb.tree.h": "Facts on the New Year tree", "nb.tree.p": "Press a coin to see a fact calculated from BNS data.", "nb.tree.coin": "Fact {n}",
      "nb.fact1": "Ten eggs cost {a} ₸ in November 2022 and {b} ₸ in November 2026 ({p}%).",
      "nb.fact2": "Sugar is cheaper than four years ago: {a} ₸ per kg in 2022 and {b} ₸ in 2026.",
      "nb.fact3": "The biggest price rise since 2022 is for “{n}”: from {a} to {b} ₸ ({p}%).",
      "nb.fact4": "Money that bought 10,000 ₸ worth of goods in November 2025 now buys about {v} ₸ worth at the old prices.",
      "nb.fact5": "The notional New Year set has become {d} ₸ ({p}%) more expensive since 2025.",
      "why.title": "Why prices rise and what it means for people",
      "why.lead": "BNS facts for November 2026 and the National Bank’s explanations of 04.12.2026.",
      "why.causes.h": "Causes of price growth",
      "why.causes.1": "Tariffs: regulated housing and utility services rose by {u}% over the year and contributed most to the faster growth of service prices.",
      "why.causes.2": "Demand: the National Bank estimates that it still exceeds supply.",
      "why.causes.3": "Fuel: its prices are gradually being deregulated, which also raises business costs.",
      "why.causes.4": "External prices: expensive oil and inflation in partner countries. A strong tenge, by contrast, restrains prices.",
      "why.prices.h": "What is happening to food prices",
      "why.prices.1": "Since November 2025 the average price has risen most for “{n1}”: {p1}%. Next come “{n2}” ({p2}%) and “{n3}” ({p3}%).",
      "why.prices.2": "The largest fall is for “{m1}”: {q1}%.",
      "why.prices.3": "Over four years, 2022 to 2026, beef rose by {beef}% and eggs by {eggs}%, while sugar became {sugar}% cheaper.",
      "why.people.h": "Effect on people",
      "why.people.1": "Purchasing power: 10,000 ₸ today is about {v1} ₸ in November 2025 prices and {v3} ₸ in November 2023 prices.",
      "why.people.2": "Price growth is felt more by families that spend a lot on food and utilities: these costs are hard to postpone.",
      "why.people.3": "Expectations: in November 2026 people expected {e}% inflation over the next year.",
      "why.concl": "Conclusion: inflation is lower than a year ago, but the accumulated rise in prices remains. From November 2023 to November 2026 prices rose by about {acc}%.",
      "why.forecast": "National Bank forecast, not a fact: 9–9.5% for 2026 and 7–9% for 2027.",
      "why.srcNbk": "National Bank of Kazakhstan, 04.12.2026", "why.srcPrices": "BNS, retail prices, November 2026"
    }
  });

  var FP = D.foodPrices, YEARS = FP.years;
  function nm(it) { return it.name[I.lang] || it.name.ru; }
  function money(v) { return num(Math.round(v), 0); }
  function smoney(v) { return signed(Math.round(v), 0); }
  function spct(v) { return signed(Math.round(v * 10) / 10); }
  function byId(id) { return FP.items.filter(function (x) { return x.id === id; })[0]; }
  function chg(id, a, b) { var it = byId(id), x = D.priceOf(it, a), y = D.priceOf(it, b); return (y - x) / x * 100; }
  function $(id) { return document.getElementById(id); }

  /* ---------------- Корзина ---------------- */
  var st = { a: 2025, b: 2026, cat: "all", q: "", sort: "pct", dir: -1, qty: {}, fact: 0 };
  function defaults() { st.qty = {}; FP.items.forEach(function (it) { st.qty[it.id] = it.qty; }); }

  function rowsData() {
    var q = st.q.trim().toLowerCase().replace(/ё/g, "е");
    var list = FP.items.filter(function (it) {
      if (st.cat === "mine" ? !(st.qty[it.id] > 0) : st.cat !== "all" && it.cat !== st.cat) return false;
      return !q || I.langs.some(function (l) { return it.name[l].toLowerCase().replace(/ё/g, "е").indexOf(q) >= 0; });
    }).map(function (it) {
      var a = D.priceOf(it, st.a), b = D.priceOf(it, st.b), ok = a !== null && b !== null;
      return { it: it, a: a, b: b, diff: ok ? b - a : null, pct: ok ? (b - a) / a * 100 : null };
    });
    list.sort(function (x, y) {
      if (st.sort === "name") return nm(x.it).localeCompare(nm(y.it), I.lang) * st.dir;
      var u = x[st.sort], v = y[st.sort];
      if (u === null || v === null) return u === v ? 0 : u === null ? 1 : -1; // строки без данных — всегда в конце
      return (u - v) * st.dir;
    });
    return list;
  }
  function th(key, label) {
    var s = st.sort === key ? ' aria-sort="' + (st.dir > 0 ? "ascending" : "descending") + '"' : "";
    return '<th scope="col" data-nb-sort="' + key + '"' + s + '><button type="button"><span>' + esc(label) + '</span><span class="sort-ic" aria-hidden="true"></span></button></th>';
  }
  function cell(v, f) { return v === null ? '<td class="muted">' + esc(t("nb.noData")) + "</td>" : "<td>" + f(v) + "</td>"; }
  function arrow(v) { return v > 0 ? '<span class="ar ar--up">▲</span> ' : v < 0 ? '<span class="ar ar--down">▼</span> ' : ""; }

  function renderTable() {
    var list = rowsData();
    $("nbTable").innerHTML = "<caption>" + esc(t("nb.caption")) + "</caption><thead><tr>" + th("name", t("nb.col.name")) +
      '<th scope="col">' + esc(t("nb.col.qty")) + "</th>" + th("a", String(st.a)) + th("b", String(st.b)) + th("diff", t("nb.col.diff")) + th("pct", t("nb.col.pct")) + "</tr></thead><tbody>" +
      (list.length ? list.map(function (r) {
        var unit = t("nb.unit." + r.it.unit);
        return '<tr><th scope="row">' + esc(nm(r.it)) + '<span class="hbar__tag">' + esc(unit) + "</span></th>" +
          '<td><input class="nb-qty" type="number" inputmode="decimal" min="0" max="99" step="0.5" value="' + st.qty[r.it.id] + '" data-nb-qty="' + r.it.id + '" aria-label="' + esc(t("nb.qtyLabel", { name: nm(r.it), unit: unit })) + '"></td>' +
          cell(r.a, money) + cell(r.b, money) + cell(r.diff, function (v) { return arrow(v) + smoney(v); }) + cell(r.pct, function (v) { return arrow(v) + spct(v); }) + "</tr>";
      }).join("") : '<tr><td colspan="6" class="empty">' + esc(t("nb.empty")) + "</td></tr>") + "</tbody>";
    $("nbCount").textContent = t("nb.count", { n: list.length, m: FP.items.length });
  }

  function renderSummary() {
    var r = D.basketCost(st.a, st.b, st.qty), out = $("nbOut"), concl = $("nbConcl"), names = function (l) { return l.map(nm).join(", "); };
    var skip = $("nbSkipped");
    skip.hidden = !r.skipped.length; skip.textContent = r.skipped.length ? t("nb.skipped", { list: names(r.skipped) }) : "";
    if (!r.used) { out.innerHTML = ""; concl.textContent = t("nb.none"); $("nbYears").innerHTML = ""; $("nbYearsNote").hidden = true; return; }
    var box = function (label, v, main) { return '<div class="calc-res' + (main ? " calc-res--main" : "") + '"><span>' + esc(label) + "</span><b>" + v + "</b></div>"; };
    out.innerHTML = box(t("nb.sum.was", { y: st.a }), money(r.a) + " ₸") + box(t("nb.sum.was", { y: st.b }), money(r.b) + " ₸", true) +
      box(t("nb.sum.diff"), arrow(Math.round(r.diff)) + smoney(r.diff) + " ₸") + box(t("nb.sum.pct"), arrow(r.pct) + spct(r.pct) + "%");
    if (st.a === st.b) concl.textContent = t("nb.same");
    else {
      var top = FP.items.filter(function (it) { return st.qty[it.id] > 0 && r.skipped.indexOf(it) < 0; })
        .map(function (it) { return { it: it, d: (D.priceOf(it, st.b) - D.priceOf(it, st.a)) * st.qty[it.id] }; })
        .sort(function (x, y) { return Math.abs(y.d) - Math.abs(x.d); })[0];
      concl.textContent = t("nb.concl", { n: r.used, a: st.a, b: st.b, va: money(r.a), vb: money(r.b), d: money(Math.abs(r.diff)), p: spct(r.pct),
        dir: t(r.diff > 0 ? "nb.up" : r.diff < 0 ? "nb.down" : "nb.eq"), top: nm(top.it), td: smoney(top.d) });
    }
    /* Сравнение пяти лет — только товары, цена которых есть за все годы */
    var full = {}, miss = [];
    FP.items.forEach(function (it) { if (st.qty[it.id] > 0) { if (it.p.indexOf(null) < 0) full[it.id] = st.qty[it.id]; else miss.push(it); } });
    var sums = YEARS.map(function (y) { return D.basketCost(y, y, full).a; }), max = Math.max.apply(null, sums);
    $("nbYears").innerHTML = max > 0 ? YEARS.map(function (y, i) {
      return '<li class="hbar"><span class="hbar__name">' + y + '</span><span class="hbar__track"><span class="hbar__fill" style="width:' + (sums[i] / max * 100).toFixed(1) + '%"></span></span><span class="hbar__val">' + money(sums[i]) + "</span></li>";
    }).join("") : "";
    var yn = $("nbYearsNote"); yn.hidden = !miss.length; yn.textContent = miss.length ? t("nb.yearsSkipped", { list: names(miss) }) : "";
  }

  function fact(n) {
    var e = byId("eggs"), s = byId("sugar"), top = D.rankPrices(2022, 2026)[0], b = D.basketCost(2025, 2026);
    return [
      function () { return t("nb.fact1", { a: money(e.p[0]), b: money(e.p[4]), p: spct(chg("eggs", 2022, 2026)) }); },
      function () { return t("nb.fact2", { a: money(s.p[0]), b: money(s.p[4]) }); },
      function () { return t("nb.fact3", { n: nm(top.item), a: money(top.a), b: money(top.b), p: spct(top.pct) }); },
      function () { return t("nb.fact4", { v: money(10000 / D.accumulated(2025)) }); },
      function () { return t("nb.fact5", { d: money(b.diff), p: spct(b.pct) }); }
    ][n]();
  }
  function renderTree() {
    var pos = [[105, 58], [78, 104], [134, 110], [62, 158], [146, 164]];
    $("nbTree").innerHTML = '<div class="ny-tree__pic"><svg viewBox="0 0 210 220" aria-hidden="true" focusable="false">' +
      '<rect x="95" y="186" width="20" height="26" rx="3" fill="#7A5230"/><path d="M105 22l40 58h-18l32 50h-20l42 60H29l42-60H51l32-50H65z" fill="#1F6B52"/>' +
      '<path d="M105 22l40 58h-18l32 50h-20l42 60h-76z" fill="#185843"/><path d="M69 80q36 18 72 0M52 130q53 24 106 0M31 189q74 20 148 0" fill="none" stroke="#F2B544" stroke-width="2.4" stroke-linecap="round"/>' +
      '<path d="M105 4l5 11 12 1.4-9 8 2.6 12-10.6-6.2-10.6 6.2 2.6-12-9-8 12-1.4z" fill="#F2B544"/></svg>' +
      pos.map(function (p, i) { return '<button type="button" class="ny-coin" data-fact="' + i + '" aria-pressed="' + (i === st.fact) + '" aria-label="' + esc(t("nb.tree.coin", { n: i + 1 })) + '" style="left:' + (p[0] / 2.1) + "%;top:" + (p[1] / 2.2) + '%">₸</button>'; }).join("") +
      "</div><div><h3>" + esc(t("nb.tree.h")) + '</h3><p class="muted" style="margin:0">' + esc(t("nb.tree.p")) + '</p><p class="ny-tree__fact" id="nbFact" aria-live="polite">' + esc(fact(st.fact)) + "</p></div>";
  }
  function renderSources() {
    $("nbSrc").innerHTML = YEARS.map(function (y) { return '<a href="https://stat.gov.kz/api/iblock/element/' + FP.files[y] + '/file/ru/" target="_blank" rel="noopener">' + y + "</a>"; }).join(", ");
  }
  function renderBasket() { renderTable(); renderSummary(); renderTree(); renderSources(); }

  function initBasket() {
    if (!$("nbTable")) return;
    defaults();
    var opts = YEARS.map(function (y) { return '<option value="' + y + '">' + y + "</option>"; }).join("");
    $("nbFrom").innerHTML = opts; $("nbTo").innerHTML = opts;
    function sync() { $("nbFrom").value = st.a; $("nbTo").value = st.b; $("nbCat").value = st.cat; $("nbSearch").value = st.q; }
    sync();
    $("nbFrom").addEventListener("change", function () { st.a = +this.value; renderTable(); renderSummary(); });
    $("nbTo").addEventListener("change", function () { st.b = +this.value; renderTable(); renderSummary(); });
    $("nbCat").addEventListener("change", function () { st.cat = this.value; renderTable(); });
    $("nbSearch").addEventListener("input", function () { st.q = this.value; renderTable(); });
    $("nbReset").addEventListener("click", function () { st.a = 2025; st.b = 2026; st.cat = "all"; st.q = ""; st.sort = "pct"; st.dir = -1; defaults(); sync(); renderTable(); renderSummary(); });
    $("nbTable").addEventListener("input", function (e) {
      var id = e.target.getAttribute("data-nb-qty"); if (!id) return;
      var v = parseFloat(String(e.target.value).replace(",", "."));
      st.qty[id] = isFinite(v) ? Math.max(0, Math.min(99, v)) : 0;
      renderSummary();
    });
    $("nbTable").addEventListener("change", function (e) { var id = e.target.getAttribute("data-nb-qty"); if (id) e.target.value = st.qty[id]; });
    $("nbTable").addEventListener("click", function (e) {
      var h = e.target.closest("[data-nb-sort]"); if (!h) return;
      var k = h.getAttribute("data-nb-sort");
      if (st.sort === k) st.dir = -st.dir; else { st.sort = k; st.dir = k === "name" ? 1 : -1; }
      renderTable();
      $("nbTable").querySelector('[data-nb-sort="' + k + '"] button').focus();
    });
    $("nbTree").addEventListener("click", function (e) {
      var b = e.target.closest("[data-fact]"); if (!b) return;
      st.fact = +b.getAttribute("data-fact");
      $("nbTree").querySelectorAll("[data-fact]").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      $("nbFact").textContent = fact(st.fact);
    });
    renderBasket();
  }

  /* ---------------- «Почему растут цены» ---------------- */
  function renderWhy() {
    var host = $("whyCards"); if (!host) return;
    var rank = D.rankPrices(2025, 2026), last = rank[rank.length - 1], b = D.nbk;
    var li = function (k, v) { return "<li>" + esc(t(k, v)) + "</li>"; };
    var card = function (k, items) { return '<article class="card"><h3><span class="dot" aria-hidden="true"></span><span>' + esc(t(k)) + "</span></h3><ul>" + items + "</ul></article>"; };
    host.innerHTML =
      card("why.causes.h", li("why.causes.1", { u: num(b.utilities) }) + li("why.causes.2") + li("why.causes.3") + li("why.causes.4")) +
      card("why.prices.h", li("why.prices.1", { n1: nm(rank[0].item), p1: spct(rank[0].pct), n2: nm(rank[1].item), p2: spct(rank[1].pct), n3: nm(rank[2].item), p3: spct(rank[2].pct) }) +
        li("why.prices.2", { m1: nm(last.item), q1: spct(last.pct) }) +
        li("why.prices.3", { beef: num(chg("beef", 2022, 2026)), eggs: num(chg("eggs", 2022, 2026)), sugar: num(-chg("sugar", 2022, 2026)) })) +
      card("why.people.h", li("why.people.1", { v1: money(10000 / D.accumulated(2025)), v3: money(10000 / D.accumulated(2023)) }) + li("why.people.2") + li("why.people.3", { e: num(b.expectations) }));
    $("whyConcl").innerHTML = "<b>" + esc(t("why.concl", { acc: num((D.accumulated(2023) - 1) * 100) })) + "</b> " + esc(t("why.forecast"));
  }

  function init() {
    initBasket(); renderWhy();
    document.addEventListener("langchange", function () { if ($("nbTable")) renderBasket(); renderWhy(); });
  }
  window.QI_PRICES = { init: init, fact: fact };
})();
