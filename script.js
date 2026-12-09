/* Portofolio - interaktivitas
   1. Boot screen ala game
   2. Menu atas aktif mengikuti scroll + smooth scroll
   3. Gauge keahlian terisi saat terlihat
   4. Tab profil (Data Diri / Personal Branding)
   5. Pilih misi pada section Proyek
   6. Ganti mode warna (Kuning / Magenta), tersimpan di browser
   7. Salin kontak dengan satu klik
   8. Perbesar foto proyek (lightbox: zoom, geser, Esc untuk menutup)
*/
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var root = document.documentElement;

  /* ---------- 1. Boot screen ---------- */
  var boot = document.getElementById("boot");
  var bootText = document.getElementById("bootText");
  var lines = [
    "> MEMUAT PROFIL",
    "> JARINGAN ........ OK",
    "> DATABASE ........ OK",
    "> ANTARMUKA ....... OK",
    "> TEKAN START."
  ];
  var heroStarted = false;

  function closeBoot() {
    boot.classList.add("done");
    if (!heroStarted) { heroStarted = true; animateHero(); }
  }

  if (reduceMotion) {
    closeBoot();
  } else {
    var i = 0;
    var timer = setInterval(function () {
      bootText.textContent += (i ? "\n" : "") + lines[i];
      i++;
      if (i >= lines.length) {
        clearInterval(timer);
        setTimeout(closeBoot, 450);
      }
    }, 230);
    boot.addEventListener("click", function () {
      clearInterval(timer);
      closeBoot();
    });
  }

  function countUp(el, target, duration) {
    var start = performance.now();
    function step(now) {
      var p = Math.min((now - start) / duration, 1);
      el.textContent = Math.round(p * target) + "%";
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function animateHero() {
    var fill = document.getElementById("hpFill");
    var text = document.getElementById("hpText");
    var target = 72;
    setTimeout(function () { fill.style.width = target + "%"; }, 150);
    countUp(text, target, 1200);

    if (!reduceMotion) {
      var title = document.querySelector("h1.glitch");
      setInterval(function () {
        title.classList.add("zap");
        setTimeout(function () { title.classList.remove("zap"); }, 160);
      }, 4200);
    }
  }

  /* ---------- 2. Menu aktif mengikuti scroll ---------- */
  var navKeys = document.querySelectorAll(".nav-key");
  var sections = document.querySelectorAll("main section");

  var spy = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      navKeys.forEach(function (key) {
        key.classList.toggle("active", key.dataset.target === entry.target.id);
      });
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  sections.forEach(function (s) { spy.observe(s); });

  /* ---------- 3. Gauge keahlian ---------- */
  var CIRC = 2 * Math.PI * 48; // keliling lingkaran r=48
  var gauges = document.querySelectorAll(".gauge");

  var gaugeObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      var el = entry.target;
      var value = parseInt(el.dataset.value, 10);
      el.querySelector(".g-fill").style.strokeDashoffset = CIRC * (1 - value / 100);
      var label = el.querySelector(".g-val");
      if (reduceMotion) { label.textContent = value + "%"; }
      else { countUp(label, value, 1100); }
      gaugeObserver.unobserve(el);
    });
  }, { threshold: 0.5 });
  gauges.forEach(function (g) { gaugeObserver.observe(g); });

  /* ---------- Tab generik (profil dan proyek) ---------- */
  function setupTabs(tabSelector, paneSelector, activeTabClass) {
    var tabs = Array.prototype.slice.call(document.querySelectorAll(tabSelector));
    var panes = Array.prototype.slice.call(document.querySelectorAll(paneSelector));

    function select(index) {
      tabs.forEach(function (tab, n) {
        var on = n === index;
        tab.classList.toggle(activeTabClass, on);
        tab.setAttribute("aria-selected", on ? "true" : "false");
        tab.tabIndex = on ? 0 : -1;
      });
      panes.forEach(function (pane, n) {
        pane.hidden = n !== index;
        pane.classList.toggle("active", n === index);
      });
    }

    tabs.forEach(function (tab, n) {
      tab.addEventListener("click", function () { select(n); });
      tab.addEventListener("keydown", function (e) {
        var next = null;
        if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (n + 1) % tabs.length;
        if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (n - 1 + tabs.length) % tabs.length;
        if (next !== null) {
          e.preventDefault();
          select(next);
          tabs[next].focus();
        }
      });
    });
  }

  /* ---------- 4. Tab profil ---------- */
  setupTabs(".sheet-tab", ".sheet-pane", "active");

  /* ---------- 5. Pilih misi ---------- */
  setupTabs(".mission-btn", ".mission-pane", "active");

  /* ---------- 6. Mode warna ---------- */
  var modeBtn = document.getElementById("modeBtn");
  var modeLabel = document.getElementById("modeLabel");

  function setMode(mode) {
    if (mode === "magenta") {
      root.setAttribute("data-mode", "magenta");
    } else {
      root.removeAttribute("data-mode");
    }
    modeLabel.textContent = mode === "magenta" ? "Mode Magenta" : "Mode Kuning";
    modeBtn.setAttribute("aria-pressed", mode === "magenta" ? "true" : "false");
  }

  var saved = null;
  try { saved = localStorage.getItem("portofolio-mode"); } catch (e) { /* abaikan */ }
  setMode(saved === "magenta" ? "magenta" : "kuning");

  modeBtn.addEventListener("click", function () {
    var next = root.getAttribute("data-mode") === "magenta" ? "kuning" : "magenta";
    setMode(next);
    try { localStorage.setItem("portofolio-mode", next); } catch (e) { /* abaikan */ }
  });

  /* ---------- 7. Salin kontak ---------- */
  var toast = document.getElementById("toast");
  var toastTimer;

  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("show"); }, 1800);
  }

  document.querySelectorAll("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var value = btn.dataset.copy;
      var label = btn.dataset.label || "Teks";
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(
          function () { showToast(label + " disalin"); },
          function () { showToast("Gagal menyalin. Salin manual: " + value); }
        );
      } else {
        showToast("Salin manual: " + value);
      }
    });
  });

  /* ---------- 8. Lightbox: perbesar foto proyek ---------- */
  var lb = document.getElementById("lightbox");
  var lbImg = document.getElementById("lbImg");
  var lbStage = document.getElementById("lbStage");
  var lbCaption = document.getElementById("lbCaption");
  var lbZoom = document.getElementById("lbZoom");
  var level = 1;
  var fitW = 0;
  var MAX_LEVEL = 4;

  function applyZoom(keepCenter) {
    var rx = 0.5, ry = 0.5;
    if (keepCenter && lbStage.scrollWidth && lbStage.scrollHeight) {
      rx = (lbStage.scrollLeft + lbStage.clientWidth / 2) / lbStage.scrollWidth;
      ry = (lbStage.scrollTop + lbStage.clientHeight / 2) / lbStage.scrollHeight;
    }
    if (level <= 1) {
      lbImg.style.width = "";
      lbImg.style.maxWidth = "100%";
      lbImg.style.maxHeight = "100%";
    } else {
      lbImg.style.maxWidth = "none";
      lbImg.style.maxHeight = "none";
      lbImg.style.width = Math.round(fitW * level) + "px";
    }
    lbStage.classList.toggle("zoomed", level > 1);
    lbZoom.textContent = Math.round(level * 100) + "%";
    if (level > 1) {
      lbStage.scrollLeft = rx * lbStage.scrollWidth - lbStage.clientWidth / 2;
      lbStage.scrollTop = ry * lbStage.scrollHeight - lbStage.clientHeight / 2;
    }
  }

  function setLevel(next) {
    level = Math.min(MAX_LEVEL, Math.max(1, next));
    applyZoom(true);
  }

  function measureFit() {
    level = 1;
    applyZoom(false);
    fitW = lbImg.getBoundingClientRect().width;
  }

  function openLightbox(btn) {
    lbCaption.textContent = btn.dataset.caption || "";
    lbImg.alt = btn.dataset.alt || "";
    lbImg.onload = measureFit;
    lbImg.src = btn.dataset.full;
    if (typeof lb.showModal === "function") {
      lb.showModal();
    } else {
      window.open(btn.dataset.full, "_blank");
      return;
    }
    if (lbImg.complete) { requestAnimationFrame(measureFit); }
  }

  document.querySelectorAll(".shot").forEach(function (btn) {
    btn.addEventListener("click", function () { openLightbox(btn); });
  });

  document.getElementById("lbIn").addEventListener("click", function () { setLevel(level + 0.5); });
  document.getElementById("lbOut").addEventListener("click", function () { setLevel(level - 0.5); });
  document.getElementById("lbReset").addEventListener("click", function () { setLevel(1); });
  document.getElementById("lbClose").addEventListener("click", function () { lb.close(); });

  // klik di luar kotak menutup
  lb.addEventListener("click", function (e) { if (e.target === lb) lb.close(); });

  // klik foto: zoom masuk / kembali pas. Geser saat zoom untuk menggeser foto.
  var drag = null;
  lbStage.addEventListener("pointerdown", function (e) {
    if (level <= 1) return;
    drag = { x: e.clientX, y: e.clientY, sl: lbStage.scrollLeft, st: lbStage.scrollTop, moved: false };
    lbStage.setPointerCapture(e.pointerId);
    lbStage.classList.add("dragging");
  });
  lbStage.addEventListener("pointermove", function (e) {
    if (!drag) return;
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
    lbStage.scrollLeft = drag.sl - dx;
    lbStage.scrollTop = drag.st - dy;
  });
  function endDrag() { lbStage.classList.remove("dragging"); }
  lbStage.addEventListener("pointerup", endDrag);
  lbStage.addEventListener("pointercancel", endDrag);
  lbStage.addEventListener("click", function () {
    if (drag && drag.moved) { drag = null; return; }
    drag = null;
    setLevel(level > 1 ? 1 : 2.5);
  });

  // keyboard: + dan - untuk zoom, 0 untuk kembali pas
  lb.addEventListener("keydown", function (e) {
    if (e.key === "+" || e.key === "=") { setLevel(level + 0.5); }
    else if (e.key === "-") { setLevel(level - 0.5); }
    else if (e.key === "0") { setLevel(1); }
  });

  window.addEventListener("resize", function () { if (lb.open) measureFit(); });
})();
