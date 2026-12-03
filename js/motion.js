/* =========================================================
   motion.js — поява блоків при прокрутці (по черзі, з невеликою затримкою).
   Працює разом з css/motion.css. Без цього файлу чи з вимкненими анімаціями
   сторінка просто показується одразу.
   ========================================================= */
(function () {
  "use strict";
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!("IntersectionObserver" in window)) return;

  var root = document.documentElement;
  root.classList.add("js-motion");

  // що саме з'являється: заголовки, картки, тарифи, рядки «можливостей», кнопки зв'язку
  var SEL = ".page-hero > *, .hero__content > *, .section-head, .card, .plan, .feature-row, .subscribe, .cta-band, " +
    ".pricing-news, .check-list li, .contact-btn, .social-btn, .settings-card, .support-form, .faq__item";

  var queue = [];
  var timer = null;

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { queue.push(en.target); io.unobserve(en.target); }
    });
    if (queue.length && !timer) timer = setTimeout(flush, 30);
  }, { threshold: 0.1, rootMargin: "0px 0px -5% 0px" });

  function flush() {
    timer = null;
    var batch = queue.splice(0, queue.length);
    batch.sort(function (a, b) { return a.getBoundingClientRect().top - b.getBoundingClientRect().top || a.getBoundingClientRect().left - b.getBoundingClientRect().left; });
    batch.forEach(function (el, i) {
      el.style.setProperty("--d", Math.min(i * 80, 480) + "ms");
      el.classList.add("is-in");
      // після появи прибираємо службові стилі, щоб звичайне наведення (підйом картки) знову працювало
      setTimeout(function () { el.removeAttribute("data-reveal"); el.style.removeProperty("--d"); }, 1400 + Math.min(i * 80, 480));
    });
  }

  function prep(scope) {
    var list = scope.nodeType === 1 && scope.matches && scope.matches(SEL) ? [scope] : [];
    if (scope.querySelectorAll) list = list.concat([].slice.call(scope.querySelectorAll(SEL)));
    list.forEach(function (el) {
      if (el.hasAttribute("data-reveal") || el.closest("dialog") || el.closest("[data-no-motion]")) return;
      var r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) return;
      el.setAttribute("data-reveal", "");
      io.observe(el);
    });
  }

  function start() {
    prep(document);
    // нове, що з'являється пізніше (вікна, списки з бази): теж по черзі
    new MutationObserver(function (list) {
      list.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n.nodeType === 1) prep(n); }); });
    }).observe(document.body, { childList: true, subtree: true });
    // страховка: якщо щось не встигло з'явитись — показуємо
    setTimeout(function () {
      [].forEach.call(document.querySelectorAll("[data-reveal]:not(.is-in)"), function (el) { el.classList.add("is-in"); });
    }, 4000);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
