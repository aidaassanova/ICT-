/* QazaqInflation — собственные SVG-графики без библиотек.
   bars(): столбцы (одна или несколько серий), line(): линия с точками.
   Цвета берутся из CSS-переменных, поэтому графики меняются вместе с темой.
   Размер — по реальному размеру контейнера (ResizeObserver). */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function niceStep(range, count) {
    var raw = range / Math.max(count, 1);
    var pow = Math.pow(10, Math.floor(Math.log10(raw)));
    var n = raw / pow;
    var step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10;
    return step * pow;
  }

  function scaleY(values, H, top, bottom) {
    var max = Math.max.apply(null, values.concat([0]));
    var min = Math.min.apply(null, values.concat([0]));
    var step = niceStep((max - min) || 1, H < 260 ? 3 : 4);
    var yMax = Math.ceil(max / step) * step;
    var yMin = Math.floor(min / step) * step;
    if (yMax === max) yMax += step * 0.5;
    var h = H - top - bottom;
    var y = function (v) { return top + h - (v - yMin) / (yMax - yMin) * h; };
    var ticks = [];
    for (var v = yMin; v <= yMax + 1e-9; v += step) ticks.push(Math.round(v * 100) / 100);
    return { y: y, ticks: ticks };
  }

  function frame(el, cfg, W, H, m, sc) {
    var fmtTick = cfg.formatTick || function (v) { return String(v); };
    var out = "";
    sc.ticks.forEach(function (tk) {
      var yy = sc.y(tk);
      out += '<line class="gridline" x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + yy + '" y2="' + yy + '"/>';
      out += '<text x="' + (m.l - 8) + '" y="' + (yy + 4) + '" text-anchor="end">' + esc(fmtTick(tk)) + "</text>";
    });
    out += '<line class="axis" x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + sc.y(0) + '" y2="' + sc.y(0) + '"/>';
    return out;
  }

  function svgOpen(cfg, W, H) {
    return '<svg xmlns="' + NS + '" viewBox="0 0 ' + W + " " + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="' + esc(cfg.title || "") + '"><title>' + esc(cfg.title || "") + "</title>";
  }

  function drawBars(el) {
    var cfg = el.__qiChart, W = el.clientWidth, H = el.clientHeight;
    if (!cfg || W < 40 || H < 40) return;
    var m = { t: 28, r: 12, b: 34, l: 42 };
    var all = [];
    cfg.series.forEach(function (s) { all = all.concat(s.values); });
    var sc = scaleY(all, H, m.t, m.b);
    var fmt = cfg.format || function (v) { return String(v); };
    var cats = cfg.categories, nS = cfg.series.length;
    var band = (W - m.l - m.r) / cats.length;
    var groupW = Math.min(band * (nS > 1 ? 0.82 : 0.56), nS > 1 ? 54 * nS : 120);
    var bw = groupW / nS;
    var showLabels = bw >= (W < 520 ? 26 : 22);
    var out = svgOpen(cfg, W, H) + frame(el, cfg, W, H, m, sc);
    cats.forEach(function (c, i) {
      var gx = m.l + band * i + (band - groupW) / 2;
      cfg.series.forEach(function (s, j) {
        var v = s.values[i];
        if (typeof v !== "number") return;
        var x = gx + bw * j + (nS > 1 ? 2 : 0);
        var w = Math.max(2, bw - (nS > 1 ? 4 : 0));
        var y0 = sc.y(0), y1 = sc.y(v);
        var top = Math.min(y0, y1), h = Math.max(1, Math.abs(y0 - y1));
        var r = Math.min(6, w / 3);
        out += '<rect class="bar" x="' + x + '" y="' + top + '" width="' + w + '" height="' + h + '" rx="' + r + '" fill="' + s.color + '"><title>' + esc(s.name + ", " + c + ": " + fmt(v)) + "</title></rect>";
        if (showLabels) {
          out += '<text class="v-label" x="' + (x + w / 2) + '" y="' + (v >= 0 ? top - 7 : top + h + 16) + '" text-anchor="middle">' + esc(fmt(v)) + "</text>";
        }
      });
      out += '<text x="' + (m.l + band * i + band / 2) + '" y="' + (H - m.b + 22) + '" text-anchor="middle">' + esc(c) + "</text>";
    });
    el.innerHTML = out + "</svg>";
  }

  function drawLine(el) {
    var cfg = el.__qiChart, W = el.clientWidth, H = el.clientHeight;
    if (!cfg || W < 40 || H < 40) return;
    var m = { t: 32, r: 24, b: 34, l: 42 };
    var all = [];
    cfg.series.forEach(function (s) { all = all.concat(s.values); });
    var sc = scaleY(all, H, m.t, m.b);
    var fmt = cfg.format || function (v) { return String(v); };
    var cats = cfg.categories;
    var step = (W - m.l - m.r) / Math.max(cats.length - 1, 1);
    var pad = Math.min(28, step * 0.3);
    var xs = cats.map(function (c, i) { return m.l + pad + (W - m.l - m.r - 2 * pad) * (cats.length > 1 ? i / (cats.length - 1) : 0.5); });
    var out = svgOpen(cfg, W, H) + frame(el, cfg, W, H, m, sc);
    cats.forEach(function (c, i) {
      out += '<text x="' + xs[i] + '" y="' + (H - m.b + 22) + '" text-anchor="middle">' + esc(c) + "</text>";
    });
    cfg.series.forEach(function (s) {
      var d = s.values.map(function (v, i) { return (i ? "L" : "M") + xs[i] + " " + sc.y(v); }).join(" ");
      out += '<path class="line" d="' + d + '" stroke="' + s.color + '"/>';
      s.values.forEach(function (v, i) {
        out += '<circle class="pt" cx="' + xs[i] + '" cy="' + sc.y(v) + '" r="6" fill="' + s.color + '" stroke="var(--surface)" stroke-width="2"><title>' + esc(s.name + ", " + cats[i] + ": " + fmt(v)) + "</title></circle>";
        out += '<text class="v-label" x="' + xs[i] + '" y="' + (sc.y(v) - 13) + '" text-anchor="middle">' + esc(fmt(v)) + "</text>";
      });
    });
    el.innerHTML = out + "</svg>";
  }

  var observer = typeof ResizeObserver === "function" ? new ResizeObserver(function (entries) {
    entries.forEach(function (e) { if (e.target.__qiDraw) e.target.__qiDraw(e.target); });
  }) : null;

  function mount(el, cfg, drawFn) {
    el.__qiChart = cfg;
    el.__qiDraw = drawFn;
    if (observer && !el.__qiObserved) { observer.observe(el); el.__qiObserved = true; }
    else if (!observer && !el.__qiObserved) {
      window.addEventListener("resize", function () { drawFn(el); });
      el.__qiObserved = true;
    }
    drawFn(el);
  }

  window.QI_CHARTS = {
    bars: function (el, cfg) { mount(el, cfg, drawBars); },
    line: function (el, cfg) { mount(el, cfg, drawLine); },
    esc: esc
  };
})();
