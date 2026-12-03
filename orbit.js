/* ============================================================
   orbit.js — buku 3D + orbit (M2)
   Satu loop requestAnimationFrame, integrator pegas 4 substep.
   Tanpa dependensi. Fallback statis untuk reduced-motion / HP lemah.
   ============================================================ */

(function () {
  "use strict";

  var CHAPTERS = window.CHAPTERS || [];
  var TAU = Math.PI * 2;
  var STIFF = { x: 120, y: 120, z: 140, rx: 160, ry: 160, rz: 120, s: 170, o: 90, open: 110 };
  var DAMP = { x: 17, y: 17, z: 20, rx: 18, ry: 18, rz: 15, s: 21, o: 19, open: 20 };

  var container, heroEl, opts = {};
  var books = [];
  var BW = 160, BH = 212, BD = 13;
  var path = { a: 0, b: 0, r: 0, pts: [], cum: [], total: 0 };
  var cx = 0, cy = 0;
  var phase = 0, phaseV = 0;
  var mx = 0.5, my = 0.5;
  var raf = 0, last = 0, startedAt = 0, elapsed = 0;
  var staticMode = false, reduced = false;
  var fpsChecked = false, autoFallback = true;
  var winStart = 0, winFrames = 0, winAccum = 0, lowWindows = 0;
  var resizeQueued = false;
  var io = null, ro = null;
  var pausedByView = false, pausedByTab = false;
  var gx = 0;
  var pointerX = -9999, pointerY = -9999;

  function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  /* ---------- warna ---------- */

  function parseHex(hex) {
    var h = String(hex || "#141414").replace("#", "");
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    return {
      r: parseInt(h.slice(0, 2), 16) / 255,
      g: parseInt(h.slice(2, 4), 16) / 255,
      b: parseInt(h.slice(4, 6), 16) / 255
    };
  }

  function luminance(hex) {
    var c = parseHex(hex);
    function f(v) { return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
    return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
  }

  function contrast(a, b) {
    var l1 = luminance(a), l2 = luminance(b);
    var hi = Math.max(l1, l2), lo = Math.min(l1, l2);
    return (hi + 0.05) / (lo + 0.05);
  }

  function inkFor(cover, accent) {
    if (contrast(accent, cover) >= 4.5) return accent;
    return luminance(cover) > 0.42 ? "#141414" : "#f4f1ea";
  }

  /* ---------- jalur rounded-rectangle (arc-length) ---------- */

  function buildPath(a, b, r) {
    var pts = [];
    function add(x, y) { pts.push({ x: x, y: y }); }
    function arc(ccx, ccy, rr, a0, a1) {
      var steps = Math.max(5, Math.ceil(Math.abs(a1 - a0) * rr / 4));
      for (var i = 0; i <= steps; i++) {
        var ang = a0 + (a1 - a0) * (i / steps);
        add(ccx + Math.cos(ang) * rr, ccy + Math.sin(ang) * rr);
      }
    }
    add(-a + r, -b);
    add(a - r, -b);
    arc(a - r, -b + r, r, -Math.PI / 2, 0);
    add(a, b - r);
    arc(a - r, b - r, r, 0, Math.PI / 2);
    add(-a + r, b);
    arc(-a + r, b - r, r, Math.PI / 2, Math.PI);
    add(-a, -b + r);
    arc(-a + r, -b + r, r, Math.PI, Math.PI * 1.5);

    var cum = [0];
    for (var j = 1; j < pts.length; j++) {
      var dx = pts[j].x - pts[j - 1].x;
      var dy = pts[j].y - pts[j - 1].y;
      cum[j] = cum[j - 1] + Math.sqrt(dx * dx + dy * dy);
    }
    return { a: a, b: b, r: r, pts: pts, cum: cum, total: cum[cum.length - 1] || 1 };
  }

  function pointAt(t) {
    t = ((t % 1) + 1) % 1;
    var s = t * path.total;
    var lo = 0, hi = path.cum.length - 1;
    while (lo < hi - 1) {
      var mid = (lo + hi) >> 1;
      if (path.cum[mid] <= s) lo = mid; else hi = mid;
    }
    var seg = path.cum[hi] - path.cum[lo] || 1;
    var f = (s - path.cum[lo]) / seg;
    return {
      x: lerp(path.pts[lo].x, path.pts[hi].x, f),
      y: lerp(path.pts[lo].y, path.pts[hi].y, f)
    };
  }

  function tangentAt(t) {
    var p1 = pointAt(t - 0.002);
    var p2 = pointAt(t + 0.002);
    return { x: p2.x - p1.x, y: p2.y - p1.y };
  }

  /* ---------- ukuran ---------- */

  function computeSize() {
    var vw = window.innerWidth;
    if (vw < 760) {
      BW = Math.min(vw * 0.23, 108);
    } else {
      BW = clamp(vw * 0.11, 110, 200);
    }
    BH = BW * 1.327;
    BD = BW * 0.085;
  }

  function measure() {
    if (!container) return;
    var rect = container.getBoundingClientRect();
    var w = rect.width || window.innerWidth;
    var h = rect.height || window.innerHeight;
    cx = w / 2;
    cy = h / 2;

    var a = Math.max(96, (w - BW) / 2 - 8);
    var b = Math.max(70, (h - BH) / 2 - 10);
    a = Math.min(a, 680);
    b = Math.min(b, 350);
    var r = Math.min(a, b) * 0.42;
    path = buildPath(a, b, r);

    books.forEach(function (bk) {
      bk.el.style.setProperty("--bw", BW.toFixed(2) + "px");
      bk.el.style.setProperty("--bh", BH.toFixed(2) + "px");
      bk.el.style.setProperty("--bd", BD.toFixed(2) + "px");
      if (!bk.placed) {
        bk.x = cx; bk.y = cy;
        bk.placed = true;
      }
    });
  }

  /* ---------- markup buku ---------- */

  function bookHTML(ch) {
    var no = String(ch.no).padStart(2, "0");
    var cvNo = no;
    return (
      '<div class="book-shadow" aria-hidden="true"></div>' +
      '<div class="b3d">' +
        '<div class="face face-back"></div>' +
        '<div class="face face-spine"></div>' +
        '<div class="face face-fore"></div>' +
        '<div class="face face-top"></div>' +
        '<div class="face face-bottom"></div>' +
        '<div class="face face-page1" aria-hidden="true">' +
          '<span class="p1-kicker">Bab ' + no + '</span>' +
          '<span class="p1-title">' + escapeHTML(ch.title) + '</span>' +
          '<span class="p1-sum">' + escapeHTML(ch.summary) + '</span>' +
          '<span class="p1-foot">AI Room &middot; 2026</span>' +
        '</div>' +
        '<div class="face face-front">' +
          '<div class="cv">' +
            '<div class="cv-top"><span>AI Room</span><span>Bab ' + no + '</span></div>' +
            '<div class="cv-no">' + cvNo + '</div>' +
            '<div class="cv-title">' + escapeHTML(ch.short) + '</div>' +
            '<div class="cv-foot"><span>Artificial Intelligence</span><span>2026</span></div>' +
          '</div>' +
          '<div class="inside"></div>' +
        '</div>' +
      '</div>' +
      '<div class="book-tip">' + escapeHTML(ch.title) + '</div>'
    );
  }

  function escapeHTML(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function createBook(ch, i) {
    var el = document.createElement("div");
    el.className = "book";
    el.dataset.chapter = ch.id;
    el.style.setProperty("--bw", BW.toFixed(2) + "px");
    el.style.setProperty("--bh", BH.toFixed(2) + "px");
    el.style.setProperty("--bd", BD.toFixed(2) + "px");
    el.style.setProperty("--cover", ch.colors.cover);
    el.style.setProperty("--spine", ch.colors.spine);
    el.style.setProperty("--endpaper", ch.colors.accent);
    el.style.setProperty("--ink-on", inkFor(ch.colors.cover, ch.colors.accent));
    el.innerHTML = bookHTML(ch);

    el.addEventListener("pointerenter", function () { bk.hover = true; });
    el.addEventListener("pointerleave", function () { bk.hover = false; });
    el.addEventListener("click", function () {
      if (opts.onOpen) opts.onOpen(ch.id);
    });

    container.appendChild(el);

    var bk = {
      el: el,
      ch: ch,
      index: i,
      seed: (i * 0.6180339887) % 1,
      hover: false,
      placed: false,
      releaseAt: 380 + i * 80,
      x: 0, y: 0, z: -120, rx: 0, ry: 0, rz: (i - 2.5) * 4, s: 0.15, o: 0, open: 0,
      v: { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 0, o: 0, open: 0 }
    };
    books.push(bk);
    return bk;
  }

  /* ---------- integrator ---------- */

  function spring(bk, key, target, dt) {
    var acc = (target - bk[key]) * STIFF[key] - bk.v[key] * DAMP[key];
    bk.v[key] += acc * dt;
    bk[key] += bk.v[key] * dt;
  }

  function frame(now) {
    raf = 0;
    if (staticMode) return;

    var dtRaw = (now - last) / 1000;
    last = now;
    if (!isFinite(dtRaw) || dtRaw <= 0) dtRaw = 0.016;
    var dt = Math.min(dtRaw, 0.033);
    elapsed = now - startedAt;

    /* FPS check bertahap: fallback hanya jika empat jendela 1,5 detik berturut-turut
       benar-benar di bawah 32 fps. Frame yang di-throttle (> 200ms) diabaikan. */
    if (!fpsChecked && autoFallback) {
      if (elapsed > 3000) {
        if (!winStart) winStart = now;
        if (dtRaw < 0.2) {
          winFrames++;
          winAccum += dtRaw;
        }
        if (now - winStart > 1500) {
          if (winFrames >= 30) {
            var windowFps = 1 / (winAccum / winFrames);
            if (windowFps < 32) lowWindows++; else lowWindows = 0;
            if (lowWindows >= 4) {
              fpsChecked = true;
              staticFallback("fps");
              return;
            }
          }
          winStart = now;
          winFrames = 0;
          winAccum = 0;
        }
      }
    }

    phase += (0.035 + phaseV) * dt;
    phaseV *= Math.pow(0.93, dt * 60);
    if (Math.abs(phaseV) < 0.0002) phaseV = 0;
    gx = (mx - 0.5) * 2;

    var tSec = elapsed / 1000;
    var sub = 4;
    var h = dt / sub;

    for (var i = 0; i < books.length; i++) {
      var bk = books[i];
      var depth = 0.6 + bk.seed * 0.8;
      var released = elapsed > bk.releaseAt;
      var p = pointAt(phase / TAU + i / 6 + bk.seed * 0.002);
      var tg = tangentAt(phase / TAU + i / 6 + bk.seed * 0.002);
      var bob = Math.sin(tSec * 0.7 + i * 1.7) * 5;

      var targetX = released ? cx + p.x + (mx - 0.5) * 26 * (depth - 0.45) : cx;
      var targetY = released ? cy + p.y + bob + (my - 0.5) * 16 * (depth - 0.45) : cy;

      /* Repel halus dari kursor */
      if (released && pointerX > -5000) {
        var rdx = targetX - pointerX;
        var rdy = targetY - pointerY;
        var rdist = Math.sqrt(rdx * rdx + rdy * rdy);
        var radius = 150 + depth * 50;
        if (rdist > 0.5 && rdist < radius) {
          var force = (1 - rdist / radius) * 20;
          targetX += (rdx / rdist) * force;
          targetY += (rdy / rdist) * force;
        }
      }
      var hoverLift = bk.hover ? 70 : 0;
      var targetZ = released ? (depth - 1) * 82 + hoverLift + bob * 0.4 : -140;
      var targetS = released ? (0.86 + depth * 0.09) * (bk.hover ? 1.07 : 1) : 0.15;
      var targetO = released ? 1 : 0;
      var targetRX = (my - 0.5) * -16 * (0.55 + depth * 0.55);
      var targetRY = (mx - 0.5) * 22 * (0.55 + depth * 0.55);
      var targetRZ = clamp(Math.atan2(tg.y, tg.x) * 57.2958 * 0.07, -9, 9) + (bk.seed - 0.5) * 5;
      var targetOpen = bk.hover ? 0.24 : 0;

      for (var s = 0; s < sub; s++) {
        spring(bk, "x", targetX, h);
        spring(bk, "y", targetY, h);
        spring(bk, "z", targetZ, h);
        spring(bk, "rx", targetRX, h);
        spring(bk, "ry", targetRY, h);
        spring(bk, "rz", targetRZ, h);
        spring(bk, "s", targetS, h);
        spring(bk, "o", targetO, h);
        spring(bk, "open", targetOpen, h);
      }

      bk.el.style.transform =
        "translate3d(" + (bk.x - BW / 2).toFixed(2) + "px," + (bk.y - BH / 2).toFixed(2) + "px," + bk.z.toFixed(2) + "px) " +
        "rotateZ(" + bk.rz.toFixed(2) + "deg) rotateX(" + bk.rx.toFixed(2) + "deg) rotateY(" + bk.ry.toFixed(2) + "deg) " +
        "scale(" + Math.max(0.05, bk.s).toFixed(3) + ")";
      bk.el.style.opacity = clamp(bk.o, 0, 1).toFixed(3);
      bk.el.style.zIndex = String(Math.round(30 + bk.z * 0.22 + bk.seed * 8));
      bk.el.style.setProperty("--open", bk.open.toFixed(3));
      bk.el.style.setProperty("--gx", gx.toFixed(3));
    }

    raf = requestAnimationFrame(frame);
  }

  function start() {
    if (staticMode || raf) return;
    last = performance.now();
    if (!startedAt) startedAt = last;
    raf = requestAnimationFrame(frame);
  }

  function stop() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }

  function maybeStart() {
    if (staticMode) return;
    if (pausedByView || pausedByTab) return;
    if (document.hidden) return;
    start();
  }

  /* ---------- fallback statis ---------- */

  function staticFallback(reason) {
    if (staticMode) return;
    staticMode = true;
    stop();
    container.classList.add("static");
    container.style.opacity = "";
    if (heroEl) heroEl.classList.add("has-static");

    var small = window.innerWidth < 760
      ? Math.max(40, Math.min(56, (window.innerWidth - 51) / 6))
      : 112;
    var sw = small, sh = small * 1.327, sd = small * 0.085;
    books.forEach(function (bk) {
      bk.el.style.transform = "";
      bk.el.style.opacity = "";
      bk.el.style.zIndex = "";
      bk.el.style.setProperty("--bw", sw + "px");
      bk.el.style.setProperty("--bh", sh + "px");
      bk.el.style.setProperty("--bd", sd + "px");
      bk.el.style.setProperty("--open", "0");
    });
    container.dataset.fallback = reason || "static";
  }

  /* ---------- interaksi ---------- */

  function onPointerMove(e) {
    if (!heroEl) return;
    var r = heroEl.getBoundingClientRect();
    mx = clamp((e.clientX - r.left) / r.width, 0, 1);
    my = clamp((e.clientY - r.top) / r.height, 0, 1);
    pointerX = e.clientX - r.left;
    pointerY = e.clientY - r.top;
  }

  function onPointerLeave() {
    mx = 0.5;
    my = 0.5;
    pointerX = -9999;
    pointerY = -9999;
  }

  function onWheel(e) {
    if (staticMode) return;
    phaseV += e.deltaY * 0.00009;
    phaseV = clamp(phaseV, -3.5, 3.5);
  }

  function onVisibility() {
    pausedByTab = document.hidden;
    if (pausedByTab) stop(); else maybeStart();
  }

  function queueMeasure() {
    if (resizeQueued) return;
    resizeQueued = true;
    requestAnimationFrame(function () {
      resizeQueued = false;
      computeSize();
      measure();
    });
  }

  /* ---------- API publik ---------- */

  function init(options) {
    opts = options || {};
    container = document.getElementById("orbit");
    heroEl = document.getElementById("hero");
    if (!container || !heroEl || !CHAPTERS.length) return;

    reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    try {
      autoFallback = new URLSearchParams(window.location.search).get("fallback") !== "off";
    } catch (err) { autoFallback = true; }
    computeSize();

    CHAPTERS.forEach(function (ch, i) { createBook(ch, i); });
    measure();

    if (reduced) {
      staticFallback("reduced-motion");
      return;
    }

    heroEl.addEventListener("pointermove", onPointerMove, { passive: true });
    heroEl.addEventListener("pointerleave", onPointerLeave, { passive: true });
    heroEl.addEventListener("wheel", onWheel, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    if ("ResizeObserver" in window) {
      ro = new ResizeObserver(queueMeasure);
      ro.observe(container);
    } else {
      window.addEventListener("resize", queueMeasure);
    }

    if ("IntersectionObserver" in window) {
      io = new IntersectionObserver(function (entries) {
        pausedByView = !entries[0].isIntersecting;
        if (pausedByView) stop(); else maybeStart();
      }, { rootMargin: "160px 0px" });
      io.observe(heroEl);
    }

    startedAt = performance.now();
    start();
  }

  function shuffle() {
    if (staticMode) return;
    phase += 1.4 + Math.random() * 2.2;
    phaseV += 0.9;
    books.forEach(function (bk, i) {
      bk.v.rz += (i % 2 ? 1 : -1) * (110 + Math.random() * 90);
      bk.v.s += (Math.random() - 0.5) * 0.5;
      bk.seed = (bk.seed + 0.11 + Math.random() * 0.35) % 1;
    });
  }

  function celebrate() {
    if (staticMode) return;
    phaseV += 3.1;
    books.forEach(function (bk) {
      bk.v.rz += (Math.random() > 0.5 ? 1 : -1) * 200;
      bk.v.z += 140;
    });
  }

  function kick(mode) {
    if (staticMode) return;
    var boost = mode === "orbit" ? 1 : -0.6;
    phaseV += 1.9 * boost;
    books.forEach(function (bk, i) {
      bk.v.rz += (i % 2 ? 1 : -1) * 75 * boost;
      bk.v.z += 50 * boost;
      bk.v.s += mode === "orbit" ? 0.07 : -0.04;
    });
  }

  window.Orbit = {
    init: init,
    shuffle: shuffle,
    celebrate: celebrate,
    kick: kick,
    refresh: queueMeasure,
    isStatic: function () { return staticMode; }
  };
})();
