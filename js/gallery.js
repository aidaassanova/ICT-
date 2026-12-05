/* QazaqInflation — AI-галерея на главной странице.
   Три иллюстрации Adobe Firefly, просмотр в модальном окне <dialog>:
   закрытие кнопкой, кликом вне изображения и клавишей Escape; фокус возвращается на карточку.
   Изображения — художественные иллюстрации, а не статистические графики. */
(function () {
  "use strict";
  var I = window.QI_I18N, t = I.t;

  I.extend({
    ru: {
      "gal.title": "AI-галерея",
      "gal.lead": "Три художественные иллюстрации Adobe Firefly — не статистические графики.",
      "gal.1.h": "Инфляция и потребительская корзина",
      "gal.1.p": "Визуализация влияния инфляции на повседневные товары.",
      "gal.1.alt": "AI-иллюстрация: корзина с хлебом, молоком, фруктами и овощами на фоне карты Казахстана с казахским орнаментом, восходящие линии и монеты тенге",
      "gal.2.h": "Региональная динамика",
      "gal.2.p": "Визуализация различий показателей между регионами Казахстана.",
      "gal.2.alt": "AI-иллюстрация: объёмная карта Казахстана с выделенными регионами, значками диаграмм и силуэтами Астаны и Алматы на тёмном фоне",
      "gal.3.h": "Изменение потребительских цен",
      "gal.3.p": "Визуализация изменения стоимости товаров и услуг.",
      "gal.3.alt": "AI-иллюстрация: тележка с продуктами и ценниками, монеты и купюры, волнистые линии и абстрактные диаграммы на фоне",
      "gal.credit": "AI-изображение создано с помощью Adobe Firefly",
      "gal.zoom": "Открыть в увеличенном виде",
      "gal.close": "Закрыть просмотр",
      "gal.dialog": "Просмотр AI-изображения"
    },
    kk: {
      "gal.title": "AI-галерея",
      "gal.lead": "Adobe Firefly-дың үш көркем иллюстрациясы — статистикалық графиктер емес.",
      "gal.1.h": "Инфляция және тұтыну себеті",
      "gal.1.p": "Инфляцияның күнделікті тауарларға әсерін бейнелеу.",
      "gal.1.alt": "AI-иллюстрация: қазақ оюы бар Қазақстан картасы аясындағы нан, сүт, жеміс-көкөніс салынған себет, өсіп келе жатқан сызықтар және теңге тиындары",
      "gal.2.h": "Өңірлік динамика",
      "gal.2.p": "Қазақстан өңірлері арасындағы көрсеткіштер айырмашылығын бейнелеу.",
      "gal.2.alt": "AI-иллюстрация: өңірлері бөлінген Қазақстанның көлемді картасы, диаграмма белгілері және қараңғы аядағы Астана мен Алматы силуэттері",
      "gal.3.h": "Тұтыну бағаларының өзгеруі",
      "gal.3.p": "Тауарлар мен қызметтер құнының өзгеруін бейнелеу.",
      "gal.3.alt": "AI-иллюстрация: азық-түлік пен баға белгілері салынған арба, тиындар мен банкноттар, толқынды сызықтар және абстрактілі диаграммалар",
      "gal.credit": "AI-сурет Adobe Firefly көмегімен жасалды",
      "gal.zoom": "Үлкейтіп ашу",
      "gal.close": "Қарауды жабу",
      "gal.dialog": "AI-суретті қарау"
    },
    en: {
      "gal.title": "AI gallery",
      "gal.lead": "Three artistic illustrations made with Adobe Firefly — not statistical charts.",
      "gal.1.h": "Inflation and the consumer basket",
      "gal.1.p": "A visualization of how inflation affects everyday goods.",
      "gal.1.alt": "AI illustration: a basket with bread, milk, fruit and vegetables over a map of Kazakhstan with Kazakh ornaments, rising lines and tenge coins",
      "gal.2.h": "Regional dynamics",
      "gal.2.p": "A visualization of differences in indicators between the regions of Kazakhstan.",
      "gal.2.alt": "AI illustration: a 3D map of Kazakhstan with highlighted regions, chart icons and the skylines of Astana and Almaty on a dark background",
      "gal.3.h": "Changing consumer prices",
      "gal.3.p": "A visualization of changes in the cost of goods and services.",
      "gal.3.alt": "AI illustration: a shopping cart with groceries and price tags, coins and banknotes, wavy lines and abstract charts in the background",
      "gal.credit": "AI image created with Adobe Firefly",
      "gal.zoom": "Open enlarged view",
      "gal.close": "Close viewer",
      "gal.dialog": "AI image viewer"
    }
  });

  var current = -1, opener = null;

  function fill(dlg, i) {
    var btn = document.querySelectorAll("[data-gal]")[i];
    if (!btn) return;
    var src = btn.querySelector("img").getAttribute("src");
    var img = dlg.querySelector("#lbImg");
    if (img.getAttribute("src") !== src) img.setAttribute("src", src);
    img.alt = t("gal." + (i + 1) + ".alt");
    dlg.querySelector("#lbTitle").textContent = t("gal." + (i + 1) + ".h");
    dlg.querySelector("#lbDesc").textContent = t("gal." + (i + 1) + ".p");
  }

  function close(dlg) {
    if (!dlg.open) return;
    dlg.close();
  }

  function init() {
    var dlg = document.getElementById("lightbox");
    var btns = document.querySelectorAll("[data-gal]");
    if (!dlg || !btns.length) return;
    var supported = typeof dlg.showModal === "function";

    btns.forEach(function (b, i) {
      b.addEventListener("click", function () {
        current = i; opener = b;
        fill(dlg, i);
        if (supported) dlg.showModal(); else dlg.setAttribute("open", "");
        document.documentElement.classList.add("lb-open");
        var c = dlg.querySelector(".lightbox__close");
        if (c) c.focus();
      });
    });

    dlg.querySelector(".lightbox__close").addEventListener("click", function () { close(dlg); });
    // Клик вне изображения и подписи: по самому <dialog> (фон) или по пустому полю вокруг рисунка
    dlg.addEventListener("click", function (e) {
      if (e.target === dlg || e.target.classList.contains("lightbox__inner")) close(dlg);
    });
    // Escape: у <dialog> это событие cancel; для браузеров без showModal — свой обработчик
    dlg.addEventListener("cancel", function (e) { e.preventDefault(); close(dlg); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && dlg.open && !supported) close(dlg);
    });
    dlg.addEventListener("close", function () {
      document.documentElement.classList.remove("lb-open");
      current = -1;
      if (opener) { opener.focus(); opener = null; }
    });
    if (!supported) dlg.close = function () { dlg.removeAttribute("open"); dlg.dispatchEvent(new Event("close")); };

    document.addEventListener("langchange", function () { if (current >= 0) fill(dlg, current); });
    /* Декоративное появление карточек при прокрутке убрано на финальной UX-доработке:
       движение оставлено только там, где оно объясняет данные или даёт обратную связь. */
  }

  window.QI_GALLERY = { init: init };
})();
