/* QazaqInflation — собственные SVG-графики без библиотек.
   bars(): столбцы (одна или несколько серий), line(): линия с точками.
   На узком экране столбцы с несколькими сериями ложатся горизонтально — так они не становятся слишком узкими.
   Цвета берутся из CSS-переменных (--c-*), поэтому графики меняются вместе с темой.
   Размер — по реальному размеру контейнера (ResizeObserver).
   Подсказка: любой элемент с data-tip (наведение, нажатие, фокус с клавиатуры). */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var NARROW = 560;

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function isNum(v) { return typeof v === "number" && isFinite(v); }

  /* ---------- Подсказка ---------- */
  var tipEl = null, tipHost = null;

  /* Строка атрибута data-tip: заголовок и пары «подпись — значение» */
  function tipAttr(title, rows) {
    return ' data-tip="' + esc(title + rows.map(function (r) { return "\n" + r[0] + "\t" + r[1]; }).join("")) + '"';
  }
  function tipLabel(title, rows) {
    return title + ". " + rows.map(function (r) { return r[0] + ": " + r[1]; }).join(". ");
  }
  function hideTip() {
    if (tipEl) tipEl.hidden = true;
    tipHost = null;
  }
  function placeTip(x, y) {
    var w = tipEl.offsetWidth, h = tipEl.offsetHeight, vw = document.documentElement.clientWidth;
    var left = Math.max(8, Math.min(x - w / 2, vw - w - 8));
    var top = y - h - 14;
    if (top < 80) top = y + 20; /* не заходить под закреплённый header */
    tipEl.style.left = left + "px";
    tipEl.style.top = top + "px";
    /* столбец ушёл под header или за край экрана — подсказку не показываем */
    tipEl.style.visibility = y < 60 || y > document.documentElement.clientHeight ? "hidden" : "visible";
  }
  function showTip(host, x, y) {
    if (!tipEl) {
      tipEl = document.createElement("div");
      tipEl.className = "tip";
      tipEl.setAttribute("aria-hidden", "true"); /* тот же текст есть в aria-label столбца и в таблице значений */
      document.body.appendChild(tipEl);
    }
    if (host !== tipHost) {
      tipHost = host;
      tipEl.textContent = "";
      host.getAttribute("data-tip").split("\n").forEach(function (line, i) {
        var p = line.split("\t"), row = document.createElement("div");
        if (i === 0) { row.className = "tip__title"; row.textContent = line; }
        else {
          row.className = "tip__row";
          var a = document.createElement("span"), b = document.createElement("b");
          a.textContent = p[0]; b.textContent = p[1];
          row.appendChild(a); row.appendChild(b);
        }
        tipEl.appendChild(row);
      });
    }
    tipEl.hidden = false;
    placeTip(x, y);
  }
  function tipAtElement(host) {
    var box = (host.querySelector(".bar, .pt, .hbar__track") || host).getBoundingClientRect();
    showTip(host, box.left + box.width / 2, box.top);
  }
  function hostOf(e) { return e.target && e.target.closest ? e.target.closest("[data-tip]") : null; }

  document.addEventListener("pointermove", function (e) {
    if (e.pointerType !== "mouse") return;
    var host = hostOf(e);
    if (host) showTip(host, e.clientX, e.clientY);
    else if (tipHost) hideTip();
  });
  document.addEventListener("click", function (e) {
    var host = hostOf(e);
    if (host) tipAtElement(host); else hideTip();
  });
  document.addEventListener("focusin", function (e) {
    var host = hostOf(e);
    if (host) tipAtElement(host); else hideTip();
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") hideTip(); });
  document.addEventListener("langchange", hideTip);
  window.addEventListener("scroll", function () {
    if (!tipHost) return;
    /* Tab сам прокручивает страницу к столбцу — тогда подсказка едет за ним, а не исчезает */
    if (tipHost === document.activeElement) tipAtElement(tipHost); else hideTip();
  }, { passive: true });

  /* ---------- Шкала и рамка ---------- */
  function niceStep(range, count) {
    var raw = range / Math.max(count, 1);
    var pow = Math.pow(10, Math.floor(Math.log10(raw)));
    var n = raw / pow;
    var step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10;
    return step * pow;
  }

  function scaleY(values, H, top, bottom) {
    var nums = values.filter(isNum);
    var max = Math.max.apply(null, nums.concat([0]));
    var min = Math.min.apply(null, nums.concat([0]));
    var step = niceStep((max - min) || 1, 3);
    var yMax = Math.ceil(max / step) * step;
    var yMin = Math.floor(min / step) * step;
    if (yMax === max) yMax += step * 0.5;
    if (min < 0 && yMin === min) yMin -= step * 0.5;
    var h = H - top - bottom;
    var y = function (v) { return top + h - (v - yMin) / (yMax - yMin) * h; };
    var ticks = [];
    for (var v = Math.ceil(yMin / step) * step; v <= yMax + 1e-9; v += step) ticks.push(Math.round(v * 100) / 100);
    return { y: y, ticks: ticks };
  }

  function frame(cfg, W, H, m, sc) {
    var fmtTick = cfg.formatTick || String;
    var out = '<text class="ax-title" x="0" y="14">' + esc(cfg.yLabel || "") + "</text>" +
      '<text class="ax-title" x="' + (m.l + (W - m.l - m.r) / 2) + '" y="' + (H - 6) + '" text-anchor="middle">' + esc(cfg.xLabel || "") + "</text>";
    sc.ticks.forEach(function (tk) {
      var yy = sc.y(tk);
      if (tk !== 0) out += '<line class="gridline" x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + yy + '" y2="' + yy + '"/>';
      out += '<text x="' + (m.l - 8) + '" y="' + (yy + 4) + '" text-anchor="end">' + esc(fmtTick(tk)) + "</text>";
    });
    return out + '<line class="axis" x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + sc.y(0) + '" y2="' + sc.y(0) + '"/>';
  }

  function svgOpen(cfg, W, H) {
    return '<svg xmlns="' + NS + '" viewBox="0 0 ' + W + " " + H + '" width="' + W + '" height="' + H + '" role="group" aria-label="' + esc(cfg.title || "") + '">';
  }

  /* Столбец/точка вместе с прозрачной областью наведения, которая больше самой фигуры */
  function mark(cfg, s, i, hit, inner) {
    var info = cfg.tip ? cfg.tip(s, i) : { title: s.name, rows: [[cfg.categories[i], cfg.format(s.values[i])]] };
    return '<g class="mark" tabindex="0" role="img" aria-label="' + esc(tipLabel(info.title, info.rows)) + '"' + tipAttr(info.title, info.rows) + ">" +
      '<rect class="hit" x="' + hit.x + '" y="' + hit.y + '" width="' + hit.w + '" height="' + hit.h + '"/>' + inner + "</g>";
  }

  /* Прямоугольник, скруглённый только со стороны значения; dir: up | down | right | left */
  function barPath(x, y, w, h, dir) {
    var r = Math.min(4, w / 2, h / 2);
    var c = { up: [r, r, 0, 0], down: [0, 0, r, r], right: [0, r, r, 0], left: [r, 0, 0, r] }[dir];
    return "M" + (x + c[0]) + " " + y + "H" + (x + w - c[1]) + "Q" + (x + w) + " " + y + " " + (x + w) + " " + (y + c[1]) +
      "V" + (y + h - c[2]) + "Q" + (x + w) + " " + (y + h) + " " + (x + w - c[2]) + " " + (y + h) +
      "H" + (x + c[3]) + "Q" + x + " " + (y + h) + " " + x + " " + (y + h - c[3]) +
      "V" + (y + c[0]) + "Q" + x + " " + y + " " + (x + c[0]) + " " + y + "Z";
  }

  function allValues(cfg) {
    return cfg.series.reduce(function (acc, s) { return acc.concat(s.values); }, []);
  }

  /* У столбца может быть свой цвет (series.colors), иначе — общий цвет ряда */
  function colorOf(s, i) { return (s.colors && s.colors[i]) || s.color; }

  /* ---------- Вертикальные столбцы ---------- */
  function drawBars(el) {
    var cfg = el.__qiChart;
    if (!cfg) return;
    if (cfg.series.length > 1 && el.clientWidth < NARROW) { drawBarsNarrow(el, cfg); return; }
    el.style.height = "";
    var W = el.clientWidth, H = el.clientHeight;
    if (W < 40 || H < 40) return;
    var m = { t: 44, r: 8, b: 52, l: 46 };
    var sc = scaleY(allValues(cfg), H, m.t, m.b);
    var cats = cfg.categories, nS = cfg.series.length;
    var band = (W - m.l - m.r) / cats.length;
    el.classList.toggle("fig--tight", band < 48); /* узкий экран: подписи мельче, чтобы годы не сливались */
    var groupW = nS > 1 ? Math.min(band * 0.8, 52 * nS) : Math.min(band * 0.56, 96);
    var bw = groupW / nS;
    var out = svgOpen(cfg, W, H) + frame(cfg, W, H, m, sc);
    cats.forEach(function (c, i) {
      var gx = m.l + band * i + (band - groupW) / 2;
      cfg.series.forEach(function (s, j) {
        var v = s.values[i], slot = gx + bw * j, cx = slot + bw / 2;
        var hit = { x: nS > 1 ? slot : m.l + band * i, y: m.t, w: nS > 1 ? bw : band, h: H - m.t - m.b };
        if (!isNum(v)) {
          out += '<text x="' + cx + '" y="' + (sc.y(0) - 8) + '" text-anchor="middle">—</text>';
          return;
        }
        var y0 = sc.y(0), y1 = sc.y(v), top = Math.min(y0, y1), h = Math.max(2, Math.abs(y0 - y1));
        var gap = nS > 1 ? 2 : 0, note = cfg.notes && cfg.notes[i];
        if (note && note.length * 7.8 > band) note = note.charAt(0); // узкий экран: остаётся стрелка ▲ или ▼, вывод словами — под графиком
        var inner = '<path class="bar" d="' + barPath(slot + gap, top, bw - 2 * gap, h, v < 0 ? "down" : "up") + '" fill="' + colorOf(s, i) + '"/>' +
          '<text class="v-label" x="' + cx + '" y="' + (v < 0 ? top + h + 17 : top - 8) + '" text-anchor="middle">' + esc(cfg.format(v)) + "</text>" +
          (note ? '<text class="v-note" x="' + cx + '" y="' + (v < 0 ? top + h + 34 : top - 27) + '" text-anchor="middle">' + esc(note) + "</text>" : "");
        out += mark(cfg, s, i, hit, inner);
      });
      out += '<text class="ax-cat" x="' + (m.l + band * i + band / 2) + '" y="' + (H - m.b + 20) + '" text-anchor="middle">' + esc(c) + "</text>";
    });
    el.innerHTML = out + "</svg>";
  }

  /* ---------- Те же столбцы на телефоне: горизонтально, по годам ---------- */
  function drawBarsNarrow(el, cfg) {
    var W = el.clientWidth;
    if (W < 40) return;
    var rowH = 26, headH = 26, padY = 12, top = 28, labelW = 56;
    var groupH = headH + rowH * cfg.series.length + padY;
    var H = top + groupH * cfg.categories.length;
    el.style.height = H + "px";
    var nums = allValues(cfg).filter(isNum);
    var max = Math.max.apply(null, nums.concat([0])), min = Math.min.apply(null, nums.concat([0]));
    var padL = min < 0 ? labelW : 0;
    var k = (W - labelW - padL) / ((max - min) || 1), x0 = padL - min * k;
    var out = svgOpen(cfg, W, H) + '<text class="ax-title" x="0" y="14">' + esc(cfg.yLabel || "") + "</text>";
    cfg.categories.forEach(function (c, i) {
      var gy = top + groupH * i;
      out += '<text class="ax-cat" x="0" y="' + (gy + 17) + '">' + esc(c) + "</text>";
      cfg.series.forEach(function (s, j) {
        var v = s.values[i], y = gy + headH + rowH * j;
        if (!isNum(v)) { out += '<text x="' + (x0 + 6) + '" y="' + (y + 16) + '">—</text>'; return; }
        var w = Math.max(2, Math.abs(v) * k);
        out += mark(cfg, s, i, { x: 0, y: y, w: W, h: rowH },
          '<path class="bar" d="' + barPath(v < 0 ? x0 - w : x0, y + 2, w, rowH - 4, v < 0 ? "left" : "right") + '" fill="' + colorOf(s, i) + '"/>' +
          '<text class="v-label" x="' + (v < 0 ? x0 - w - 6 : x0 + w + 6) + '" y="' + (y + 18) + '" text-anchor="' + (v < 0 ? "end" : "start") + '">' + esc(cfg.format(v)) + "</text>");
      });
      out += '<line class="axis" x1="' + x0 + '" x2="' + x0 + '" y1="' + (gy + headH) + '" y2="' + (gy + headH + rowH * cfg.series.length) + '"/>';
    });
    el.innerHTML = out + "</svg>";
  }

  /* ---------- Линия ---------- */
  function drawLine(el) {
    var cfg = el.__qiChart;
    if (!cfg) return;
    el.style.height = "";
    var W = el.clientWidth, H = el.clientHeight;
    if (W < 40 || H < 40) return;
    var m = { t: 44, r: 8, b: 52, l: 46 };
    var sc = scaleY(allValues(cfg), H, m.t, m.b);
    var cats = cfg.categories, band = (W - m.l - m.r) / cats.length;
    var xs = cats.map(function (c, i) { return m.l + band * (i + 0.5); });
    var out = svgOpen(cfg, W, H) + frame(cfg, W, H, m, sc);
    cats.forEach(function (c, i) {
      out += '<text class="ax-cat" x="' + xs[i] + '" y="' + (H - m.b + 20) + '" text-anchor="middle">' + esc(c) + "</text>";
    });
    cfg.series.forEach(function (s) {
      var pen = "M";
      var d = s.values.map(function (v, i) {
        if (!isNum(v)) { pen = "M"; return ""; } /* нет данных — разрыв линии, а не ноль */
        var p = pen + xs[i] + " " + sc.y(v); pen = "L"; return p;
      }).join(" ");
      out += '<path class="line" d="' + d + '" stroke="' + s.color + '"/>';
      s.values.forEach(function (v, i) {
        if (!isNum(v)) { out += '<text x="' + xs[i] + '" y="' + (sc.y(0) - 8) + '" text-anchor="middle">—</text>'; return; }
        out += mark(cfg, s, i, { x: xs[i] - band / 2, y: m.t, w: band, h: H - m.t - m.b },
          '<circle class="pt" cx="' + xs[i] + '" cy="' + sc.y(v) + '" r="7" fill="' + s.color + '"/>' +
          '<text class="v-label" x="' + xs[i] + '" y="' + (sc.y(v) - 15) + '" text-anchor="middle">' + esc(cfg.format(v)) + "</text>");
      });
    });
    el.innerHTML = out + "</svg>";
  }

  var observer = typeof ResizeObserver === "function" ? new ResizeObserver(function (entries) {
    entries.forEach(function (e) {
      var el = e.target;
      /* перерисовка только при изменении ширины: высоту на телефоне график задаёт сам */
      if (el.__qiDraw && el.clientWidth !== el.__qiWidth) redraw(el);
    });
  }) : null;

  function redraw(el) {
    el.__qiWidth = el.clientWidth;
    hideTip();
    el.__qiDraw(el);
  }

  function mount(el, cfg, drawFn) {
    cfg.format = cfg.format || String;
    el.__qiChart = cfg;
    el.__qiDraw = drawFn;
    if (!el.__qiObserved) {
      if (observer) observer.observe(el);
      else window.addEventListener("resize", function () { redraw(el); });
      el.__qiObserved = true;
    }
    redraw(el);
  }

  /* ---------- Шкала над горизонтальными полосами: где 0%, 5%, 10% … ---------- */
  function hbarAxis(nameText, ticks, unit) {
    return '<li class="hbar hbar--axis" aria-hidden="true"><span class="hbar__name">' + esc(nameText) + '</span><span class="hbar__track">' +
      ticks.map(function (k) { return '<span class="hbar__tick" style="left:' + k.pos.toFixed(1) + '%">' + esc(k.label) + "</span>"; }).join("") +
      '</span><span class="hbar__val">' + esc(unit) + "</span></li>";
  }

  window.QI_CHARTS = {
    bars: function (el, cfg) { mount(el, cfg, drawBars); },
    line: function (el, cfg) { mount(el, cfg, drawLine); },
    hbarAxis: hbarAxis,
    tipAttr: tipAttr,
    esc: esc
  };
})();
