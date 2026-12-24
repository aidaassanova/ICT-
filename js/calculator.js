/* QazaqInflation — калькулятор потребительской корзины.
   Формула: будущая стоимость = текущая стоимость × (1 + инфляция / 100).
   Контроль: 100 000 × 1,092 = 109 200 ₸, разница 9 200 ₸.
   Режим 1 — простой; режим 2 — по категориям (структура ИПЦ 41,1 / 28,4 / 30,5 %, темпы 6,9 / 10,3 / 11,3 %).
   Проверка ввода: пустое поле, отрицательное число, буквы, запятая и точка, слишком большое число, NaN, Infinity. */
(function () {
  "use strict";
  var I = window.QI_I18N, D = window.QI_DATA;
  var t = I.t, num = I.num;
  var MAX_AMOUNT = 1e12;          // 1 трлн ₸ — верхняя граница суммы
  var RATE_MIN = -50, RATE_MAX = 100;

  I.extend({
    ru: {
      "calc.mode": "Режим калькулятора",
      "calc.simple": "Простой",
      "calc.byCat": "По категориям",
      "calc.amount": "Текущая стоимость корзины, ₸",
      "calc.amountPh": "Например, 100 000",
      "calc.rate": "Процент инфляции",
      "calc.rate.all": "Общая годовая инфляция — 9,2%",
      "calc.rate.food": "Продовольственные товары — 6,9%",
      "calc.rate.nonfood": "Непродовольственные товары — 10,3%",
      "calc.rate.services": "Платные услуги — 11,3%",
      "calc.rate.custom": "Свой процент",
      "calc.customRate": "Свой процент инфляции, %",
      "calc.live": "Результат пересчитывается сразу при вводе.",
      "calc.reset": "Сбросить",
      "calc.res.now": "Исходная сумма",
      "calc.res.rate": "Инфляция",
      "calc.res.future": "Будущая стоимость",
      "calc.res.diff": "Разница",
      "calc.formula": "Формула",
      "calc.total": "Общая сумма корзины, ₸",
      "calc.auto": "Распределить автоматически",
      "calc.autoHint": "Доли 41,1% / 28,4% / 30,5% (продовольственные / непродовольственные / услуги) — учебное допущение авторов, а не данные БНС. Суммы можно изменить вручную.",
      "calc.col.cat": "Категория",
      "calc.col.amount": "Сумма, ₸",
      "calc.col.rate": "Инфляция, %",
      "calc.col.future": "Через год, ₸",
      "calc.col.diff": "Разница, ₸",
      "calc.col.total": "Итого",
      "calc.effective": "Средневзвешенная инфляция вашей корзины: {v}%",
      "calc.sumMismatch": "Сумма категорий ({sum} ₸) отличается от общей суммы ({total} ₸). Расчёт выполнен по суммам категорий.",
      "calc.disclaimer": "Результат является условной информационной оценкой. Фактическая структура расходов конкретного человека может отличаться. Расчёт не является финансовой рекомендацией.",
      "calc.err.empty": "Поле пустое. Введите сумму, например 100 000.",
      "calc.err.negative": "Сумма не может быть отрицательной.",
      "calc.err.zero": "Введите сумму больше нуля.",
      "calc.err.letters": "Допустимы только цифры, пробел, запятая или точка. Буквы и другие символы не принимаются.",
      "calc.err.format": "Неверный формат числа: используйте только одну запятую или точку.",
      "calc.err.large": "Слишком большое число. Максимум — 1 000 000 000 000 ₸.",
      "calc.err.nan": "Это не число (NaN). Проверьте ввод.",
      "calc.err.inf": "Бесконечность (Infinity) не является допустимой суммой.",
      "calc.err.rateRange": "Процент должен быть от −50 до 100.",
      "calc.err.rateEmpty": "Введите свой процент инфляции.",
      "calc.err.catEmpty": "Заполните суммы всех категорий или нажмите «Распределить автоматически».",
      "calc.err.allZero": "Хотя бы одна категория должна быть больше нуля.",
      "calc.err.cat": "{cat}: {msg}"
    },
    kk: {
      "calc.mode": "Калькулятор режимі",
      "calc.simple": "Қарапайым",
      "calc.byCat": "Санаттар бойынша",
      "calc.amount": "Себеттің ағымдағы құны, ₸",
      "calc.amountPh": "Мысалы, 100 000",
      "calc.rate": "Инфляция пайызы",
      "calc.rate.all": "Жалпы жылдық инфляция — 9,2%",
      "calc.rate.food": "Азық-түлік тауарлары — 6,9%",
      "calc.rate.nonfood": "Азық-түлікке жатпайтын тауарлар — 10,3%",
      "calc.rate.services": "Ақылы қызметтер — 11,3%",
      "calc.rate.custom": "Өз пайызым",
      "calc.customRate": "Өз инфляция пайызыңыз, %",
      "calc.live": "Нәтиже енгізген кезде бірден қайта есептеледі.",
      "calc.reset": "Тазарту",
      "calc.res.now": "Бастапқы сома",
      "calc.res.rate": "Инфляция",
      "calc.res.future": "Болашақ құн",
      "calc.res.diff": "Айырма",
      "calc.formula": "Формула",
      "calc.total": "Себеттің жалпы сомасы, ₸",
      "calc.auto": "Автоматты түрде бөлу",
      "calc.autoHint": "41,1% / 28,4% / 30,5% үлестері (азық-түлік / азық-түлікке жатпайтын / қызметтер) — ҰСБ деректері емес, авторлардың оқу мақсатындағы болжамы. Сомаларды қолмен өзгертуге болады.",
      "calc.col.cat": "Санат",
      "calc.col.amount": "Сома, ₸",
      "calc.col.rate": "Инфляция, %",
      "calc.col.future": "Бір жылдан кейін, ₸",
      "calc.col.diff": "Айырма, ₸",
      "calc.col.total": "Барлығы",
      "calc.effective": "Сіздің себетіңіздің орташа өлшенген инфляциясы: {v}%",
      "calc.sumMismatch": "Санаттар сомасы ({sum} ₸) жалпы сомадан ({total} ₸) өзгеше. Есеп санаттар сомасы бойынша жасалды.",
      "calc.disclaimer": "Нәтиже шартты ақпараттық бағалау болып табылады. Нақты адамның шығыстар құрылымы өзгеше болуы мүмкін. Есептеу қаржылық ұсыныс болып табылмайды.",
      "calc.err.empty": "Өріс бос. Соманы енгізіңіз, мысалы 100 000.",
      "calc.err.negative": "Сома теріс бола алмайды.",
      "calc.err.zero": "Нөлден үлкен соманы енгізіңіз.",
      "calc.err.letters": "Тек сандар, бос орын, үтір немесе нүкте рұқсат етіледі. Әріптер мен басқа таңбалар қабылданбайды.",
      "calc.err.format": "Сан форматы қате: тек бір үтір немесе нүкте қолданыңыз.",
      "calc.err.large": "Сан тым үлкен. Ең көбі — 1 000 000 000 000 ₸.",
      "calc.err.nan": "Бұл сан емес (NaN). Енгізуді тексеріңіз.",
      "calc.err.inf": "Шексіздік (Infinity) рұқсат етілген сома емес.",
      "calc.err.rateRange": "Пайыз −50-ден 100-ге дейін болуы керек.",
      "calc.err.rateEmpty": "Өз инфляция пайызыңызды енгізіңіз.",
      "calc.err.catEmpty": "Барлық санаттардың сомасын толтырыңыз немесе «Автоматты түрде бөлу» батырмасын басыңыз.",
      "calc.err.allZero": "Кемінде бір санат нөлден үлкен болуы керек.",
      "calc.err.cat": "{cat}: {msg}"
    },
    en: {
      "calc.mode": "Calculator mode",
      "calc.simple": "Simple",
      "calc.byCat": "By category",
      "calc.amount": "Current basket cost, ₸",
      "calc.amountPh": "For example, 100,000",
      "calc.rate": "Inflation rate",
      "calc.rate.all": "Overall annual inflation — 9.2%",
      "calc.rate.food": "Food products — 6.9%",
      "calc.rate.nonfood": "Non-food products — 10.3%",
      "calc.rate.services": "Paid services — 11.3%",
      "calc.rate.custom": "Custom rate",
      "calc.customRate": "Your inflation rate, %",
      "calc.live": "The result updates as you type.",
      "calc.reset": "Reset",
      "calc.res.now": "Starting amount",
      "calc.res.rate": "Inflation",
      "calc.res.future": "Future cost",
      "calc.res.diff": "Difference",
      "calc.formula": "Formula",
      "calc.total": "Total basket amount, ₸",
      "calc.auto": "Distribute automatically",
      "calc.autoHint": "Shares of 41.1% / 28.4% / 30.5% (food / non-food / services) are the authors’ study assumption, not BNS data. You can edit the amounts manually.",
      "calc.col.cat": "Category",
      "calc.col.amount": "Amount, ₸",
      "calc.col.rate": "Inflation, %",
      "calc.col.future": "In a year, ₸",
      "calc.col.diff": "Difference, ₸",
      "calc.col.total": "Total",
      "calc.effective": "Weighted average inflation of your basket: {v}%",
      "calc.sumMismatch": "The category total ({sum} ₸) differs from the overall amount ({total} ₸). The calculation uses the category amounts.",
      "calc.disclaimer": "The result is a notional informational estimate. An individual’s actual spending structure may differ. The calculation is not financial advice.",
      "calc.err.empty": "The field is empty. Enter an amount, for example 100,000.",
      "calc.err.negative": "The amount cannot be negative.",
      "calc.err.zero": "Enter an amount greater than zero.",
      "calc.err.letters": "Only digits, spaces, a comma or a dot are allowed. Letters and other symbols are not accepted.",
      "calc.err.format": "Invalid number format: use only one comma or dot.",
      "calc.err.large": "The number is too large. The maximum is 1,000,000,000,000 ₸.",
      "calc.err.nan": "This is not a number (NaN). Check your input.",
      "calc.err.inf": "Infinity is not a valid amount.",
      "calc.err.rateRange": "The rate must be between −50 and 100.",
      "calc.err.rateEmpty": "Enter your inflation rate.",
      "calc.err.catEmpty": "Fill in all category amounts or press “Distribute automatically”.",
      "calc.err.allZero": "At least one category must be greater than zero.",
      "calc.err.cat": "{cat}: {msg}"
    }
  });

  /* ---------- Разбор числа: возвращает {ok, value} или {ok:false, err} ---------- */
  function parseNumber(raw, opts) {
    opts = opts || {};
    var s = String(raw == null ? "" : raw).trim();
    if (s === "") return { ok: false, err: "empty" };
    if (/^[+-]?(nan)$/i.test(s)) return { ok: false, err: "nan" };
    if (/^[+-]?(infinity|∞)$/i.test(s)) return { ok: false, err: "inf" };
    s = s.replace(/[\s  ]/g, "").replace(/[−–]/g, "-");
    if (/[^0-9.,\-+]/.test(s)) return { ok: false, err: "letters" };
    /* «100,000» или «1,250,000.50» — запятые как разделители тысяч (английский формат) */
    if (/^[+-]?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g, "");
    if (/^[+-]?[0-9]*[.,]?[0-9]*$/.test(s) === false) {
      return { ok: false, err: (s.match(/[.,]/g) || []).length > 1 ? "format" : "letters" };
    }
    s = s.replace(",", ".");
    if (s === "" || s === "-" || s === "+" || s === "." || s === "-." || s === "+.") return { ok: false, err: "nan" };
    var v = Number(s);
    if (Number.isNaN(v)) return { ok: false, err: "nan" };
    if (!Number.isFinite(v)) return { ok: false, err: "inf" };
    if (opts.rate) {
      if (v < RATE_MIN || v > RATE_MAX) return { ok: false, err: "rateRange" };
      return { ok: true, value: v };
    }
    if (v < 0) return { ok: false, err: "negative" };
    if (v > MAX_AMOUNT) return { ok: false, err: "large" };
    if (v === 0 && !opts.allowZero) return { ok: false, err: "zero" };
    return { ok: true, value: Math.round(v * 100) / 100 };
  }

  function future(amount, rate) { return Math.round(amount * (1 + rate / 100) * 100) / 100; }
  function money(v) {
    return new Intl.NumberFormat(I.lang === "en" ? "en-US" : "ru-RU", { minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(v);
  }
  /* число для поля ввода: без разделителей тысяч, десятичный знак по языку */
  function plain(v) { var s = String(Math.round(v * 100) / 100); return I.lang === "en" ? s : s.replace(".", ","); }
  function rateText(v) { return num(v, Math.round(v * 10) === v * 10 ? 1 : 2); }

  function setError(input, errEl, key, vars) {
    if (key) {
      errEl.textContent = t(key, vars);
      errEl.hidden = false;
      if (input) { input.setAttribute("aria-invalid", "true"); }
    } else {
      errEl.textContent = ""; errEl.hidden = true;
      if (input) input.removeAttribute("aria-invalid");
    }
  }

  /* ---------- Простой режим ---------- */
  var RATES = { all: "annual", food: "food", nonfood: "nonfood", services: "services" };
  function simpleRate() {
    var sel = document.getElementById("cRateSel").value;
    if (sel === "custom") {
      var inp = document.getElementById("cRateCustom");
      var raw = inp.value.trim();
      if (raw === "") return { ok: false, err: "rateEmpty" };
      var p = parseNumber(raw, { rate: true });
      return p;
    }
    return { ok: true, value: D.kpi[RATES[sel]] };
  }
  function calcSimple() {
    var amt = document.getElementById("cAmount"), err = document.getElementById("cErr"), out = document.getElementById("cOut");
    var customInp = document.getElementById("cRateCustom");
    var p = parseNumber(amt.value);
    if (!p.ok) { setError(amt, err, "calc.err." + p.err); out.hidden = true; return; }
    var r = simpleRate();
    if (!r.ok) { setError(customInp, err, "calc.err." + r.err); amt.removeAttribute("aria-invalid"); out.hidden = true; return; }
    setError(amt, err, null); customInp.removeAttribute("aria-invalid");
    var fut = future(p.value, r.value), diff = Math.round((fut - p.value) * 100) / 100;
    out.hidden = false;
    out.innerHTML =
      '<div class="calc-res"><span>' + t("calc.res.now") + "</span><b>" + money(p.value) + " ₸</b></div>" +
      '<div class="calc-res"><span>' + t("calc.res.rate") + "</span><b>" + rateText(r.value) + "%</b></div>" +
      '<div class="calc-res calc-res--main"><span>' + t("calc.res.future") + "</span><b>" + money(fut) + " ₸</b></div>" +
      '<div class="calc-res"><span>' + t("calc.res.diff") + "</span><b>" + (diff > 0 ? "▲ +" : diff < 0 ? "▼ −" : "") + money(Math.abs(diff)) + " ₸</b></div>" +
      '<p class="formula calc-formula">' + t("calc.formula") + ": " + money(p.value) + " × (1 + " + rateText(r.value) + " / 100) = " + money(fut) + " ₸</p>";
  }

  /* ---------- Режим по категориям ---------- */
  var CATS = [
    { id: "food", label: "cat.food" },
    { id: "nonfood", label: "cat.nonfood" },
    { id: "services", label: "cat.services" }
  ];
  function autoDistribute() {
    var tot = document.getElementById("kTotal"), err = document.getElementById("kErr");
    var p = parseNumber(tot.value);
    if (!p.ok) { setError(tot, err, "calc.err." + p.err); document.getElementById("kOut").hidden = true; return; }
    setError(tot, err, null);
    var w = D.weights, sum = 0;
    CATS.forEach(function (c, i) {
      var v = i < CATS.length - 1 ? Math.round(p.value * w[c.id] / 100 * 100) / 100 : Math.round((p.value - sum) * 100) / 100;
      sum += v;
      document.getElementById("k_" + c.id).value = plain(v);
    });
    calcCats();
  }
  function calcCats() {
    var err = document.getElementById("kErr"), out = document.getElementById("kOut");
    var rows = [], firstBad = null;
    for (var i = 0; i < CATS.length; i++) {
      var c = CATS[i], inp = document.getElementById("k_" + c.id);
      inp.removeAttribute("aria-invalid");
      if (inp.value.trim() === "") { firstBad = { inp: inp, key: "calc.err.catEmpty" }; break; }
      var p = parseNumber(inp.value, { allowZero: true });
      if (!p.ok) { firstBad = { inp: inp, key: "calc.err.cat", vars: { cat: t(c.label), msg: t("calc.err." + p.err) } }; break; }
      rows.push({ c: c, amount: p.value, rate: D.kpi[c.id] });
    }
    if (firstBad) { setError(firstBad.inp, err, firstBad.key, firstBad.vars); out.hidden = true; return; }
    var now = rows.reduce(function (s, r) { return s + r.amount; }, 0);
    if (now <= 0) { setError(document.getElementById("k_food"), err, "calc.err.allZero"); out.hidden = true; return; }
    if (now > MAX_AMOUNT) { setError(document.getElementById("k_food"), err, "calc.err.large"); out.hidden = true; return; }
    setError(null, err, null);
    var fut = 0;
    rows.forEach(function (r) { r.future = future(r.amount, r.rate); r.diff = Math.round((r.future - r.amount) * 100) / 100; fut += r.future; });
    now = Math.round(now * 100) / 100; fut = Math.round(fut * 100) / 100;
    var diff = Math.round((fut - now) * 100) / 100;
    var eff = Math.round(diff / now * 10000) / 100;
    var note = "";
    var totP = parseNumber(document.getElementById("kTotal").value);
    if (totP.ok && Math.abs(totP.value - now) >= 0.01) note = '<p class="calc-note">' + t("calc.sumMismatch", { sum: money(now), total: money(totP.value) }) + "</p>";
    out.hidden = false;
    out.innerHTML = note +
      '<div class="scroll"><table><caption>' + t("calc.byCat") + "</caption><thead><tr>" +
      '<th scope="col">' + t("calc.col.cat") + '</th><th scope="col">' + t("calc.col.amount") + '</th><th scope="col">' + t("calc.col.rate") + "</th>" +
      '<th scope="col">' + t("calc.col.future") + '</th><th scope="col">' + t("calc.col.diff") + "</th></tr></thead><tbody>" +
      rows.map(function (r) {
        return '<tr><th scope="row" style="font-weight:600">' + t(r.c.label) + "</th><td>" + money(r.amount) + "</td><td>" + num(r.rate) + "</td><td>" + money(r.future) + "</td><td>▲ +" + money(r.diff) + "</td></tr>";
      }).join("") +
      '</tbody><tfoot><tr class="is-country"><th scope="row">' + t("calc.col.total") + "</th><td>" + money(now) + "</td><td>" + num(eff, 2) + "</td><td>" + money(fut) + "</td><td>▲ +" + money(diff) + "</td></tr></tfoot></table></div>" +
      '<p class="calc-eff">' + t("calc.effective", { v: num(eff, 2) }) + "</p>";
  }

  /* ---------- Переключение режимов, события ---------- */
  var mode = "simple";
  function setMode(m) {
    mode = m;
    document.querySelectorAll("[data-calc-mode]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-calc-mode") === m)); });
    document.getElementById("calcSimple").hidden = m !== "simple";
    document.getElementById("calcCats").hidden = m !== "cats";
  }
  function rerender() {
    if (!document.getElementById("cOut").hidden) calcSimple();
    if (!document.getElementById("kOut").hidden) calcCats();
    var e1 = document.getElementById("cErr"), e2 = document.getElementById("kErr");
    if (!e1.hidden) calcSimple();
    if (!e2.hidden) calcCats();
  }

  function init() {
    if (!document.getElementById("calcSimple")) return;
    document.querySelectorAll("[data-calc-mode]").forEach(function (b) {
      b.addEventListener("click", function () { setMode(b.getAttribute("data-calc-mode")); });
    });
    var sel = document.getElementById("cRateSel"), customWrap = document.getElementById("cRateCustomWrap");
    sel.addEventListener("change", function () { customWrap.hidden = sel.value !== "custom"; calcSimple(); });
    document.getElementById("cForm").addEventListener("submit", function (e) { e.preventDefault(); calcSimple(); });
    document.getElementById("cAmount").addEventListener("input", calcSimple);
    document.getElementById("cRateCustom").addEventListener("input", calcSimple);
    document.getElementById("cReset").addEventListener("click", function () {
      document.getElementById("cAmount").value = "100 000"; sel.value = "all"; customWrap.hidden = true;
      document.getElementById("cRateCustom").value = ""; calcSimple();
    });
    document.getElementById("kForm").addEventListener("submit", function (e) { e.preventDefault(); calcCats(); });
    document.getElementById("kAuto").addEventListener("click", autoDistribute);
    CATS.forEach(function (c) { document.getElementById("k_" + c.id).addEventListener("input", calcCats); });
    document.getElementById("kReset").addEventListener("click", function () {
      document.getElementById("kTotal").value = "100 000"; autoDistribute();
    });
    document.addEventListener("langchange", rerender);
    setMode("simple");
    calcSimple();      // начальное состояние: контрольный пример 100 000 ₸ × 9,2%
    autoDistribute();  // и распределение 100 000 ₸ по структуре ИПЦ
  }

  window.QI_CALC = { init: init, parseNumber: parseNumber, future: future };
})();
