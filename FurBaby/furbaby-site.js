/* FurBaby site v2 — progressive enhancement: reveal, gallery lightbox, year */
(function () {
  "use strict";
  document.documentElement.classList.add("js");

  // Current year in footer
  document.querySelectorAll("#year").forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  // Reveal on scroll (skipped when user prefers reduced motion)
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var reveals = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  if (reduce || !("IntersectionObserver" in window)) {
    reveals.forEach(function (el) { el.classList.add("in"); });
  } else {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    reveals.forEach(function (el) { observer.observe(el); });
  }

  // Gallery lightbox
  var dialog = document.getElementById("fb-lightbox");
  var gallery = document.querySelector(".fb-gallery");
  if (!dialog || !gallery) return;
  var imgs = Array.prototype.slice.call(gallery.querySelectorAll("img"));
  if (!imgs.length) return;
  var dialogImg = dialog.querySelector("img");
  var caption = dialog.querySelector(".fb-lightbox-caption");
  var counter = dialog.querySelector(".fb-lightbox-counter");
  var current = 0;

  function show(index) {
    current = (index + imgs.length) % imgs.length;
    var img = imgs[current];
    dialogImg.src = img.currentSrc || img.src;
    dialogImg.alt = img.alt || "";
    caption.textContent = img.getAttribute("data-caption") || img.alt || "";
    counter.textContent = (current + 1) + " / " + imgs.length;
  }

  imgs.forEach(function (img, index) {
    img.setAttribute("tabindex", "0");
    img.setAttribute("role", "button");
    img.addEventListener("click", function () {
      show(index);
      if (typeof dialog.showModal === "function") dialog.showModal(); else dialog.setAttribute("open", "");
    });
    img.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        show(index);
        if (typeof dialog.showModal === "function") dialog.showModal(); else dialog.setAttribute("open", "");
      }
    });
  });

  var prev = dialog.querySelector("[data-lightbox-prev]");
  var next = dialog.querySelector("[data-lightbox-next]");
  var close = dialog.querySelector("[data-lightbox-close]");
  if (prev) prev.addEventListener("click", function () { show(current - 1); });
  if (next) next.addEventListener("click", function () { show(current + 1); });
  if (close) close.addEventListener("click", function () { dialog.close(); });
  dialog.addEventListener("click", function (event) { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener("keydown", function (event) {
    if (event.key === "ArrowLeft") show(current - 1);
    if (event.key === "ArrowRight") show(current + 1);
  });
})();
