/* QazaqInflation — новогоднее оформление 2027: снег, гирлянда, колпак на логотипе, иней.
   Подключается в <head>: сразу ставит data-newyear="on|off" на <html>, чтобы оформление не мигало.
   Выбор хранится в localStorage (qi_newyear). При первом посещении режим включён.
   Все украшения не принимают клики (pointer-events: none) и описаны в css/newyear.css. */
(function () {
  "use strict";
  var KEY = "qi_newyear", SEEN = "qi_ny_seen";
  var root = document.documentElement;
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* без сохранения */ } }
  function on() { return root.getAttribute("data-newyear") === "on"; }
  root.setAttribute("data-newyear", lsGet(KEY) === "off" ? "off" : "on");
  if (!lsGet(SEEN)) root.setAttribute("data-ny-first", ""); // первое посещение: огни гирлянды загораются по очереди

  var FLAKE = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M12 2.5v19M3.8 7.25l16.4 9.5M20.2 7.25l-16.4 9.5"/><path d="M9.6 4.4L12 6.6l2.4-2.2M9.6 19.6l2.4-2.2 2.4 2.2M3.6 10.3l3.1-.9-.8-3.1M20.4 13.7l-3.1.9.8 3.1M5.9 17.7l.8-3.1-3.1-.9M18.1 6.3l-.8 3.1 3.1.9"/></svg>';
  var HAT = '<svg viewBox="0 0 32 24" aria-hidden="true" focusable="false">' +
    '<path d="M5 18C6 8 13 2 20 3.2c4 .7 6.6 3.6 8 7.6-2.6-1.4-4.6-1.5-6-.6 1.6 2.2 2.6 4.8 3 7.8z" fill="#D32F2F"/>' +
    '<path d="M22 10.2c1.6 2.2 2.6 4.8 3 7.8h-4c.4-3-.2-5.6-1.6-7.4z" fill="#A81E1E"/>' +
    '<rect x="2.5" y="16.2" width="25" height="5.6" rx="2.8" fill="#FFFDF8"/><circle cx="28.3" cy="11.8" r="2.9" fill="#FFFDF8"/></svg>';

  /* ---------------- Снег (canvas) ----------------
     Три слоя глубины: дальние снежинки мелкие, медленные и бледные, ближние — крупнее, быстрее и ярче.
     Холст лежит под содержимым страницы, поэтому снег не закрывает текст и кнопки. */
  var snow = { cv: null, ctx: null, list: [], raf: 0, w: 0, h: 0, last: 0, mx: -999, my: -999, wind: 0, stop: 0 };
  function reduced() { try { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function flake(anywhere) {
    var layer = Math.random(), z = layer < 0.5 ? 0.35 : layer < 0.85 ? 0.65 : 1; // глубина
    return {
      x: rnd(0, snow.w), y: anywhere ? rnd(0, snow.h) : -12, z: z,
      r: rnd(1, 1.9) * (0.7 + z * 1.5), v: rnd(16, 26) * (0.5 + z), sway: rnd(8, 26) * z, f: rnd(0.25, 0.7), ph: rnd(0, 6.28),
      a: 0.3 + z * 0.55, star: z === 1 && Math.random() < 0.45, rot: rnd(0, 1), vr: rnd(-0.5, 0.5), dx: 0, dy: 0
    };
  }
  function resize() {
    if (!snow.cv) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    snow.w = root.clientWidth; snow.h = window.innerHeight;
    snow.cv.width = Math.round(snow.w * dpr); snow.cv.height = Math.round(snow.h * dpr);
    snow.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = Math.round(Math.min(120, Math.max(26, snow.w * snow.h / 12000)));
    while (snow.list.length < n) snow.list.push(flake(true));
    snow.list.length = n;
    if (reduced()) draw(0);
  }
  function draw(dt) {
    var c = snow.ctx, night = root.getAttribute("data-theme") === "night", now = snow.last / 1000;
    c.clearRect(0, 0, snow.w, snow.h);
    c.lineCap = "round";
    snow.list.forEach(function (p, i) {
      if (dt) {
        var x = p.x + p.dx, ddx = x - snow.mx, ddy = p.y + p.dy - snow.my, d2 = ddx * ddx + ddy * ddy;
        if (d2 < 14400 && d2 > 1) { var d = Math.sqrt(d2), k = (1 - d / 120) * 46 * p.z * dt; p.dx += ddx / d * k; p.dy += ddy / d * k; }
        p.dx *= 1 - 0.9 * dt; p.dy *= 1 - 0.9 * dt;
        p.y += p.v * dt; p.x += (Math.sin(now * p.f + p.ph) * p.sway + snow.wind * p.z) * dt; p.rot += p.vr * dt;
        if (p.y > snow.h + 12) snow.list[i] = p = flake(false);
        if (p.x < -14) p.x = snow.w + 12; else if (p.x > snow.w + 14) p.x = -12;
      }
      var px = p.x + p.dx, py = p.y + p.dy;
      if (p.star) {
        c.strokeStyle = night ? "rgba(226,238,250," + p.a + ")" : "rgba(118,158,178," + p.a + ")";
        c.lineWidth = 1.1; c.beginPath();
        for (var j = 0; j < 3; j++) {
          var an = p.rot + j * Math.PI / 3, R = p.r * 1.9, ca = Math.cos(an) * R, sa = Math.sin(an) * R;
          c.moveTo(px - ca, py - sa); c.lineTo(px + ca, py + sa);
        }
        c.stroke();
      } else {
        c.fillStyle = night ? "rgba(232,241,250," + p.a * 0.85 + ")" : "rgba(255,255,255," + Math.min(1, p.a + 0.2) + ")";
        c.beginPath(); c.arc(px, py, p.r, 0, 6.283); c.fill();
        if (!night) { c.strokeStyle = "rgba(118,158,178," + p.a * 0.75 + ")"; c.lineWidth = 0.8; c.stroke(); } // контур: белое видно на светлом фоне
      }
    });
  }
  function frame(ts) {
    snow.raf = 0;
    if (document.hidden || !snow.cv) return;
    var dt = Math.min(0.05, (ts - snow.last) / 1000 || 0.016);
    snow.last = ts; snow.wind = Math.sin(ts / 9000) * 9;
    draw(dt);
    snow.raf = requestAnimationFrame(frame);
  }
  function run() { if (!snow.raf && snow.cv && !reduced() && !document.hidden) { snow.last = performance.now(); snow.raf = requestAnimationFrame(frame); } }
  function startSnow() {
    clearTimeout(snow.stop);
    if (!snow.cv) {
      snow.cv = document.createElement("canvas");
      snow.cv.className = "ny-snow"; snow.cv.setAttribute("aria-hidden", "true");
      snow.ctx = snow.cv.getContext("2d");
      if (!snow.ctx) { snow.cv = null; return; }
      document.body.insertBefore(snow.cv, document.body.firstChild);
      resize();
    }
    run();
  }
  function stopSnow() { // сначала плавное исчезновение (CSS), затем холст удаляется и анимация останавливается
    clearTimeout(snow.stop);
    snow.stop = setTimeout(function () {
      if (on()) return;
      cancelAnimationFrame(snow.raf); snow.raf = 0;
      if (snow.cv) snow.cv.remove();
      snow.cv = null; snow.list = [];
    }, 700);
  }

  /* ---------------- Гирлянда ---------------- */
  var garland = null, garlandW = 0;
  function renderGarland() {
    if (!garland) return;
    var w = root.clientWidth;
    if (w === garlandW) return;
    garlandW = w;
    var n = Math.max(2, Math.round(w / 190)), step = w / n, wire = "M0 3", bulbs = "", k = 0;
    for (var i = 0; i < n; i++) {
      var x0 = i * step, dip = 24;
      wire += " Q" + (x0 + step / 2).toFixed(1) + " " + dip + " " + (x0 + step).toFixed(1) + " 3";
      [0.14, 0.32, 0.5, 0.68, 0.86].forEach(function (q) {
        var x = x0 + step * q, y = (1 - q) * (1 - q) * 3 + 2 * q * (1 - q) * dip + q * q * 3; // точка на дуге провода
        bulbs += '<g class="ny-bulb" style="--i:' + (k++) + '" transform="translate(' + x.toFixed(1) + " " + y.toFixed(1) + ')">' +
          '<circle class="ny-bulb__glow" cy="7" r="9"/><rect x="-1.6" y="0" width="3.2" height="3.4" rx=".8" class="ny-bulb__cap"/>' +
          '<path class="ny-bulb__glass" d="M0 12.5c-2.6-1.7-3.6-3.8-3.6-5.6A3.6 3.6 0 0 1 0 3.2a3.6 3.6 0 0 1 3.6 3.7c0 1.8-1 3.9-3.6 5.6z"/></g>';
      });
    }
    garland.innerHTML = '<svg width="' + w + '" height="36" viewBox="0 0 ' + w + ' 36" focusable="false"><path class="ny-wire" d="' + wire + '"/>' + bulbs + "</svg>";
  }

  /* ---------------- Кнопка ---------------- */
  function updateBtns() {
    var I = window.QI_I18N; if (!I) return;
    var label = I.t(on() ? "ny.btn.on" : "ny.btn.off");
    document.querySelectorAll("[data-ny-btn]").forEach(function (b) {
      b.innerHTML = b.id === "nyBtn" ? FLAKE : FLAKE + "<span>" + I.t("ny.btn") + "</span>";
      b.setAttribute("aria-pressed", String(on())); b.setAttribute("aria-label", label); b.setAttribute("title", label);
    });
  }
  function set(value) {
    root.setAttribute("data-newyear", value ? "on" : "off");
    lsSet(KEY, value ? "on" : "off");
    updateBtns();
    if (value) startSnow(); else stopSnow();
    document.dispatchEvent(new CustomEvent("newyearchange", { detail: { on: !!value } }));
  }

  function init() {
    var I = window.QI_I18N;
    I.extend({
      ru: { "ny.btn": "Новый год", "ny.btn.on": "Новогоднее оформление включено. Нажмите, чтобы выключить", "ny.btn.off": "Новогоднее оформление выключено. Нажмите, чтобы включить", "ny.greet": "С наступающим 2027 годом!" },
      kk: { "ny.btn": "Жаңа жыл", "ny.btn.on": "Жаңа жылдық безендіру қосулы. Өшіру үшін басыңыз", "ny.btn.off": "Жаңа жылдық безендіру өшірулі. Қосу үшін басыңыз", "ny.greet": "Келе жатқан 2027 жыл құтты болсын!" },
      en: { "ny.btn": "New Year", "ny.btn.on": "New Year decorations are on. Press to turn off", "ny.btn.off": "New Year decorations are off. Press to turn on", "ny.greet": "Happy New Year 2027!" }
    });
    var hdr = document.getElementById("hdr"), logo = document.querySelector(".logo");
    if (logo) { var hat = document.createElement("span"); hat.className = "ny-hat"; hat.innerHTML = HAT; logo.appendChild(hat); }
    if (hdr) {
      garland = document.createElement("div");
      garland.className = "ny-garland"; garland.setAttribute("aria-hidden", "true");
      hdr.insertAdjacentElement("afterend", garland);
      renderGarland();
    }
    var h1 = document.getElementById("heroTitle"); // короткое поздравление только на главной
    if (h1) {
      var g = document.createElement("p");
      g.className = "ny-greet"; g.innerHTML = FLAKE + '<span data-i18n="ny.greet"></span>';
      h1.insertAdjacentElement("beforebegin", g); I.apply(g);
    }
    updateBtns();
    document.querySelectorAll("[data-ny-btn]").forEach(function (b) { b.addEventListener("click", function () { set(!on()); }); });
    document.addEventListener("langchange", updateBtns);
    document.addEventListener("themechange", function () { if (snow.cv && reduced()) draw(0); });
    document.addEventListener("visibilitychange", run);
    window.addEventListener("resize", function () { resize(); renderGarland(); });
    window.addEventListener("pointermove", function (e) { if (e.pointerType !== "touch") { snow.mx = e.clientX; snow.my = e.clientY; } }, { passive: true });
    if (on()) startSnow();
    lsSet(SEEN, "1");
  }

  window.QI_NEWYEAR = { init: init, set: set, on: on };
})();
