/* QazaqInflation — темы «Степная аналитика» (steppe) и «Ночная аналитика» (night).
   Подключается в <head> до CSS-отрисовки, чтобы не было мигания темы. Выбор хранится в localStorage (qi_theme). */
(function () {
  "use strict";
  var KEY = "qi_theme";
  var THEMES = ["steppe", "night"];

  function stored() {
    try { var v = localStorage.getItem(KEY); return THEMES.indexOf(v) >= 0 ? v : null; } catch (e) { return null; }
  }
  var initial = stored();
  if (!initial) {
    try { initial = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "night" : "steppe"; }
    catch (e) { initial = "steppe"; }
  }
  document.documentElement.setAttribute("data-theme", initial);

  function get() { return document.documentElement.getAttribute("data-theme") || "steppe"; }
  function set(theme) {
    if (THEMES.indexOf(theme) < 0) return;
    document.documentElement.setAttribute("data-theme", theme);
    try { localStorage.setItem(KEY, theme); } catch (e) { /* без сохранения */ }
    document.dispatchEvent(new CustomEvent("themechange", { detail: { theme: theme } }));
  }
  function toggle() { set(get() === "steppe" ? "night" : "steppe"); }

  window.QI_THEME = { get: get, set: set, toggle: toggle, themes: THEMES };
})();
