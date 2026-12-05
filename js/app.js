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

  function renderDynamics() {
    var fig = document.getElementById("dynChart");
    if (!fig) return;
    document.querySelectorAll("[data-dyn-mode]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-dyn-mode") === dynMode));
    });
    var title = document.getElementById("dynTitle"), legend = document.getElementById("dynLegend");
    var meta = document.getElementById("dynMeta"), table = document.getElementById("dynTable");
    var rows = "", head = "", cfg;

    if (dynMode === "annual") {
      var a = D.annualNov;
      cfg = { title: t("dyn.chart.annual"), categories: a.map(function (r) { return String(r.year); }),
        series: [{ name: t("cat.total"), color: "var(--chart-1)", values: a.map(function (r) { return r.value; }) }],
        format: pct, formatTick: function (v) { return num(v, 0); } };
      C.bars(fig, cfg);
      title.textContent = t("dyn.chart.annual");
      legend.innerHTML = "";
      meta.innerHTML = metaHTML(t("dyn.period.annual"), "unit.yoy");
      head = "<th scope=\"col\">" + esc(t("dyn.col.year")) + "</th><th scope=\"col\">" + esc(t("dyn.col.value")) + "</th><th scope=\"col\">" + esc(t("dyn.col.change")) + "</th>";
      rows = a.map(function (r, i) {
        return "<tr><th scope=\"row\">" + r.year + "</th><td>" + esc(num(r.value)) + "</td><td>" + (i ? changeBadge(r.value - a[i - 1].value) : "—") + "</td></tr>";
      }).join("");
    } else if (dynMode === "monthly") {
      var m = D.monthlyNov;
      cfg = { title: t("dyn.chart.monthly"), categories: m.map(function (r) { return String(r.year); }),
        series: [{ name: t("cat.total"), color: "var(--chart-1)", values: m.map(function (r) { return r.total; }) }],
        format: pct, formatTick: function (v) { return num(v, 1); } };
      C.line(fig, cfg);
      title.textContent = t("dyn.chart.monthly");
      legend.innerHTML = "";
      meta.innerHTML = metaHTML(t("dyn.period.monthly"), "unit.mom");
      head = "<th scope=\"col\">" + esc(t("dyn.col.year")) + "</th><th scope=\"col\">" + esc(t("dyn.col.value")) + "</th><th scope=\"col\">" + esc(t("dyn.col.change")) + "</th>";
      rows = m.map(function (r, i) {
        return "<tr><th scope=\"row\">" + r.year + "</th><td>" + esc(num(r.total)) + "</td><td>" + (i ? changeBadge(r.total - m[i - 1].total) : "—") + "</td></tr>";
      }).join("");
    } else {
      var mc = D.monthlyNov;
      var series = [
        { key: "food", name: t("cat.food"), color: "var(--chart-1)" },
        { key: "nonfood", name: t("cat.nonfood"), color: "var(--chart-2)" },
        { key: "services", name: t("cat.services"), color: "var(--chart-3)" }
      ];
      series.forEach(function (s) { s.values = mc.map(function (r) { return r[s.key]; }); });
      cfg = { title: t("dyn.chart.cats"), categories: mc.map(function (r) { return String(r.year); }), series: series,
        format: pct, formatTick: function (v) { return num(v, 1); } };
      C.bars(fig, cfg);
      title.textContent = t("dyn.chart.cats");
      legend.innerHTML = series.map(function (s) { return '<li><i style="background:' + s.color + '"></i>' + esc(s.name) + "</li>"; }).join("");
      meta.innerHTML = metaHTML(t("dyn.period.monthly"), "unit.mom");
      head = "<th scope=\"col\">" + esc(t("dyn.col.year")) + "</th>" + series.map(function (s) { return "<th scope=\"col\">" + esc(s.name) + "</th>"; }).join("");
      rows = mc.map(function (r) {
        return "<tr><th scope=\"row\">" + r.year + "</th>" + series.map(function (s) { return "<td>" + esc(num(r[s.key])) + "</td>"; }).join("") + "</tr>";
      }).join("");
    }
    table.innerHTML = "<caption>" + esc(t("dyn.tableCaption")) + "</caption><thead><tr>" + head + "</tr></thead><tbody>" + rows + "</tbody>";
    I.apply(meta);
  }

  function renderCats() {
    var host = document.getElementById("catCards");
    if (!host) return;
    var k = D.kpi;
    var items = [
      { key: "cat.food", v: k.food, prev: k.foodOct, color: "var(--chart-1)" },
      { key: "cat.nonfood", v: k.nonfood, prev: k.nonfoodOct, color: "var(--chart-2)" },
      { key: "cat.services", v: k.services, prev: k.servicesOct, color: "var(--chart-3)" }
    ];
    var max = Math.max(k.food, k.nonfood, k.services);
    host.innerHTML = items.map(function (c) {
      var delta = Math.round((c.v - c.prev) * 10) / 10;
      var word = delta < 0 ? t("word.slower") : delta > 0 ? t("word.faster") : t("word.same");
      return '<div class="card kpi kpi--quiet"><span class="kpi__label">' + esc(t(c.key)) + "</span>" +
        '<span class="kpi__value">' + esc(num(c.v)) + '<span class="kpi__unit">%</span></span>' +
        '<div class="hbar__track" aria-hidden="true"><div class="hbar__fill" style="width:' + (c.v / max * 100).toFixed(1) + "%;background:" + c.color + '"></div></div>' +
        '<span class="kpi__note">' + esc(t("dyn.vsOct", { v: num(c.prev) })) + " · " + changeBadge(delta) + " " + esc(word) + "</span></div>";
    }).join("");
    var meta = document.getElementById("catMeta");
    if (meta) { meta.innerHTML = metaHTML("11.2026", "unit.yoy"); I.apply(meta); }
  }

  function renderContrib() {
    var host = document.getElementById("contrib");
    if (!host) return;
    var g = D.contributions.groups;
    var names = { food: "cat.food", nonfood: "cat.nonfood", services: "cat.services" };
    var max = Math.max.apply(null, g.map(function (x) { return x.contrib; }));
    host.innerHTML = g.map(function (x) {
      return '<li class="hbar"><span class="hbar__name">' + esc(t(names[x.id])) + '<span class="hbar__tag">' + esc(num(x.rate)) + "%</span></span>" +
        '<span class="hbar__track"><span class="hbar__fill" style="width:' + (x.contrib / max * 100).toFixed(1) + '%"></span></span>' +
        '<span class="hbar__val">' + esc(num(x.contrib, 3)) + "</span></li>";
    }).join("");
    /* Это учебная расчётная оценка: публикация БНС указана только как источник темпов роста, не весов */
    var meta = document.getElementById("contribMeta");
    if (meta) {
      meta.innerHTML = '<p class="meta"><span><b data-i18n="chart.period"></b>: 11.2026</span>' +
        '<span><b data-i18n="chart.unit"></b>: <span data-i18n="unit.pp"></span></span>' +
        '<span><b data-i18n="dyn.calc"></b>: <span data-i18n="dyn.contribSrc"></span></span></p>';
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
    document.getElementById("regBars").innerHTML = shown.map(function (r) {
      var cls = "hbar" + (r.type === "country" ? " is-country" : "") + (r[y] === maxR[y] && r.type !== "country" ? " is-max" : "") + (r[y] === minR[y] && r.type !== "country" ? " is-min" : "");
      var tag = r[y] === maxR[y] && r.type !== "country" ? "▲ " + t("reg.max") : r[y] === minR[y] && r.type !== "country" ? "▼ " + t("reg.min") : "";
      return '<li class="' + cls + '"><span class="hbar__name">' + esc(regName(r)) + (tag ? '<span class="hbar__tag">' + esc(tag) + "</span>" : "") + "</span>" +
        '<span class="hbar__track"><span class="hbar__fill" style="width:' + (r[y] / scaleMax * 100).toFixed(1) + '%"></span>' +
        '<span class="hbar__ref" style="left:' + (kzv / scaleMax * 100).toFixed(1) + '%"></span></span>' +
        '<span class="hbar__val">' + esc(num(r[y])) + "%</span></li>";
    }).join("");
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
          '<td class="chg ' + (ch < 0 ? "chg--down" : ch > 0 ? "chg--up" : "") + '">' + (ch < 0 ? "▼ " : ch > 0 ? "▲ " : "") + esc(signed(ch)) + "</td>" +
          '<td class="chg ' + (vs < 0 ? "chg--down" : vs > 0 ? "chg--up" : "") + '">' + (x.r.type === "country" ? "—" : (vs < 0 ? "▼ " : vs > 0 ? "▲ " : "= ") + esc(signed(vs))) + "</td></tr>";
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
      return list.map(function (x) {
        var w = Math.abs(x.rate) / range * 100;
        var left = x.rate >= 0 ? zero : zero - w;
        return '<li class="hbar"><span class="hbar__name">' + esc(x.name[I.lang] || x.name.ru) + "</span>" +
          '<span class="hbar__track"><span class="hbar__fill' + (x.rate < 0 ? " is-neg" : "") + '" style="left:' + left.toFixed(1) + "%;width:" + w.toFixed(1) + '%"></span>' +
          '<span class="hbar__ref" style="left:' + zero.toFixed(1) + '%"></span></span>' +
          '<span class="hbar__val">' + (x.rate < 0 ? "▼ " : "▲ ") + esc(num(x.rate)) + "%</span></li>";
      }).join("");
    }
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
  [window.QI_MEDIA, window.QI_GALLERY, window.QI_AGENT, window.QI_CHAT, window.QI_CALC].forEach(function (m) {
    if (!m) return;
    try { m.init(); } catch (e) { if (window.console) console.error("QazaqInflation module error:", e); }
  });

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
