/* QazaqInflation — мультимедиа:
   1) фоновая AI-музыка (Stable Audio: основной трек ~13 с и праздничный ~30 с, бесконечный цикл loop) — только по кнопке:
      воспроизведение, пауза, звук вкл/выкл, громкость, индикатор состояния.
      Громкость и «без звука» хранятся в localStorage; факт воспроизведения и позиция —
      в sessionStorage (только в пределах текущей вкладки), поэтому при новом открытии сайта
      музыка сама не включается, а при переходе между разделами продолжает играть с того же места;
   2) анимация категорий на странице «Динамика» (▶ / ⏸, ползунок года, prefers-reduced-motion). */
(function () {
  "use strict";
  var I = window.QI_I18N, D = window.QI_DATA;
  var t = I.t, num = I.num;

  I.extend({
    ru: {
      "audio.open": "Фоновая AI-музыка: открыть плеер",
      "audio.play": "Воспроизвести",
      "audio.playLabel": "Воспроизвести фоновую музыку",
      "audio.pause": "Пауза",
      "audio.pauseLabel": "Поставить фоновую музыку на паузу",
      "audio.mute": "Выключить звук",
      "audio.unmute": "Включить звук",
      "audio.volume": "Громкость",
      "audio.stateOff": "Остановлено",
      "audio.statePaused": "Пауза",
      "audio.stateOn": "Играет · трек повторяется по кругу",
      "audio.stateMuted": "Играет без звука",
      "audio.stateLoading": "Загрузка…",
      "audio.stateResume": "Музыка играла на предыдущей странице. Нажмите ▶, чтобы продолжить.",
      "audio.missing": "Не удалось загрузить файл композиции.",
      "audio.blocked": "Браузер не разрешил воспроизведение. Нажмите ▶ ещё раз.",
      "audio.credit": "Фоновая AI-композиция создана с помощью Stable Audio",
      "anim.title": "Как цены на продукты, товары и услуги менялись по годам",
      "anim.play": "▶ Воспроизвести",
      "anim.pause": "⏸ Пауза",
      "anim.replay": "↺ Сначала",
      "anim.year": "Год анимации",
      "anim.hint": "Нажмите «Воспроизвести» или выберите год ползунком."
    },
    kk: {
      "audio.open": "Фондық AI-музыка: ойнатқышты ашу",
      "audio.play": "Ойнату",
      "audio.playLabel": "Фондық музыканы ойнату",
      "audio.pause": "Кідірту",
      "audio.pauseLabel": "Фондық музыканы кідірту",
      "audio.mute": "Дыбысты өшіру",
      "audio.unmute": "Дыбысты қосу",
      "audio.volume": "Дыбыс деңгейі",
      "audio.stateOff": "Тоқтатылды",
      "audio.statePaused": "Кідіртілді",
      "audio.stateOn": "Ойнап тұр · трек қайталанады",
      "audio.stateMuted": "Дыбыссыз ойнап тұр",
      "audio.stateLoading": "Жүктелуде…",
      "audio.stateResume": "Музыка алдыңғы бетте ойнап тұрды. Жалғастыру үшін ▶ басыңыз.",
      "audio.missing": "Композиция файлын жүктеу мүмкін болмады.",
      "audio.blocked": "Браузер ойнатуға рұқсат бермеді. ▶ батырмасын қайта басыңыз.",
      "audio.credit": "Фондық AI-композиция Stable Audio көмегімен жасалды",
      "anim.title": "Азық-түлік, тауарлар мен қызметтер бағасы жылдар бойынша қалай өзгерді",
      "anim.play": "▶ Ойнату",
      "anim.pause": "⏸ Кідірту",
      "anim.replay": "↺ Басынан",
      "anim.year": "Анимация жылы",
      "anim.hint": "«Ойнату» батырмасын басыңыз немесе жүгірткімен жылды таңдаңыз."
    },
    en: {
      "audio.open": "Background AI music: open player",
      "audio.play": "Play",
      "audio.playLabel": "Play background music",
      "audio.pause": "Pause",
      "audio.pauseLabel": "Pause background music",
      "audio.mute": "Mute",
      "audio.unmute": "Unmute",
      "audio.volume": "Volume",
      "audio.stateOff": "Stopped",
      "audio.statePaused": "Paused",
      "audio.stateOn": "Playing · the track loops",
      "audio.stateMuted": "Playing muted",
      "audio.stateLoading": "Loading…",
      "audio.stateResume": "Music was playing on the previous page. Press ▶ to continue.",
      "audio.missing": "The track file could not be loaded.",
      "audio.blocked": "The browser did not allow playback. Press ▶ again.",
      "audio.credit": "The background AI composition was created using Stable Audio",
      "anim.title": "How prices of food, goods and services changed year by year",
      "anim.play": "▶ Play",
      "anim.pause": "⏸ Pause",
      "anim.replay": "↺ Restart",
      "anim.year": "Animation year",
      "anim.hint": "Press Play or pick a year with the slider."
    }
  });

  /* Локальный файл проекта: относительный путь работает и локально, и на GitHub Pages / Netlify */
  var TRACKS = { usual: "assets/audio/inflation-ambient.mp3", newyear: "assets/audio/newyear-festive.mp3" };
  /* В новогоднем режиме играет праздничный трек, в обычном — основной */
  function audioSrc() { return window.QI_NEWYEAR && window.QI_NEWYEAR.on() ? TRACKS.newyear : TRACKS.usual; }
  var VOL_KEY = "qi_volume", MUTE_KEY = "qi_muted", SESSION_KEY = "qi_audio";
  var DEFAULT_VOL = 0.22;

  var ICON = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="6.5" y="5" width="4" height="14" rx="1" fill="currentColor"/><rect x="13.5" y="5" width="4" height="14" rx="1" fill="currentColor"/></svg>',
    vol: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
    muted: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>'
  };

  var audio = null;
  var state = "off"; // off | paused | loading | on | resume | missing | blocked

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* без сохранения */ } }
  function ssGet() { try { return JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null"); } catch (e) { return null; } }
  function ssSet(o) { try { sessionStorage.setItem(SESSION_KEY, JSON.stringify(o)); } catch (e) { /* без сохранения */ } }

  function storedVolume() {
    var v = parseFloat(lsGet(VOL_KEY));
    return isFinite(v) && v >= 0 && v <= 1 ? v : DEFAULT_VOL;
  }
  function storedMuted() { return lsGet(MUTE_KEY) === "1"; }

  function controlsHTML(id) {
    var v = Math.round(storedVolume() * 100);
    return '<div class="audio-ctl" data-audio-ctl>' +
      '<div class="audio-ctl__head"><p class="audio-ctl__title" data-i18n="audio.label"></p>' +
        '<span class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span></div>' +
      '<div class="audio-ctl__row">' +
        '<button type="button" class="audio-btn audio-btn--main" data-audio-play data-i18n-attr="aria-label:audio.playLabel; title:audio.play">' + ICON.play + "</button>" +
        '<button type="button" class="audio-btn" data-audio-pause data-i18n-attr="aria-label:audio.pauseLabel; title:audio.pause">' + ICON.pause + "</button>" +
        '<button type="button" class="audio-btn audio-btn--mute" data-audio-mute>' + ICON.vol.replace("<svg ", '<svg class="i-vol" ') + ICON.muted.replace("<svg ", '<svg class="i-muted" ') + "</button>" +
        '<label class="audio-ctl__vol" for="' + id + 'Vol"><span class="sr-only" data-i18n="audio.volume"></span>' +
          '<input type="range" min="0" max="100" step="5" value="' + v + '" data-audio-vol id="' + id + 'Vol">' +
        "</label>" +
        '<output class="audio-ctl__pct" data-audio-pct for="' + id + 'Vol">' + v + "%</output>" +
      "</div>" +
      '<p class="audio-ctl__state" data-audio-state role="status"></p>' +
      '<p class="audio-ctl__credit" data-i18n="audio.credit"></p>' +
    "</div>";
  }

  var leaving = false; // при уходе со страницы браузер сам ставит звук на паузу — это не пауза пользователя
  function save() {
    if (!audio || leaving) return;
    ssSet({ on: state === "on", t: audio.currentTime || 0 });
  }

  function ensureAudio() {
    if (audio) return audio;
    audio = new Audio();
    audio.preload = "auto";
    audio.loop = true; // бесшовный повтор короткого трека
    audio.volume = storedVolume();
    audio.muted = storedMuted();
    audio.addEventListener("playing", function () { state = "on"; sync(); save(); });
    audio.addEventListener("pause", function () {
      if (state === "missing" || state === "blocked" || state === "resume") return;
      state = "paused"; sync(); save();
    });
    audio.addEventListener("error", function () { state = "missing"; sync(); });
    audio.addEventListener("timeupdate", save);
    audio.src = audioSrc();
    return audio;
  }

  function play() {
    var a = ensureAudio();
    if (state === "on") return;
    if (state === "missing") { a.src = audioSrc(); a.load(); }
    state = "loading"; sync();
    var p = a.play();
    if (p && p.catch) p.catch(function (err) {
      if (state === "missing") return;
      state = err && err.name === "NotAllowedError" ? "blocked" : "missing";
      sync();
    });
  }

  /* Смена трека вместе с новогодним режимом; если музыка играла, она продолжает играть */
  function switchTrack() {
    if (!audio) return;
    var was = state === "on" || state === "loading";
    state = "off"; audio.src = audioSrc();
    if (was) play(); else { ssSet({ on: false, t: 0 }); sync(); }
  }

  function pause() {
    if (!audio) return;
    if (state === "resume" || state === "blocked") { state = "paused"; ssSet({ on: false, t: audio.currentTime || 0 }); sync(); return; }
    audio.pause();
  }

  function toggleMute() {
    var m = !storedMuted();
    lsSet(MUTE_KEY, m ? "1" : "0");
    if (audio) audio.muted = m;
    sync();
  }

  function setVolume(v) {
    var vol = Math.max(0, Math.min(1, v / 100));
    if (audio) audio.volume = vol;
    lsSet(VOL_KEY, String(vol));
    document.querySelectorAll("[data-audio-vol]").forEach(function (r) { if (+r.value !== v) r.value = v; });
    document.querySelectorAll("[data-audio-pct]").forEach(function (o) { o.textContent = v + "%"; });
  }

  function sync() {
    var playing = state === "on", muted = storedMuted();
    document.querySelectorAll("[data-audio-play]").forEach(function (b) { b.classList.toggle("is-active", playing); });
    document.querySelectorAll("[data-audio-pause]").forEach(function (b) { b.classList.toggle("is-active", state === "paused"); });
    document.querySelectorAll("[data-audio-mute]").forEach(function (b) {
      b.setAttribute("aria-label", t(muted ? "audio.unmute" : "audio.mute"));
      b.setAttribute("title", t(muted ? "audio.unmute" : "audio.mute"));
      b.classList.toggle("is-active", muted);
    });
    var key = {
      off: "audio.stateOff", paused: "audio.statePaused", loading: "audio.stateLoading",
      on: muted ? "audio.stateMuted" : "audio.stateOn", resume: "audio.stateResume",
      missing: "audio.missing", blocked: "audio.blocked"
    }[state];
    document.querySelectorAll("[data-audio-state]").forEach(function (p) {
      p.textContent = t(key);
      p.classList.toggle("is-warn", state === "missing" || state === "blocked");
    });
    document.querySelectorAll("[data-audio-ctl]").forEach(function (c) { c.classList.toggle("is-playing", playing && !muted); });
    var hb = document.getElementById("audioBtn");
    if (hb) hb.classList.toggle("is-playing", playing);
  }

  /* Продолжение после перехода на другую страницу сайта (в пределах вкладки) */
  function resumeFromSession() {
    var s = ssGet();
    if (!s || !s.on) return;
    var a = ensureAudio();
    var start = function () {
      try { if (s.t && isFinite(s.t) && a.duration) a.currentTime = s.t % a.duration; } catch (e) { /* с начала */ }
      state = "loading"; sync();
      var p = a.play();
      if (p && p.catch) p.catch(function (err) {
        if (err && err.name === "NotAllowedError") { state = "resume"; ssSet({ on: true, t: s.t || 0 }); }
        else state = "missing";
        sync();
      });
    };
    if (a.readyState >= 1) start(); else a.addEventListener("loadedmetadata", start, { once: true });
  }

  function initAudio() {
    var btn = document.getElementById("audioBtn");
    var panel = document.getElementById("audioPanel");
    var drawerSlot = document.getElementById("drawerAudio");
    if (panel) panel.innerHTML = controlsHTML("hdr");
    if (drawerSlot) drawerSlot.innerHTML = controlsHTML("drw");
    I.apply(document.getElementById("hdr") || document);

    document.querySelectorAll("[data-audio-play]").forEach(function (b) { b.addEventListener("click", play); });
    document.querySelectorAll("[data-audio-pause]").forEach(function (b) { b.addEventListener("click", pause); });
    document.querySelectorAll("[data-audio-mute]").forEach(function (b) { b.addEventListener("click", toggleMute); });
    document.querySelectorAll("[data-audio-vol]").forEach(function (r) {
      r.addEventListener("input", function () { setVolume(+r.value); });
    });
    document.addEventListener("newyearchange", switchTrack);
    window.addEventListener("pagehide", function () { save(); leaving = true; });
    window.addEventListener("pageshow", function (e) { if (e.persisted) { leaving = false; sync(); } });

    if (btn && panel) {
      var close = function (focusBtn) {
        if (panel.hidden) return;
        panel.hidden = true; btn.setAttribute("aria-expanded", "false");
        if (focusBtn) btn.focus();
      };
      btn.addEventListener("click", function () {
        var open = panel.hidden;
        panel.hidden = !open;
        btn.setAttribute("aria-expanded", String(open));
        if (open) { var pb = panel.querySelector("[data-audio-play]"); if (pb) pb.focus(); }
      });
      document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !panel.hidden) close(true); });
      document.addEventListener("click", function (e) {
        if (!e.target.isConnected) return; // элемент перерисован во время клика — это клик внутри панели
        if (!panel.hidden && !panel.contains(e.target) && !btn.contains(e.target)) close(false);
      });
    }
    sync();
    resumeFromSession();
  }

  /* ---------------- Анимация категорий ---------------- */
  var anim = { i: 4, timer: null };
  /* Группы, цвета и тексты выводов — общие с графиками (app.js) */
  var TX = window.QI_CHART_TEXT || null;
  function groups() { return (TX || (TX = window.QI_CHART_TEXT)).groups; }
  function reduceMotion() {
    try { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; }
  }
  function animMax() {
    var m = 0;
    D.monthlyNov.forEach(function (r) { groups().forEach(function (c) { m = Math.max(m, r[c.key]); }); });
    return Math.ceil(m * 2) / 2; // до ближайших 0,5%, чтобы шкала была ровной
  }
  function renderAnimFrame() {
    var host = document.getElementById("animBars");
    if (!host) return;
    var row = D.monthlyNov[anim.i], max = animMax();
    document.getElementById("animYearLabel").textContent = row.year;
    var slider = document.getElementById("animYear");
    slider.value = anim.i;
    slider.setAttribute("aria-valuetext", String(row.year));
    if (!host.children.length) {
      host.innerHTML = '<li></li>' + groups().map(function (c) {
        return '<li class="hbar"><span class="hbar__name" data-i18n="' + c.long + '"></span>' +
          '<span class="hbar__track"><span class="hbar__fill anim-fill" style="width:0;background:' + c.color + '"></span></span>' +
          '<span class="hbar__val"></span></li>';
      }).join("");
      I.apply(host);
    }
    host.children[0].outerHTML = window.QI_CHARTS.hbarAxis(t("ax.group"), TX.hTicks(max, 0.5, function (v) { return v / max * 100; }), t("ax.unit"));
    groups().forEach(function (c, j) {
      var li = host.children[j + 1], info = TX.catsTip(c, row, D.monthlyNov[anim.i - 1]);
      li.setAttribute("data-tip", info.title + info.rows.map(function (p) { return "\n" + p[0] + "\t" + p[1]; }).join(""));
      li.querySelector(".hbar__fill").style.width = (row[c.key] / max * 100).toFixed(1) + "%";
      li.querySelector(".hbar__val").textContent = num(row[c.key]) + "%";
    });
    var tot = document.getElementById("animTotal");
    if (tot) tot.textContent = t("cat.total") + ": " + num(row.total) + "%";
    TX.setInsight("animInsight", TX.catsInsight(row));
  }
  function setPlayLabel() {
    var b = document.getElementById("animPlay");
    if (!b) return;
    var playing = !!anim.timer;
    b.textContent = playing ? t("anim.pause") : (anim.i >= D.monthlyNov.length - 1 ? t("anim.replay") : t("anim.play"));
    b.setAttribute("aria-pressed", String(playing));
  }
  function stopAnim() { if (anim.timer) { clearInterval(anim.timer); anim.timer = null; } setPlayLabel(); }
  function playAnim() {
    if (anim.timer) { stopAnim(); return; }
    if (anim.i >= D.monthlyNov.length - 1) anim.i = 0;
    renderAnimFrame();
    anim.timer = setInterval(function () {
      if (anim.i >= D.monthlyNov.length - 1) { stopAnim(); return; }
      anim.i++;
      renderAnimFrame();
      if (anim.i >= D.monthlyNov.length - 1) stopAnim();
    }, reduceMotion() ? 1600 : 1200);
    setPlayLabel();
  }
  function initAnim() {
    if (!document.getElementById("animBars")) return;
    document.getElementById("animPlay").addEventListener("click", playAnim);
    var s = document.getElementById("animYear");
    s.addEventListener("input", function () { stopAnim(); anim.i = +s.value; renderAnimFrame(); setPlayLabel(); });
    renderAnimFrame();
    setPlayLabel();
  }

  document.addEventListener("langchange", function () { sync(); renderAnimFrame(); setPlayLabel(); });

  window.QI_MEDIA = {
    init: function () { initAudio(); initAnim(); },
    controlsHTML: controlsHTML,
    _state: function () { return { state: state, audio: audio }; }
  };
})();
