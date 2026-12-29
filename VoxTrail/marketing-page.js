/*
 * Shared behaviour for marketing.html and marketing-zh-Hans.html.
 *
 * - Gallery lightbox over the eleven rail cards.
 * - Current year in the footer.
 * - Reveal-on-scroll for .reveal elements.
 * - On the static Chinese page, choosing EN remembers the choice so the
 *   English page does not flip back to Chinese on arrival.
 *
 * Language switching is NOT here. The English page swaps text in place with
 * its inline script; the Chinese page is a static document.
 */
(function () {
    "use strict";

    function readCards() {
        return Array.prototype.map.call(document.querySelectorAll(".rail-item"), function (el) {
            // Prefer the thumbnail's own URL so its cache-busting query string
            // (?v=...) carries over to the 760px lightbox image. Fall back to
            // the filename convention for any rail without an image.
            var thumb = el.querySelector("img");
            var thumbSrc = thumb ? thumb.getAttribute("src") || "" : "";
            var src = thumbSrc.replace(/(poster-\d{2})-480\.webp/, "$1-760.webp");
            if (!src) {
                src = "marketing-assets/poster-" + String(Number(el.dataset.index) + 1).padStart(2, "0") + "-760.webp";
            }
            return {
                src: src,
                caption: el.querySelector(".rail-label").textContent.trim()
            };
        });
    }

    var cards = readCards();

    var dialog = document.getElementById("lightbox");
    var dialogImg = document.getElementById("lightbox-img");
    var dialogCaption = document.getElementById("lightbox-caption");
    var dialogCounter = document.getElementById("lightbox-counter");
    var current = 0;

    function show(index) {
        current = (index + cards.length) % cards.length;
        dialogImg.src = cards[current].src;
        dialogImg.alt = cards[current].caption;
        dialogCaption.textContent = cards[current].caption;
        dialogCounter.textContent = (current + 1) + " / " + cards.length;
    }

    if (dialog) {
        document.querySelectorAll(".rail-item").forEach(function (el) {
            el.addEventListener("click", function () {
                show(Number(el.dataset.index));
                if (typeof dialog.showModal === "function") { dialog.showModal(); }
                else { dialog.setAttribute("open", ""); }
            });
        });

        document.getElementById("lightbox-prev").addEventListener("click", function () { show(current - 1); });
        document.getElementById("lightbox-next").addEventListener("click", function () { show(current + 1); });
        document.getElementById("lightbox-close").addEventListener("click", function () { dialog.close(); });

        dialog.addEventListener("click", function (event) {
            if (event.target === dialog) { dialog.close(); }
        });
        dialog.addEventListener("keydown", function (event) {
            if (event.key === "ArrowLeft") { show(current - 1); }
            if (event.key === "ArrowRight") { show(current + 1); }
        });
    }

    var year = document.getElementById("year");
    if (year) { year.textContent = new Date().getFullYear(); }

    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var nodes = document.querySelectorAll(".reveal");
    if (reduce || !("IntersectionObserver" in window)) {
        nodes.forEach(function (el) { el.classList.add("in"); });
    } else {
        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add("in");
                    observer.unobserve(entry.target);
                }
            });
        }, { rootMargin: "0px 0px -12% 0px", threshold: 0.12 });
        nodes.forEach(function (el) { observer.observe(el); });
    }

    document.querySelectorAll('a.lang-btn[hreflang="en"]').forEach(function (link) {
        link.addEventListener("click", function () {
            try { localStorage.setItem("voxtrail.lang", "en"); } catch (error) { /* storage may be blocked */ }
        });
    });

    window.VoxTrailGallery = {
        refresh: function () { cards = readCards(); }
    };
})();

/* 60-second full-film dialog. The source and poster are assigned on first
   open so the page never requests the 60s web file or poster on load. */
(function () {
    "use strict";
    var dialog = document.getElementById("film-lightbox");
    var video = dialog ? dialog.querySelector("video") : null;
    var trigger = document.querySelector("[data-full-film]");
    var close = document.getElementById("film-close");
    if (!dialog || !video || !trigger) { return; }
    var loaded = false;

    function openFilm(event) {
        if (event) { event.preventDefault(); }
        if (!loaded) {
            var poster = video.getAttribute("data-poster");
            if (poster) { video.setAttribute("poster", poster); }
            video.src = video.getAttribute("data-film-src");
            video.load();
            loaded = true;
        }
        video.pause();
        if (typeof dialog.showModal === "function") { dialog.showModal(); }
        else { dialog.setAttribute("open", ""); }
        var attempt = video.play();
        if (attempt && typeof attempt.catch === "function") {
            attempt.catch(function () {});
        }
    }

    function closeFilm() {
        video.pause();
        if (typeof dialog.close === "function") { dialog.close(); }
        else { dialog.removeAttribute("open"); }
    }

    trigger.addEventListener("click", openFilm);
    if (close) { close.addEventListener("click", closeFilm); }
    dialog.addEventListener("click", function (event) {
        if (event.target === dialog) { closeFilm(); }
    });
    dialog.addEventListener("close", function () {
        video.pause();
        trigger.focus();
    });
})();
