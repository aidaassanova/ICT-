/* QazaqInflation — общий скрипт: header, мобильное меню, язык, тема, footer
   и интерактив страниц «Главная», «Динамика», «Регионы и цены». */
(function () {
  "use strict";
  var D = window.QI_DATA, I = window.QI_I18N, TH = window.QI_THEME, C = window.QI_CHARTS;
  var t = I.t, num = I.num, signed = I.signed, esc = C.esc;
  var page = document.body.getAttribute("data-page");

  var PAGES = [
    { id: "home", href: "index.html", key: "nav.home" },
    { id: "dynamics", href: "dynamics.html", key: "nav.dynamics" },
    { id: "regions", href: "regions.html", key: "nav.regions" },
    { id: "ai", href: "ai-analysis.html", key: "nav.ai" },
    { id: "about", href: "about.html", key: "nav.about" }
  ];

  var ICONS = {
    logo: '<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false"><circle cx="20" cy="20" r="17" fill="none" stroke="currentColor" stroke-width="3"/><rect x="11" y="21" width="4.5" height="8" rx="1.5" fill="var(--accent)"/><rect x="17.75" y="16" width="4.5" height="13" rx="1.5" fill="var(--accent)"/><rect x="24.5" y="11" width="4.5" height="18" rx="1.5" fill="var(--accent)"/><path d="M30 30l6 6" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/></svg>',
    sun: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></svg>',
    moon: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/></svg>',
    music: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/></svg>',
    burger: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>'
  };

  /* ---------------- Header ---------------- */
  function navLinks() {
    return PAGES.map(function (p) {
      return '<a href="' + p.href + '" data-i18n="' + p.key + '"' + (p.id === page ? ' aria-current="page"' : "") + "></a>";
    }).join("");
  }

  function renderHeader() {
    var host = document.getElementById("site-header");
    if (!host) return;
    var langs = I.langs.map(function (l) {
      return '<button type="button" data-lang-btn="' + l + '" lang="' + l + '" aria-pressed="false">' + I.labels[l] + "</button>";
    }).join("");
    host.outerHTML =
      '<a class="skip" href="#main" data-i18n="a11y.skip"></a>' +
      '<header class="hdr" id="hdr">' +
        '<div class="wrap hdr__in">' +
          '<a class="logo" href="index.html" data-i18n-attr="aria-label:a11y.home">' + ICONS.logo +
            '<span class="logo__text">Qazaq<span class="logo__q">Inflation</span></span></a>' +
          '<nav class="nav" data-i18n-attr="aria-label:a11y.mainNav">' + navLinks() + "</nav>" +
          '<div class="tools">' +
            '<div class="langs" role="group" data-i18n-attr="aria-label:a11y.lang">' + langs + "</div>" +
            '<button type="button" class="icon-btn" id="themeBtn" data-theme-btn></button>' +
            '<button type="button" class="icon-btn ny-btn" id="nyBtn" data-ny-btn></button>' +
            '<span class="audio-slot"><button type="button" class="icon-btn" id="audioBtn" aria-expanded="false" aria-controls="audioPanel" data-i18n-attr="aria-label:audio.open; title:audio.label">' + ICONS.music + "</button>" +
              '<div class="audio-panel" id="audioPanel" hidden></div></span>' +
            '<button type="button" class="icon-btn burger" id="burger" aria-expanded="false" aria-controls="drawer" data-i18n-attr="aria-label:a11y.menuOpen">' + ICONS.burger + "</button>" +
          "</div>" +
        "</div>" +
        '<div class="drawer" id="drawer">' +
          '<nav data-i18n-attr="aria-label:a11y.mobileNav">' + navLinks() + "</nav>" +
          /* на телефоне язык и тема переезжают сюда, чтобы не спорить с пунктами меню */
          '<div class="drawer__tools">' +
            '<div class="langs" role="group" data-i18n-attr="aria-label:a11y.lang">' + langs + "</div>" +
            '<button type="button" class="drawer-theme" data-theme-btn></button>' +
            '<button type="button" class="drawer-theme ny-btn" data-ny-btn></button>' +
          "</div>" +
          '<div class="drawer__audio" id="drawerAudio"></div>' +
        "</div>" +
      "</header>";
  }

  function renderFooter() {
    var host = document.getElementById("site-footer");
    if (!host) return;
    /* Короткий подвал: полные учебные сведения — только на странице «О проекте» */
    host.outerHTML =
      '<footer class="ftr"><div class="ftr__orn" aria-hidden="true"></div>' +
        '<div class="wrap ftr__in">' +
          '<div><p class="ftr__name">QazaqInflation</p><p data-i18n="footer.desc"></p></div>' +
          '<div class="ftr__links">' +
            '<a href="' + D.sources.bns.url + '" rel="noopener" target="_blank" data-i18n="footer.data"></a>' +
            '<a href="about.html" data-i18n="nav.about"></a>' +
          "</div>" +
        "</div>" +
        '<div class="wrap"><div class="ftr__bottom"><p data-i18n="footer.study"></p><p data-i18n="footer.copy"></p></div></div>' +
      "</footer>";
  }

  function updateThemeBtn() {
    var cur = TH.get();
    var name = t(cur === "night" ? "theme.night" : "theme.steppe");
    var icon = cur === "night" ? ICONS.moon : ICONS.sun;
    document.querySelectorAll("[data-theme-btn]").forEach(function (b) {
      /* в header — только значок, в мобильной панели — значок и название темы */
      b.innerHTML = b.id === "themeBtn" ? icon : icon + "<span>" + esc(name) + "</span>";
      b.setAttribute("aria-label", t("theme.toggle", { name: name }));
      b.setAttribute("title", name);
    });
  }

  /* --- Мобильное меню: закрытие по ссылке, Esc, клику вне; фон не прокручивается --- */
  function setupMenu() {
    var hdr = document.getElementById("hdr");
    var burger = document.getElementById("burger");
    var drawer = document.getElementById("drawer");
    if (!hdr || !burger || !drawer) return;

    function setHdrH() { document.documentElement.style.setProperty("--hdr-h", hdr.getBoundingClientRect().height + "px"); }
    function isOpen() { return drawer.classList.contains("is-open"); }
    drawer.inert = true; /* закрытая панель не получает фокус с клавиатуры */
    function open() {
      setHdrH();
      drawer.inert = false;
      drawer.classList.add("is-open");
      document.body.classList.add("menu-open");
      burger.setAttribute("aria-expanded", "true");
      burger.innerHTML = ICONS.close;
      burger.setAttribute("data-i18n-attr", "aria-label:a11y.menuClose");
      burger.setAttribute("aria-label", t("a11y.menuClose"));
      var first = drawer.querySelector("a");
      if (first) first.focus();
    }
    function close(returnFocus) {
      if (!isOpen()) return;
      drawer.classList.remove("is-open");
      drawer.inert = true;
      document.body.classList.remove("menu-open");
      burger.setAttribute("aria-expanded", "false");
      burger.innerHTML = ICONS.burger;
      burger.setAttribute("data-i18n-attr", "aria-label:a11y.menuOpen");
      burger.setAttribute("aria-label", t("a11y.menuOpen"));
      if (returnFocus) burger.focus();
    }
    burger.addEventListener("click", function () { isOpen() ? close(true) : open(); });
    drawer.addEventListener("click", function (e) {
      if (e.target.closest("a")) close(false);
      else if (e.target === drawer) close(true);
    });
    document.addEventListener("keydown", function (e) {
      if (!isOpen()) return;
      if (e.key === "Escape") { close(true); return; }
      if (e.key === "Tab") {
        var items = [].slice.call(hdr.querySelectorAll(".tools button, .drawer a, .drawer button, .drawer input")).filter(function (el) { return el.offsetParent !== null; });
        if (!items.length) return;
        var first = items[0], last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    window.addEventListener("resize", function () { setHdrH(); if (window.innerWidth > 1080) close(false); });

    /* Header уменьшается при прокрутке, но не скрывается */
    var ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        hdr.classList.toggle("is-compact", window.scrollY > 24);
        ticking = false;
      });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    setHdrH();
  }

  function setupControls() {
    document.querySelectorAll("[data-lang-btn]").forEach(function (b) {
      b.addEventListener("click", function () { I.setLang(b.getAttribute("data-lang-btn")); });
    });
    document.querySelectorAll("[data-theme-btn]").forEach(function (b) {
      b.addEventListener("click", function () { TH.toggle(); });
    });
    /* Ссылки указывают на файлы *.html — работают и на file:// (ZIP), и на GitHub Pages */
  }

  /* ---------------- Общие помощники ---------------- */
  function metaHTML(periodText, unitKey) {
    return '<p class="meta"><span><b data-i18n="chart.period"></b>: ' + esc(periodText) + "</span>" +
      '<span><b data-i18n="chart.unit"></b>: <span data-i18n="' + unitKey + '"></span></span>' +
      '<span><b data-i18n="chart.source"></b>: <a href="' + D.sources.bns.url + '" target="_blank" rel="noopener" data-i18n="src.bns"></a></span></p>';
  }
  function changeBadge(delta, digits) {
    if (typeof delta !== "number" || !isFinite(delta)) return "—";
    var d = Math.round(delta * 10) / 10;
    if (d === 0) return '<span class="badge">= ' + esc(t("word.same")) + "</span>";
    var up = d > 0;
    return '<span class="badge ' + (up ? "badge--up" : "badge--down") + '">' + (up ? "▲ " : "▼ ") +
      esc(signed(d, digits == null ? 1 : digits)) + " " + esc(t("unit.pp")) + "</span>";
  }
  function pct(v) { return num(v) + "%"; }

  /* ---------------- Главная ---------------- */
  function initHome() {
    var host = document.getElementById("kpis");
    if (!host) return;
    var k = D.kpi, d = D.derived;
    var cards = [
      { label: "kpi.annual", value: num(k.annual), unit: "%", note: "kpi.annualNote", lead: true },
      { label: "kpi.monthly", value: num(k.monthly), unit: "%", note: "kpi.monthlyNote" },
      { label: "kpi.slowdown", value: num(d.slowdown), unit: t("unit.pp"), note: "kpi.slowdownNote" },
      { label: "kpi.gap", value: num(d.gap), unit: t("unit.pp"), note: "kpi.gapNote" }
    ];
    host.innerHTML = cards.map(function (c) {
      return '<div class="card kpi ' + (c.lead ? "kpi--lead" : "kpi--quiet") + '"><span class="kpi__label" data-i18n="' + c.label + '"></span>' +
        '<span class="kpi__value">' + esc(c.value) + '<span class="kpi__unit">' + (c.unit === "%" ? "" : " ") + esc(c.unit) + "</span></span>" +
        '<span class="kpi__note" data-i18n="' + c.note + '"></span></div>';
    }).join("");
    I.apply(host);
  }

  /* ---------------- Динамика ---------------- */
  var dynMode = "annual";
  function initDynamics() {
    var fig = document.getElementById("dynChart");
    if (!fig) return;
    document.querySelectorAll("[data-dyn-mode]").forEach(function (b) {
      b.addEventListener("click", function () { dynMode = b.getAttribute("data-dyn-mode"); renderDynamics(); });
    });
    renderDynamics();
    renderCats();
    renderContrib();
  }

  /* ---------------- Общее для графиков ---------------- */
  /* Один показатель — один цвет во всех графиках (палитра --c-* в styles.css) */
  var GROUPS = [
    { key: "food", label: "cat.food", long: "cat.food.long", color: "var(--c-food)" },
    { key: "nonfood", label: "cat.nonfood", long: "cat.nonfood.long", color: "var(--c-nonfood)" },
    { key: "services", label: "cat.services", long: "cat.services.long", color: "var(--c-services)" }
  ];
  function group(key) { return GROUPS.filter(function (g) { return g.key === key; })[0]; }
  function arrow(v) { return v > 0 ? '<span class="ar ar--up">▲</span> ' : v < 0 ? '<span class="ar ar--down">▼</span> ' : ""; }
  function spct(v) { return signed(v) + "%"; }
  function round1(v) { return Math.round(v * 10) / 10; }
  function maxBy(list, f) { return list.reduce(function (a, b) { return f(b) > f(a) ? b : a; }); }
  function minBy(list, f) { return list.reduce(function (a, b) { return f(b) < f(a) ? b : a; }); }
  function diffText(v, prev) { var d = round1(v - prev); return (d > 0 ? "▲ " : d < 0 ? "▼ " : "") + signed(d) + " " + t("unit.pp"); }
  function setLegend(id, items) {
    var el = document.getElementById(id);
    if (el) el.innerHTML = items.map(function (s) { return '<li><i class="' + (s.line ? "is-line" : "") + '" style="background:' + s.color + '"></i>' + esc(s.name) + "</li>"; }).join("");
  }
  /* Короткий вывод под графиком; все числа берутся из данных, а не пишутся в тексте */
  function setInsight(id, text) {
    var el = document.getElementById(id);
    if (el) el.innerHTML = "<b>" + esc(t("chart.what")) + "</b> " + esc(text);
  }
  function hTicks(max, step, pos) {
    var out = [];
    for (var v = 0; v <= max + 1e-9; v += step) out.push({ pos: pos(v), label: num(v, step < 1 ? 1 : 0) });
    return out;
  }
  /* Вывод «что подорожало сильнее» для месячных данных — общий для графика и анимации */
  function catsInsight(row) {
    var a = maxBy(GROUPS, function (g) { return row[g.key]; }), b = minBy(GROUPS, function (g) { return row[g.key]; });
    return t("ins.cats", { y: row.year, a: t(a.label), av: signed(row[a.key]), b: t(b.label), bv: signed(row[b.key]) });
  }
  function catsTip(g, row, prev) {
    var rows = [[t("tip.period"), t("tip.nov", { y: row.year })], [t("tip.mom"), pct(row[g.key])]];
    if (prev) rows.push([t("tip.prevNov", { y: prev.year }), pct(prev[g.key])], [t("tip.diff"), diffText(row[g.key], prev[g.key])]);
    return { title: t(g.label), rows: rows };
  }
  window.QI_CHART_TEXT = { groups: GROUPS, setInsight: setInsight, catsInsight: catsInsight, catsTip: catsTip, hTicks: hTicks };

  function renderDynamics() {
    var fig = document.getElementById("dynChart");
    if (!fig) return;
    document.querySelectorAll("[data-dyn-mode]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-dyn-mode") === dynMode));
    });
    var meta = document.getElementById("dynMeta"), table = document.getElementById("dynTable");
    var title = t("dyn.chart." + dynMode);
    document.getElementById("dynTitle").textContent = title;
    var yearHead = '<th scope="col">' + esc(t("dyn.col.year")) + "</th>";
    var head, rows;

    /* Один показатель (вся инфляция). paint(list, val, hi, lo) назначает по данным цвета, подписи и легенду */
    function single(list, key, yLabel, tipKey, paint, tickDigits) {
      var val = function (r) { return r[key]; };
      var hi = maxBy(list, val), lo = minBy(list, val), look = paint(list, val, val(hi), val(lo));
      C.bars(fig, {
        title: title, xLabel: t("ax.year"), yLabel: yLabel,
        categories: list.map(function (r) { return String(r.year); }),
        series: [{ name: t("cat.total"), colors: look.colors, values: list.map(val) }],
        notes: look.notes,
        format: pct, formatTick: function (v) { return num(v, tickDigits) + "%"; },
        tip: function (s, i) {
          var r = list[i], p = list[i - 1];
          var out = [[t("tip.period"), t("tip.nov", { y: r.year })], [t(tipKey), pct(val(r))]];
          if (p) out.push([t("tip.prevNov", { y: p.year }), pct(val(p))], [t("tip.diff"), diffText(val(r), val(p))]);
          return { title: s.name, rows: out };
        }
      });
      setLegend("dynLegend", look.legend);
      head = yearHead + '<th scope="col">' + esc(t("dyn.col.value")) + '</th><th scope="col">' + esc(t("dyn.col.change")) + "</th>";
      rows = list.map(function (r, i) {
        return '<tr><th scope="row">' + r.year + "</th><td>" + esc(num(val(r))) + "</td><td>" + (i ? changeBadge(val(r) - val(list[i - 1])) : "—") + "</td></tr>";
      }).join("");
      return { hi: hi, lo: lo, last: list[list.length - 1], prev: list[list.length - 2] };
    }
    function verb(v) { return t(v < 0 ? "w.fell" : "w.rose"); }
    /* Годовая: максимум — красный, минимум — зелёный, всё между ними — оранжевый */
    function paintLevel(list, val, hi, lo) {
      function is(r, x) { return hi !== lo && val(r) === x; }
      return {
        colors: list.map(function (r) { return is(r, hi) ? "var(--c-high)" : is(r, lo) ? "var(--c-low)" : "var(--c-mid)"; }),
        notes: list.map(function (r) { return is(r, hi) ? t("tag.high") : is(r, lo) ? t("tag.low") : ""; }),
        legend: [{ name: t("lg.max"), color: "var(--c-high)" }, { name: t("lg.mid"), color: "var(--c-mid)" }, { name: t("lg.min"), color: "var(--c-low)" }]
      };
    }
    /* Месячная: первый столбец красный; дальше выше предыдущего — красный, ниже — зелёный, без изменений — цвет предыдущего */
    function paintChange(list, val) {
      var diff = list.map(function (r, i) { return i ? round1(val(r) - val(list[i - 1])) : null; });
      var color = "var(--c-up)";
      return {
        colors: diff.map(function (d) { if (d) color = d > 0 ? "var(--c-up)" : "var(--c-down)"; return color; }),
        notes: diff.map(function (d, i) { return d === null ? "" : d === 0 ? "= " + num(0) + " " + t("unit.pp") : diffText(val(list[i]), val(list[i - 1])); }),
        legend: [{ name: "▲ " + t("lg.rise"), color: "var(--c-up)" }, { name: "▼ " + t("lg.fall"), color: "var(--c-down)" }]
      };
    }

    if (dynMode === "annual") {
      var a = single(D.annualNov, "value", t("ax.yoy"), "tip.yoy", paintLevel, 0);
      var v = a.last.value, pv = a.prev.value;
      setInsight("dynInsight", [
        t("ins.annual.base", { p: a.last.year - 1, y: a.last.year, w: verb(v), v: num(Math.abs(v)), m: num(Math.round(1000 * (1 + v / 100)), 0) }),
        v > 0 && v < pv ? t("ins.annual.slower", { pv: num(pv) }) : v > pv ? t("ins.annual.faster", { pv: num(pv) }) : "",
        t("ins.annual.max", { y: a.hi.year, v: num(a.hi.value) })
      ].filter(Boolean).join(" "));
      meta.innerHTML = metaHTML(t("dyn.period.annual"), "unit.yoy");
    } else if (dynMode === "monthly") {
      var m = single(D.monthlyNov, "total", t("ax.mom"), "tip.mom", paintChange, 1);
      setInsight("dynInsight", t("ins.monthly", {
        y: m.last.year, w: verb(m.last.total), v: num(Math.abs(m.last.total)), ya: m.hi.year, a: num(m.hi.total), b: num(m.lo.total),
        yb: D.monthlyNov.filter(function (r) { return r.total === m.lo.total; }).map(function (r) { return r.year; }).join(", ")
      }) + " " + t("ins.monthly.rule"));
      meta.innerHTML = metaHTML(t("dyn.period.monthly"), "unit.mom");
    } else {
      var mc = D.monthlyNov;
      C.bars(fig, {
        title: title, xLabel: t("ax.year"), yLabel: t("ax.mom"),
        categories: mc.map(function (r) { return String(r.year); }),
        series: GROUPS.map(function (g) { return { name: t(g.label), group: g, color: g.color, values: mc.map(function (r) { return r[g.key]; }) }; }),
        format: pct, formatTick: function (x) { return num(x, 1) + "%"; },
        tip: function (s, i) { return catsTip(s.group, mc[i], mc[i - 1]); }
      });
      setLegend("dynLegend", GROUPS.map(function (g) { return { name: t(g.long), color: g.color }; }));
      setInsight("dynInsight", catsInsight(mc[mc.length - 1]));
      meta.innerHTML = metaHTML(t("dyn.period.monthly"), "unit.mom");
      head = yearHead + GROUPS.map(function (g) { return '<th scope="col">' + esc(t(g.label)) + "</th>"; }).join("");
      rows = mc.map(function (r) {
        return '<tr><th scope="row">' + r.year + "</th>" + GROUPS.map(function (g) { return "<td>" + esc(num(r[g.key])) + "</td>"; }).join("") + "</tr>";
      }).join("");
    }
    table.innerHTML = "<caption>" + esc(t("dyn.tableCaption")) + "</caption><thead><tr>" + head + "</tr></thead><tbody>" + rows + "</tbody>";
    I.apply(meta);
  }

  function renderCats() {
    var host = document.getElementById("catCards");
    if (!host) return;
    var k = D.kpi;
    var max = Math.max.apply(null, GROUPS.map(function (g) { return k[g.key]; }));
    host.innerHTML = GROUPS.map(function (g) {
      var v = k[g.key], prev = k[g.key + "Oct"], delta = round1(v - prev);
      var word = delta < 0 ? t("word.slower") : delta > 0 ? t("word.faster") : t("word.same");
      var tip = C.tipAttr(t(g.label), [[t("tip.period"), "11.2026"], [t("tip.yoy"), pct(v)], [t("tip.prevMonth"), pct(prev)], [t("tip.diff"), diffText(v, prev)]]);
      return '<div class="card kpi kpi--quiet"' + tip + '><span class="kpi__label">' + esc(t(g.long)) + "</span>" +
        '<span class="kpi__value">' + esc(num(v)) + '<span class="kpi__unit">%</span></span>' +
        '<div class="hbar__track" aria-hidden="true"><div class="hbar__fill" style="width:' + (Math.max(0, v) / max * 100).toFixed(1) + "%;background:" + g.color + '"></div></div>' +
        '<span class="kpi__note">' + esc(t("dyn.vsOct", { v: num(prev) })) + " · " + changeBadge(delta) + " " + esc(word) + "</span></div>";
    }).join("");
    var a = maxBy(GROUPS, function (g) { return k[g.key]; }), b = minBy(GROUPS, function (g) { return k[g.key]; });
    setInsight("catInsight", t("ins.groups", { a: t(a.label), av: signed(k[a.key]), b: t(b.label), bv: signed(k[b.key]) }));
    var meta = document.getElementById("catMeta");
    if (meta) { meta.innerHTML = metaHTML("11.2026", "unit.yoy"); I.apply(meta); }
  }

  function renderContrib() {
    var host = document.getElementById("contrib");
    if (!host) return;
    var g = D.contributions.groups;
    var scale = Math.ceil(Math.max.apply(null, g.map(function (x) { return x.contrib; })));
    host.innerHTML = C.hbarAxis(t("ax.group"), hTicks(scale, 1, function (v) { return v / scale * 100; }), t("ax.pp")) + g.map(function (x) {
      var c = group(x.id);
      var tip = C.tipAttr(t(c.label), [[t("tip.period"), "11.2026"], [t("tip.yoy"), pct(x.rate)], [t("tip.contrib"), num(x.contrib, 3) + " " + t("unit.pp")]]);
      return '<li class="hbar"' + tip + '><span class="hbar__name">' + esc(t(c.label)) + '<span class="hbar__tag">' + esc(t("tip.yoy") + ": " + pct(x.rate)) + "</span></span>" +
        '<span class="hbar__track"><span class="hbar__fill" style="width:' + (x.contrib / scale * 100).toFixed(1) + "%;background:" + c.color + '"></span></span>' +
        '<span class="hbar__val">' + esc(num(x.contrib, 3)) + "</span></li>";
    }).join("");
    var top = maxBy(g, function (x) { return x.contrib; });
    setInsight("contribInsight", t("ins.contrib", { a: t(group(top.id).label), v: num(top.contrib, 3), t: num(D.kpi.annual) }));
    var meta = document.getElementById("contribMeta");
    if (meta) {
      meta.innerHTML = '<p class="meta"><span><b data-i18n="chart.period"></b>: 11.2026</span>' +
        '<span><b data-i18n="chart.unit"></b>: <span data-i18n="unit.pp"></span></span>' +
        '<span><b data-i18n="chart.source"></b>: <a href="' + D.sources.bns.url + '" target="_blank" rel="noopener" data-i18n="src.bns"></a></span></p>';
      I.apply(meta);
    }
  }

  /* ---------------- Регионы ---------------- */
  var reg = { year: 2026, sort: "desc", expanded: false, tSort: { key: "y2026", dir: "desc" } };
  var COLLAPSED = 8;

  function regName(r) { return r.name[I.lang] || r.name.ru; }
  function kz() { return D.regionalData[0]; }

  function initRegions() {
    if (!document.getElementById("regBars")) return;
    document.querySelectorAll("[data-reg-year]").forEach(function (b) {
      b.addEventListener("click", function () { reg.year = +b.getAttribute("data-reg-year"); renderRegionChart(); });
    });
    document.querySelectorAll("[data-reg-sort]").forEach(function (b) {
      b.addEventListener("click", function () { reg.sort = b.getAttribute("data-reg-sort"); renderRegionChart(); });
    });
    /* Полная диаграмма и полная таблица не показываются одновременно: раскрытие одного сворачивает другое */
    var tableBox = document.getElementById("regTableBox");
    document.getElementById("regToggle").addEventListener("click", function () {
      reg.expanded = !reg.expanded;
      if (reg.expanded && tableBox) tableBox.open = false;
      renderRegionChart();
    });
    if (tableBox) tableBox.addEventListener("toggle", function () {
      if (tableBox.open && reg.expanded) { reg.expanded = false; renderRegionChart(); }
    });
    var allBtn = document.getElementById("pricesAllBtn");
    if (allBtn) allBtn.addEventListener("click", function () {
      var box = document.getElementById("pricesAll");
      box.hidden = !box.hidden;
      allBtn.setAttribute("aria-expanded", String(!box.hidden));
      allBtn.textContent = t(box.hidden ? "reg.allItems" : "reg.allItemsHide");
    });

    ["fSearch", "fType", "fLevel"].forEach(function (id) {
      var el = document.getElementById(id);
      el.addEventListener(id === "fSearch" ? "input" : "change", renderTable);
    });
    document.getElementById("fReset").addEventListener("click", function () {
      document.getElementById("fSearch").value = "";
      document.getElementById("fType").value = "all";
      document.getElementById("fLevel").value = "all";
      reg.tSort = { key: "y2026", dir: "desc" };
      renderTable();
    });
    document.querySelectorAll("#regTable th[data-sort]").forEach(function (th) {
      th.querySelector("button").addEventListener("click", function () {
        var key = th.getAttribute("data-sort");
        reg.tSort = { key: key, dir: reg.tSort.key === key && reg.tSort.dir === "desc" ? "asc" : (key === "name" && reg.tSort.key !== key ? "asc" : "desc") };
        renderTable();
      });
    });
    document.getElementById("csvBtn").addEventListener("click", downloadCSV);
    document.getElementById("csvShow").addEventListener("click", toggleCSV);
    document.getElementById("csvCopy").addEventListener("click", copyCSV);

    renderRegionChart();
    renderTable();
    renderPrices();
  }

  function renderRegionChart() {
    var y = "y" + reg.year;
    document.querySelectorAll("[data-reg-year]").forEach(function (b) { b.setAttribute("aria-pressed", String(+b.getAttribute("data-reg-year") === reg.year)); });
    document.querySelectorAll("[data-reg-sort]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-reg-sort") === reg.sort)); });

    var list = D.regionalData.slice();
    var collator = new Intl.Collator(I.lang === "kk" ? "kk" : I.lang);
    list.sort(function (a, b) {
      if (reg.sort === "name") {
        if (a.type === "country") return -1;
        if (b.type === "country") return 1;
        return collator.compare(regName(a), regName(b));
      }
      return reg.sort === "desc" ? b[y] - a[y] : a[y] - b[y];
    });
    var regions = list.filter(function (r) { return r.type !== "country"; });
    var maxR = regions.reduce(function (a, b) { return b[y] > a[y] ? b : a; });
    var minR = regions.reduce(function (a, b) { return b[y] < a[y] ? b : a; });
    var kzv = kz()[y];
    var scaleMax = Math.ceil(Math.max.apply(null, list.map(function (r) { return r[y]; })) + 1);
    var shown = reg.expanded ? list : list.slice(0, COLLAPSED);

    document.getElementById("regChartTitle").textContent = t("reg.chart", { y: reg.year });
    document.getElementById("regRef").textContent = t("reg.refLine", { v: num(kzv) });
    /* Норма на сайте — среднее по Казахстану за выбранный год: то же правило, что в фильтре и таблице */
    setLegend("regLegend", [
      { name: t("lg.above", { v: num(kzv) }), color: "var(--c-high)" },
      { name: t("lg.equal", { v: num(kzv) }), color: "var(--c-edge)" },
      { name: t("lg.below", { v: num(kzv) }), color: "var(--c-low)" }
    ]);
    var pos = function (v) { return v / scaleMax * 100; };
    document.getElementById("regBars").innerHTML = C.hbarAxis(t("ax.region"), hTicks(scaleMax, 5, pos), t("ax.unit")) + shown.map(function (r) {
      var country = r.type === "country", hi = !country && r[y] === maxR[y], lo = !country && r[y] === minR[y];
      var cls = "hbar" + (country ? " is-country" : "") + (r[y] > kzv ? " is-above" : r[y] < kzv ? " is-below" : " is-equal");
      var tag = hi ? t("tag.high") : lo ? t("tag.low") : "";
      var tip = [[t("tip.period"), t("tip.nov", { y: reg.year })], [t("tip.yoy"), pct(r[y])]];
      var prev = r["y" + (reg.year - 1)];
      if (typeof prev === "number") tip.push([t("tip.prevYear"), pct(prev)], [t("tip.diff"), diffText(r[y], prev)]);
      if (!country) tip.push([t("tip.kz"), pct(kzv)]);
      return '<li class="' + cls + '"' + C.tipAttr(regName(r), tip) + '><span class="hbar__name">' + esc(regName(r)) + (tag ? '<span class="hbar__tag">' + esc(tag) + "</span>" : "") + "</span>" +
        '<span class="hbar__track"><span class="hbar__fill" style="width:' + pos(r[y]).toFixed(1) + '%"></span>' +
        '<span class="hbar__ref" style="left:' + pos(kzv).toFixed(1) + '%"></span></span>' +
        '<span class="hbar__val">' + esc(num(r[y])) + "%</span></li>";
    }).join("");
    var tied = function (v) { return regions.filter(function (r) { return r[y] === v; }).map(regName).join(", "); };
    setInsight("regInsight", t("ins.reg", { a: tied(maxR[y]), av: signed(maxR[y]), b: tied(minR[y]), bv: signed(minR[y]) }));
    var tg = document.getElementById("regToggle");
    tg.setAttribute("aria-expanded", String(reg.expanded));
    tg.textContent = reg.expanded ? t("reg.collapse") : t("reg.showAll");

    var above = regions.filter(function (r) { return r[y] > kzv; }).length;
    document.getElementById("regStats").innerHTML =
      stat("reg.max", num(maxR[y]) + "%", regions.filter(function (r) { return r[y] === maxR[y]; }).map(regName).join(", ")) +
      stat("reg.min", num(minR[y]) + "%", regions.filter(function (r) { return r[y] === minR[y]; }).map(regName).join(", ")) +
      stat("reg.gap", num(Math.round((maxR[y] - minR[y]) * 10) / 10) + " " + t("unit.pp"), num(maxR[y]) + " − " + num(minR[y]));
    /* «выше среднего» — небольшая подпись, а не отдельная крупная карточка */
    var note = document.getElementById("regAbove");
    if (note) note.textContent = t("reg.aboveNote", { a: above, n: regions.length, v: num(kzv), y: reg.year });
    var meta = document.getElementById("regMeta");
    meta.innerHTML = metaHTML("11." + reg.year, "unit.yoy");
    I.apply(meta);
  }
  function stat(labelKey, value, note) {
    return '<div class="card kpi"><span class="kpi__label">' + esc(t(labelKey)) + '</span><span class="kpi__value">' + esc(value) + '</span><span class="kpi__note">' + esc(note) + "</span></div>";
  }

  function filteredRows() {
    var q = document.getElementById("fSearch").value.trim().toLowerCase();
    var type = document.getElementById("fType").value;
    var level = document.getElementById("fLevel").value;
    var kzv = kz().y2026;
    var rows = D.regionalData.filter(function (r) {
      if (type !== "all" && r.type !== type) return false;
      if (level !== "all" && r.type === "country") return false;
      if (level === "above" && !(r.y2026 > kzv)) return false;
      if (level === "below" && r.y2026 > kzv) return false;
      if (q) {
        var hay = [r.name.ru, r.name.kk, r.name.en].join(" ").toLowerCase();
        if (hay.indexOf(q) < 0) return false;
      }
      return true;
    }).map(function (r) {
      return { r: r, name: regName(r), y2024: r.y2024, y2025: r.y2025, y2026: r.y2026,
        change: Math.round((r.y2026 - r.y2025) * 10) / 10, vsKz: Math.round((r.y2026 - kzv) * 10) / 10 };
    });
    var s = reg.tSort, collator = new Intl.Collator(I.lang);
    rows.sort(function (a, b) {
      var cmp = s.key === "name" ? collator.compare(a.name, b.name) : a[s.key] - b[s.key];
      return s.dir === "asc" ? cmp : -cmp;
    });
    return rows;
  }

  function renderTable() {
    var rows = filteredRows();
    var body = document.getElementById("regBody");
    document.querySelectorAll("#regTable th[data-sort]").forEach(function (th) {
      if (th.getAttribute("data-sort") === reg.tSort.key) th.setAttribute("aria-sort", reg.tSort.dir === "asc" ? "ascending" : "descending");
      else th.removeAttribute("aria-sort");
    });
    if (!rows.length) {
      body.innerHTML = '<tr><td colspan="6" class="empty">' + esc(t("reg.empty")) + "</td></tr>";
    } else {
      body.innerHTML = rows.map(function (x) {
        var ch = x.change, vs = x.vsKz;
        return '<tr class="' + (x.r.type === "country" ? "is-country" : "") + '"><th scope="row" style="font-weight:inherit">' + esc(x.name) + "</th>" +
          "<td>" + esc(num(x.y2024)) + "</td><td>" + esc(num(x.y2025)) + "</td><td><strong>" + esc(num(x.y2026)) + "</strong></td>" +
          '<td class="chg">' + arrow(ch) + esc(signed(ch)) + "</td>" +
          '<td class="chg">' + (x.r.type === "country" ? "—" : (arrow(vs) || "= ") + esc(signed(vs))) + "</td></tr>";
      }).join("");
    }
    var regCount = rows.filter(function (x) { return x.r.type !== "country"; }).length;
    document.getElementById("regCount").textContent = t("reg.shown", { n: regCount, total: D.derived.regionCount });
    var box = document.getElementById("csvBox");
    if (!box.hidden) document.getElementById("csvText").value = buildCSV();
  }

  function buildCSV() {
    var sep = I.lang === "en" ? "," : ";";
    var dec = function (v) { var s = (Math.round(v * 10) / 10).toFixed(1); return I.lang === "en" ? s : s.replace(".", ","); };
    var q = function (s) { s = String(s); return /[",;\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
    var head = [t("reg.col.name"), "2024", "2025", "2026", t("reg.col.change"), t("reg.col.vsKz")];
    var lines = [head.map(q).join(sep)];
    filteredRows().forEach(function (x) {
      lines.push([q(x.name), dec(x.y2024), dec(x.y2025), dec(x.y2026), dec(x.change), x.r.type === "country" ? "" : dec(x.vsKz)].join(sep));
    });
    lines.push("");
    lines.push(q(t("chart.source") + ": " + t("src.bns")));
    return lines.join("\r\n");
  }
  function downloadCSV() {
    var csv = buildCSV();
    try {
      var blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url; a.download = "qazaqinflation_regions_" + I.lang + ".csv";
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
    } catch (e) { /* скачивание недоступно — остаётся текстовый вариант */ }
    var box = document.getElementById("csvBox");
    if (box.hidden) toggleCSV();
  }
  function toggleCSV() {
    var box = document.getElementById("csvBox"), btn = document.getElementById("csvShow");
    box.hidden = !box.hidden;
    btn.setAttribute("aria-expanded", String(!box.hidden));
    btn.textContent = box.hidden ? t("reg.csvShow") : t("reg.csvHide");
    if (!box.hidden) document.getElementById("csvText").value = buildCSV();
  }
  function copyCSV() {
    var ta = document.getElementById("csvText"), btn = document.getElementById("csvCopy");
    var done = function () { btn.textContent = t("reg.csvCopied"); setTimeout(function () { btn.textContent = t("reg.csvCopy"); }, 1600); };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(ta.value).then(done, function () { ta.select(); });
      else { ta.select(); document.execCommand("copy"); done(); }
    } catch (e) { ta.select(); }
  }

  /* Цены: «подорожало больше всего» (5 позиций), «подешевело» (отрицательные), остальное — по кнопке.
     Все три списка в одном масштабе, чтобы длины полос были сравнимы. */
  var TOP_UP = 5;
  function renderPrices() {
    var host = document.getElementById("pricesUp");
    if (!host) return;
    var items = D.contributions.items.slice().sort(function (a, b) { return b.rate - a.rate; });
    var min = Math.min(0, Math.min.apply(null, items.map(function (x) { return x.rate; })));
    var max = Math.max.apply(null, items.map(function (x) { return x.rate; }));
    var range = max - min, zero = -min / range * 100;
    function rows(list) {
      return C.hbarAxis(t("ax.item"), hTicks(max, 10, function (v) { return zero + v / range * 100; }), t("ax.unit")) + list.map(function (x) {
        var w = Math.abs(x.rate) / range * 100;
        var left = x.rate >= 0 ? zero : zero - w;
        var name = x.name[I.lang] || x.name.ru;
        var tip = C.tipAttr(name, [[t("tip.period"), "11.2026"], [t("tip.change"), spct(x.rate)], [t(group(x.group).label), t(x.rate < 0 ? "lg.down" : "lg.up")]]);
        return '<li class="hbar"' + tip + '><span class="hbar__name">' + esc(name) + "</span>" +
          '<span class="hbar__track"><span class="hbar__fill ' + (x.rate < 0 ? "is-neg" : "is-pos") + '" style="left:' + left.toFixed(1) + "%;width:" + w.toFixed(1) + '%"></span>' +
          '<span class="hbar__ref" style="left:' + zero.toFixed(1) + '%"></span></span>' +
          '<span class="hbar__val">' + arrow(x.rate) + esc(spct(x.rate)) + "</span></li>";
      }).join("");
    }
    setLegend("pricesLegend", [{ name: "▲ " + t("lg.up"), color: "var(--c-up)" }, { name: "▼ " + t("lg.down"), color: "var(--c-down)" }]);
    var first = items[0], last = items[items.length - 1];
    setInsight("pricesInsight", t("ins.prices", { a: first.name[I.lang] || first.name.ru, av: signed(first.rate), b: last.name[I.lang] || last.name.ru, bv: signed(last.rate) }));
    var up = items.filter(function (x) { return x.rate > 0; });
    host.innerHTML = rows(up.slice(0, TOP_UP));
    document.getElementById("pricesDown").innerHTML = rows(items.filter(function (x) { return x.rate < 0; }));
    document.getElementById("pricesRest").innerHTML = rows(up.slice(TOP_UP));
    var allBtn = document.getElementById("pricesAllBtn");
    if (allBtn) allBtn.textContent = t(document.getElementById("pricesAll").hidden ? "reg.allItems" : "reg.allItemsHide");
    var meta = document.getElementById("pricesMeta");
    if (meta) { meta.innerHTML = metaHTML("11.2026", "unit.yoy"); I.apply(meta); }
  }

  /* ---------------- Вкладки (ARIA tabs): AI-аналитик / объяснение терминов ---------------- */
  function initTabs() {
    Array.prototype.forEach.call(document.querySelectorAll('[role="tablist"]'), function (list) {
      var tabs = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]'));
      function select(tab, focus) {
        tabs.forEach(function (b) {
          var on = b === tab;
          b.setAttribute("aria-selected", on ? "true" : "false");
          b.tabIndex = on ? 0 : -1;
          var panel = document.getElementById(b.getAttribute("aria-controls"));
          if (panel) panel.hidden = !on;
        });
        if (focus) tab.focus();
      }
      tabs.forEach(function (b, i) {
        b.addEventListener("click", function () { select(b, false); });
        b.addEventListener("keydown", function (e) {
          var j = null;
          if (e.key === "ArrowRight") j = (i + 1) % tabs.length;
          else if (e.key === "ArrowLeft") j = (i - 1 + tabs.length) % tabs.length;
          else if (e.key === "Home") j = 0;
          else if (e.key === "End") j = tabs.length - 1;
          if (j === null) return;
          e.preventDefault();
          select(tabs[j], true);
        });
      });
    });
  }

  /* ---------------- Запуск ---------------- */
  renderHeader();
  renderFooter();
  I.apply();
  updateThemeBtn();
  setupMenu();
  setupControls();
  initHome();
  initDynamics();
  initRegions();
  initTabs();
  /* Модули этапа 5 — каждый проверяет, есть ли его блок на текущей странице */
  [window.QI_NEWYEAR, window.QI_PRICES, window.QI_MEDIA, window.QI_GALLERY, window.QI_AGENT, window.QI_CHAT, window.QI_CALC].forEach(function (m) {
    if (!m) return;
    try { m.init(); } catch (e) { if (window.console) console.error("QazaqInflation module error:", e); }
  });

  /* Содержимое страниц создаётся скриптом, поэтому переход по якорю (regions.html#newyear) повторяется после отрисовки */
  if (location.hash.length > 1) {
    var target = document.getElementById(location.hash.slice(1));
    if (target) requestAnimationFrame(function () { target.scrollIntoView({ behavior: "instant", block: "start" }); });
  }

  document.addEventListener("langchange", function () {
    updateThemeBtn();
    initHome();
    if (document.getElementById("dynChart")) { renderDynamics(); renderCats(); renderContrib(); }
    if (document.getElementById("regBars")) { renderRegionChart(); renderTable(); renderPrices();
      var b = document.getElementById("csvShow"), box = document.getElementById("csvBox");
      b.textContent = box.hidden ? t("reg.csvShow") : t("reg.csvHide");
    }
  });
  document.addEventListener("themechange", function () {
    updateThemeBtn();
    if (document.getElementById("dynChart")) renderDynamics();
  });
})();
