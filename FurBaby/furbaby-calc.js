/* FurBaby pet age calculator — mirrors AgeConversionService.swift */
(function () {
  "use strict";
  var DAY = 86400000;

  function startOfDay(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function daysSince(birth, now) {
    // Calendar-day difference between local midnights (DST-safe via rounding)
    return Math.round((startOfDay(now) - startOfDay(birth)) / DAY);
  }
  function addMonthsClamped(date, n) {
    var base = new Date(date.getFullYear(), date.getMonth() + n, 1);
    var lastDay = new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate();
    return new Date(base.getFullYear(), base.getMonth(), Math.min(date.getDate(), lastDay));
  }
  function addYearsClamped(date, n) { return addMonthsClamped(date, n * 12); }
  function wholeYears(start, end) {
    var y = end.getFullYear() - start.getFullYear();
    while (addYearsClamped(start, y) > end) y--;
    while (addYearsClamped(start, y + 1) <= end) y++;
    return y;
  }
  function wholeMonths(start, end) {
    var m = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth());
    while (addMonthsClamped(start, m) > end) m--;
    while (addMonthsClamped(start, m + 1) <= end) m++;
    return m;
  }
  function yearsSince(birth, now) {
    var start = startOfDay(birth), end = startOfDay(now);
    var wy = wholeYears(start, end);
    var anchor = addYearsClamped(start, wy);
    var next = addYearsClamped(start, wy + 1);
    var elapsed = Math.round((end - anchor) / DAY);
    var span = Math.round((next - anchor) / DAY);
    if (span <= 0) return wy;
    return wy + Math.min(Math.max(elapsed / span, 0), 0.999);
  }
  function monthsSince(birth, now) {
    var start = startOfDay(birth), end = startOfDay(now);
    var wm = wholeMonths(start, end);
    var anchor = addMonthsClamped(start, wm);
    var next = addMonthsClamped(start, wm + 1);
    var elapsed = Math.round((end - anchor) / DAY);
    var span = Math.round((next - anchor) / DAY);
    if (span <= 0) return wm;
    return wm + Math.min(Math.max(elapsed / span, 0), 0.999);
  }

  function interpolate(months, controls) {
    if (controls[0][0] > 0) controls = [[0, 0]].concat(controls);
    for (var i = 0; i < controls.length - 1; i++) {
      var m1 = controls[i][0], a1 = controls[i][1], m2 = controls[i + 1][0], a2 = controls[i + 1][1];
      if (months >= m1 && months <= m2) {
        var progress = (months - m1) / (m2 - m1);
        return a1 + progress * (a2 - a1);
      }
    }
    return controls[controls.length - 1][1];
  }

  function convertDog(years, months, size) {
    if (size === "giant") {
      if (months <= 12) return interpolate(months, [[2, 2], [6, 9], [12, 12]]);
      if (years <= 2) return 12 + (years - 1) * 10;
      return 22 + (years - 2) * 7;
    }
    if (months <= 12) return interpolate(months, [[2, 2], [6, 9], [12, 15]]);
    if (years <= 2) return 15 + (years - 1) * 9;
    var perYear = size === "small" ? 4 : size === "medium" ? 5 : 6;
    return 24 + (years - 2) * perYear;
  }
  function convertCat(years, months) {
    if (months <= 12) return interpolate(months, [[1, 1], [3, 4], [6, 10], [12, 15]]);
    if (years <= 2) return 15 + (years - 1) * 9;
    return 24 + (years - 2) * 4;
  }
  function convertRabbit(years, months) {
    if (months <= 12) return interpolate(months, [[3, 6], [6, 12], [12, 21]]);
    if (years <= 2) return 21 + (years - 1) * 6;
    return 27 + (years - 2) * 6;
  }
  function convertGuineaPig(years, months) {
    if (months <= 12) return interpolate(months, [[3, 5], [6, 11], [12, 18]]);
    if (years <= 2) return 18 + (years - 1) * 6;
    return 24 + (years - 2) * 5;
  }
  function convertHamster(months) {
    if (months < 1) return months * 14;
    if (months <= 3) return 20;
    if (months <= 6) return 30;
    if (months <= 12) return 30 + ((months - 6) / 6) * 28;
    if (months <= 24) return 58 + ((months - 12) / 12) * 22;
    return 80 + ((months - 24) / 12) * 22;
  }
  function convertParrot(years, size) {
    if (size === "small") return years * 7;
    if (size === "medium") return years * 5;
    return years * 3;
  }
  function convertFerret(years, months) {
    if (months <= 12) return interpolate(months, [[3, 8], [6, 16], [12, 25]]);
    if (years <= 2) return 25 + (years - 1) * 5;
    return 30 + (years - 2) * 4;
  }

  function formatAge(age) {
    if (age === null || age === undefined || isNaN(age)) return "--";
    var intPart = Math.floor(age);
    if (age - intPart >= 0.5) return String(Math.round(age));
    return String(intPart);
  }

  function compute(species, size, birth, now, customRate) {
    if (startOfDay(birth) > startOfDay(now)) return { human: null, formatted: "--", days: null, years: 0, months: 0, future: true };
    var days = daysSince(birth, now);
    var years = yearsSince(birth, now);
    var months = monthsSince(birth, now);
    var human = null;
    if (species === "dog") human = size ? convertDog(years, months, size) : null;
    else if (species === "cat") human = convertCat(years, months);
    else if (species === "rabbit") human = convertRabbit(years, months);
    else if (species === "guineaPig") human = convertGuineaPig(years, months);
    else if (species === "hamster") human = convertHamster(months);
    else if (species === "parrot") human = size ? convertParrot(years, size) : null;
    else if (species === "ferret") human = convertFerret(years, months);
    else if (species === "custom") human = customRate && customRate > 0 ? years * customRate : null;
    return { human: human, formatted: formatAge(human), days: days, years: years, months: months };
  }

  window.FurBabyAgeCalc = { compute: compute, formatAge: formatAge };

  function init() {
    var forms = document.querySelectorAll("[data-calc]");
    forms.forEach(function (form) {
      var speciesEl = form.querySelector("[name=species]");
      var sizeEl = form.querySelector("[name=size]");
      var birthEl = form.querySelector("[name=birth]");
      var rateEl = form.querySelector("[name=rate]");
      var sizeField = form.querySelector("[data-size-field]");
      var rateField = form.querySelector("[data-rate-field]");
      var ageEl = form.querySelector("[data-calc-age]");
      var unitEl = form.querySelector("[data-calc-unit]");
      var daysEl = form.querySelector("[data-calc-days]");
      var noteEl = form.querySelector("[data-calc-note]");
      if (!speciesEl || !birthEl || !ageEl) return;
      var i18n = window.FB_CALC_I18N || {};
      var dogOpts = Array.prototype.slice.call(sizeEl ? sizeEl.options : []).filter(function (o) { return o.getAttribute("data-for") === "dog"; });
      var parrotOpts = Array.prototype.slice.call(sizeEl ? sizeEl.options : []).filter(function (o) { return o.getAttribute("data-for") === "parrot"; });

      var lastSpecies = null;
      var sizeMemory = { dog: "medium", parrot: "small" };
      function setMaxDate() {
        var d = new Date();
        var m = String(d.getMonth() + 1).padStart(2, "0");
        var day = String(d.getDate()).padStart(2, "0");
        birthEl.max = d.getFullYear() + "-" + m + "-" + day;
      }
      function syncSizeOptions() {
        var sp = speciesEl.value;
        if (sizeField) sizeField.hidden = !(sp === "dog" || sp === "parrot");
        if (rateField) rateField.hidden = sp !== "custom";
        if (!sizeEl || sp === lastSpecies) return;
        lastSpecies = sp;
        var opts = sp === "dog" ? dogOpts : sp === "parrot" ? parrotOpts : [];
        sizeEl.innerHTML = "";
        opts.forEach(function (o) { sizeEl.appendChild(o.cloneNode(true)); });
        if (opts.length) {
          var wanted = sizeMemory[sp];
          sizeEl.value = opts.some(function (o) { return o.value === wanted; }) ? wanted : opts[0].value;
        }
      }

      function update() {
        syncSizeOptions();
        if (!birthEl.value) {
          ageEl.textContent = "--";
          if (daysEl) daysEl.textContent = "--";
          return;
        }
        var parts = birthEl.value.split("-").map(Number);
        var birth = new Date(parts[0], parts[1] - 1, parts[2]);
        if (isNaN(birth.getTime())) return;
        var now = new Date();
        var rate = rateEl ? parseFloat(rateEl.value) : 0;
        var res = compute(speciesEl.value, sizeEl ? sizeEl.value : "", birth, now, rate);
        ageEl.textContent = res.formatted;
        if (unitEl) unitEl.textContent = res.formatted === "--" ? "" : (i18n.years || "years");
        if (daysEl) daysEl.textContent = res.days === null ? "--" : String(res.days);
        if (res.future && noteEl) {
          noteEl.textContent = i18n.futureNote || "Birthday cannot be in the future.";
          return;
        }
        if (noteEl) {
          if (res.formatted === "--") {
            noteEl.textContent = speciesEl.value === "reptile" ? (i18n.reptileNote || "") : speciesEl.value === "custom" ? (i18n.customNote || "") : (i18n.sizeNote || "");
          } else {
            var actual = res.years < 1 ? Math.floor(res.months) : Math.floor(res.years);
            noteEl.textContent = (i18n.actualPrefix || "") + " " + actual + " " + (res.years < 1 ? (i18n.months || "months") : (i18n.years || "years")) + (i18n.noteSuffix || "");
          }
        }
      }
      speciesEl.addEventListener("change", update);
      if (sizeEl) sizeEl.addEventListener("change", function () {
        if (speciesEl.value === "dog" || speciesEl.value === "parrot") sizeMemory[speciesEl.value] = sizeEl.value;
        update();
      });
      birthEl.addEventListener("input", update);
      birthEl.addEventListener("change", update);
      if (rateEl) rateEl.addEventListener("input", update);
      setMaxDate();
      form.querySelectorAll("[data-calc-preset]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var years = parseFloat(btn.getAttribute("data-calc-preset"));
          var d = new Date();
          d.setFullYear(d.getFullYear() - years);
          var m = String(d.getMonth() + 1).padStart(2, "0");
          var day = String(d.getDate()).padStart(2, "0");
          birthEl.value = d.getFullYear() + "-" + m + "-" + day;
          update();
        });
      });
      update();
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
