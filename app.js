/* ============================================================
   app.js — init, akordeon, pencarian, progres, toast
   ============================================================ */

(function () {
  "use strict";

  var SITE = window.SITE || {};
  var CHAPTERS = window.CHAPTERS || [];
  var body = document.body;
  var PROGRESS_KEY = "airoom.progress.v1";
  var RING_LEN = 47.12;

  var el = {};
  var revealObs = null;
  var state = {
    open: null,
    reading: false,
    done: new Set(),
    results: [],
    activeResult: -1,
    searchOpen: false,
    progressOpen: false,
    index: []
  };
  var toastTimer = 0;

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function pad(n) { return String(n).padStart(2, "0"); }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function normalize(s) {
    return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }

  function reducedMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function hexRgb(hex) {
    var h = String(hex || "").replace("#", "");
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    return [0, 1, 2].map(function (i) { return parseInt(h.slice(i * 2, i * 2 + 2), 16) || 0; });
  }

  function hexLum(hex) {
    var c = hexRgb(hex).map(function (v) {
      var x = v / 255;
      return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }

  function contrast(a, b) {
    var x = hexLum(a), y = hexLum(b);
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  }

  function mixHex(a, b, t) {
    var ca = hexRgb(a), cb = hexRgb(b);
    return "#" + ca.map(function (v, i) {
      return Math.round(v + (cb[i] - v) * t).toString(16).padStart(2, "0");
    }).join("");
  }

  function accentInk(cover, accent) {
    if (contrast(accent, cover) >= 4.5) return accent;
    return hexLum(cover) > 0.42 ? "#141414" : "#f4f1ea";
  }

  function paperAccent(accent) {
    var paper = "#f4f1ea";
    if (contrast(accent, paper) >= 3.2) return accent;
    for (var t = 0.25; t <= 0.85; t += 0.1) {
      var mixed = mixHex(accent, "#141414", t);
      if (contrast(mixed, paper) >= 3.2) return mixed;
    }
    return "#141414";
  }

  function chapterMinutes(ch) {
    var words = 0;
    (ch.blocks || []).forEach(function (b) {
      var text = blockText(b);
      if (text && text.trim()) words += text.trim().split(/\s+/).length;
    });
    return Math.max(1, Math.round(words / 200));
  }

  /* ------------------------------------------------------------
     Boot
     ------------------------------------------------------------ */

  function init() {
    cacheEls();
    renderMeta();
    renderChapters();
    renderChips();
    buildIndex();
    buildMiniBook();
    initProgress();
    initReveal();
    bindEvents();
    initOrbit();
    updateScrollState();
    handleHash();
  }

  function cacheEls() {
    el.chapterList = $("#chapterList");
    el.chips = $("#chips");
    el.counter = $("#counter");
    el.chaptersMeta = $("#chaptersMeta");
    el.progress = $("#progress");
    el.progressBtn = $("#progressBtn");
    el.progressMenu = $("#progressMenu");
    el.progressList = $("#progressList");
    el.progressCount = $("#progressCount");
    el.progressHint = $("#progressHint");
    el.progressReset = $("#progressReset");
    el.ringFill = $("#ringFill");
    el.searchbar = $("#searchbar");
    el.searchInput = $("#searchInput");
    el.searchResults = $("#searchResults");
    el.searchStatus = $("#searchStatus");
    el.startBtn = $("#startBtn");
    el.wordmark = $("#wordmark");
    el.toast = $("#toast");
    el.authors = $("#authors");
    el.year = $("#year");
    el.miniBook = $("#miniBook");
    el.miniCover = $("#miniCover");
    el.miniNo = $("#miniNo");
    el.miniLabel = $("#miniLabel");
    el.miniPageNo = $("#miniPageNo");
    el.footer = $(".footer");
    el.readbar = $("#readbar");
    el.readbarFill = $("#readbarFill");
  }

  function renderMeta() {
    document.title = (SITE.name || "AI Room") + " — " + (SITE.title || "Artificial Intelligence");
    if (el.counter) el.counter.textContent = CHAPTERS.length + " bab · " + (SITE.authors || []).length + " penyusun";
    if (el.chaptersMeta) {
      var totalMin = CHAPTERS.reduce(function (sum, ch) { return sum + chapterMinutes(ch); }, 0);
      el.chaptersMeta.textContent = CHAPTERS.length + " bab · ± " + totalMin + " menit baca";
    }
    if (el.year) el.year.textContent = SITE.year || new Date().getFullYear();

    if (el.authors) {
      el.authors.innerHTML = (SITE.authors || []).map(function (a) {
        return '<li class="author"><span class="author-name">' + esc(a.name) +
          '</span><span class="author-nim">NIM ' + esc(a.nim) + "</span></li>";
      }).join("");
    }
  }

  /* ------------------------------------------------------------
     Render bab + blok
     ------------------------------------------------------------ */

  function renderChapters() {
    var html = CHAPTERS.map(function (ch, ci) {
      var next = CHAPTERS[ci + 1];
      return '<section class="chapter" id="' + esc(ch.id) + '" style="--accent:' + esc(ch.colors.accent) + ';--mark:' + esc(paperAccent(ch.colors.accent)) + '">' +
        '<button class="chapter-header" id="' + esc(ch.id) + '-header" type="button" aria-expanded="false" aria-controls="' + esc(ch.id) + '-panel">' +
          '<span class="ch-no"><span class="ch-dot" aria-hidden="true"></span>' + pad(ch.no) + "</span>" +
          '<span class="ch-title-wrap"><span class="ch-title">' + esc(ch.title) + '</span><span class="ch-time" aria-hidden="true">±' + chapterMinutes(ch) + ' mnt</span><span class="ch-done" aria-hidden="true">✓ Selesai</span></span>' +
          '<span class="ch-mark" aria-hidden="true"><svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M8 3v10M3 8h10"/></svg></span>' +
        "</button>" +
        '<div class="chapter-panel" id="' + esc(ch.id) + '-panel" role="region" aria-labelledby="' + esc(ch.id) + '-header">' +
          '<div class="panel-inner"><div class="panel-pad">' +
            blocksHTML(ch) +
            footHTML(ch, next) +
          "</div></div>" +
        "</div>" +
      "</section>";
    }).join("");

    el.chapterList.innerHTML = html;

    $all(".chapter-panel", el.chapterList).forEach(function (p) { p.inert = true; });
  }

  function blocksHTML(ch) {
    var leadDone = false;
    return ch.blocks.map(function (b, i) {
      var lead = "";
      if (!leadDone && b.type === "p") { lead = " is-lead"; leadDone = true; }
      return '<div class="block' + lead + '" data-b="' + esc(b.type) + '" id="' + esc(ch.id) + "-b" + i + '" style="--i:' + (i % 4) + '">' + blockHTML(b) + "</div>";
    }).join("");
  }

  function blockHTML(b) {
    switch (b.type) {
      case "p":
        return "<p>" + esc(b.text) + "</p>";
      case "h3":
        return "<h3>" + esc(b.text) + "</h3>";
      case "h4":
        return "<h4>" + esc(b.text) + "</h4>";
      case "list":
        return "<ul>" + (b.items || []).map(function (x, j) { return '<li style="--j:' + j + '">' + esc(x) + "</li>"; }).join("") + "</ul>";
      case "timeline":
        return '<div class="timeline">' +
          (b.title ? '<p class="timeline-title">' + esc(b.title) + "</p>" : "") +
          (b.items || []).map(function (x, j) {
            return '<div class="timeline-item" style="--j:' + j + '"><span class="tl-year">' + esc(x.year) + '</span><p class="tl-text">' + esc(x.text) + "</p></div>";
          }).join("") +
        "</div>";
      case "termlist":
        return '<dl class="termlist">' + (b.items || []).map(function (x, j) {
          return '<div class="termlist-row" style="--j:' + j + '"><dt>' + esc(x.term) + "</dt><dd>" + esc(x.text) + "</dd></div>";
        }).join("") + "</dl>";
      case "callout":
        return '<div class="callout"><span class="callout-label">' + esc(b.label) + '</span><p class="callout-text">' + esc(b.text) + "</p></div>";
      case "note":
        return '<div class="note">' + esc(b.text) + "</div>";
      case "diagram":
        return '<div class="diagram" role="img" aria-label="Diagram bersarang: ' + esc((b.layers || []).join(" berisi ")) + '">' +
          (b.layers || []).map(function (label, i) {
            return '<div class="dg-layer dg-' + (i + 1) + '" style="--j:' + i + '"><span>' + esc(label) + "</span></div>";
          }).join("") +
        "</div>";
      case "compare":
        return '<div class="compare">' + (b.cols || []).map(function (col, j) {
          return '<div class="cmp" data-tone="' + esc(col.tone) + '" style="--j:' + j + '">' +
            '<p class="cmp-label">' + esc(col.label) + "</p><ul>" +
            (col.items || []).map(function (x, k) { return '<li style="--j:' + k + '">' + esc(x) + "</li>"; }).join("") +
            "</ul></div>";
        }).join("") + "</div>";
      case "competency":
        return '<div class="competency">' + (b.items || []).map(function (x, i) {
          return '<div class="comp-card" style="--j:' + i + '"><span class="comp-no">' + pad(i + 1) + '</span><span class="comp-text">' + esc(x) + '</span><span class="comp-bar" aria-hidden="true"></span></div>';
        }).join("") + "</div>";
      default:
        return "<p>" + esc(b.text || "") + "</p>";
    }
  }

  function footHTML(ch, next) {
    var nextLabel = next ? "Bab berikutnya" : "Kembali ke atas";
    return '<div class="chapter-foot">' +
      '<button class="btn-done" type="button" data-done="' + esc(ch.id) + '" aria-pressed="false">' +
        '<span class="done-check" aria-hidden="true"></span><span class="done-label">Tandai selesai</span>' +
      "</button>" +
      '<button class="copy-btn" type="button" data-copy="' + esc(ch.id) + '">Salin tautan</button>' +
      '<button class="next-btn" type="button" data-next="' + esc(next ? next.id : "") + '">' +
        "<span>" + nextLabel + '</span><svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8h9M8.5 3.5 13 8l-4.5 4.5"/></svg>' +
      "</button>" +
    "</div>";
  }

  function renderChips() {
    el.chips.innerHTML = CHAPTERS.map(function (ch) {
      return '<button class="chip" type="button" data-ch="' + esc(ch.id) + '">' +
        '<span class="chip-no">' + pad(ch.no) + '</span><span>' + esc(ch.short) + "</span></button>";
    }).join("");
  }

  function buildMiniBook() {
    if (!el.miniBook || !el.miniCover) return;

    function paint(i) {
      var ch = CHAPTERS[i];
      if (!ch) return;
      el.miniCover.style.setProperty("--cover", ch.colors.cover);
      el.miniCover.style.setProperty("--ink-on", accentInk(ch.colors.cover, ch.colors.accent));
      if (el.miniNo) el.miniNo.textContent = pad(ch.no);
      if (el.miniLabel) el.miniLabel.textContent = ch.short;
      if (el.miniPageNo) el.miniPageNo.textContent = pad(ch.no);
    }

    var idx = 0;
    paint(idx);

    window.setInterval(function () {
      if (document.hidden || !CHAPTERS.length) return;
      el.miniBook.classList.add("turning");
      window.setTimeout(function () {
        idx = (idx + 1) % CHAPTERS.length;
        paint(idx);
      }, 400);
      window.setTimeout(function () {
        el.miniBook.classList.remove("turning");
      }, 900);
    }, 2600);

    el.miniBook.addEventListener("click", function () {
      if (window.Orbit) window.Orbit.shuffle();
      toast("Rak diacak");
    });
  }

  /* ------------------------------------------------------------
     Reveal saat discroll
     ------------------------------------------------------------ */

  function revealNow(node) {
    if (node) node.classList.add("is-in");
  }

  function initReveal() {
    var nodes = $all(".block", el.chapterList);
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

    document.documentElement.classList.add("motion-ready");

    if (!("IntersectionObserver" in window) || reduce.matches) {
      nodes.forEach(revealNow);
      return;
    }

    revealObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        revealNow(entry.target);
        revealObs.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -7% 0px", threshold: 0.08 });

    nodes.forEach(function (n) { revealObs.observe(n); });

    if (reduce.addEventListener) {
      reduce.addEventListener("change", function (e) {
        if (e.matches) nodes.forEach(revealNow);
      });
    }
  }

  /* ------------------------------------------------------------
     Indeks pencarian
     ------------------------------------------------------------ */

  function blockText(b) {
    switch (b.type) {
      case "p": case "h3": case "h4": case "note":
        return b.text || "";
      case "list": case "competency":
        return (b.items || []).join(" ");
      case "timeline":
        return (b.title ? b.title + " " : "") + (b.items || []).map(function (x) { return x.year + " " + x.text; }).join(" ");
      case "termlist":
        return (b.items || []).map(function (x) { return x.term + " " + x.text; }).join(" ");
      case "callout":
        return (b.label ? b.label + " " : "") + (b.text || "");
      case "diagram":
        return (b.layers || []).join(" ");
      case "compare":
        return (b.cols || []).map(function (c) { return c.label + " " + (c.items || []).join(" "); }).join(" ");
      default:
        return b.text || "";
    }
  }

  function buildIndex() {
    var index = [];
    CHAPTERS.forEach(function (ch) {
      var label = "Bab " + pad(ch.no) + " · " + ch.short;
      index.push({
        chapterId: ch.id,
        blockId: null,
        label: label,
        text: ch.title,
        weight: 120
      });
      ch.blocks.forEach(function (b, i) {
        var text = blockText(b);
        if (!text || !text.trim()) return;
        index.push({
          chapterId: ch.id,
          blockId: ch.id + "-b" + i,
          label: label,
          text: text,
          weight: b.type === "h3" ? 60 : (b.type === "h4" ? 40 : 0)
        });
      });
    });
    state.index = index;
  }

  function highlight(text, query) {
    var nt = normalize(text);
    var nq = normalize(query);
    if (!nq) return esc(text);
    var out = "", i = 0, at;
    while ((at = nt.indexOf(nq, i)) !== -1) {
      out += esc(text.slice(i, at)) + "<mark>" + esc(text.slice(at, at + nq.length)) + "</mark>";
      i = at + nq.length;
    }
    return out + esc(text.slice(i));
  }

  function snippet(text, query) {
    var nt = normalize(text);
    var nq = normalize(query);
    var at = nt.indexOf(nq);
    if (at === -1) return esc(text.slice(0, 110));
    var start = Math.max(0, at - 38);
    var end = Math.min(text.length, at + nq.length + 82);
    return (start > 0 ? "…" : "") + highlight(text.slice(start, end), query) + (end < text.length ? "…" : "");
  }

  function runSearch(query) {
    var q = String(query || "").trim();
    if (!q) { closeSearch(); return; }
    var nq = normalize(q);
    var hits = [];

    state.index.forEach(function (entry) {
      var nt = normalize(entry.text);
      var at = nt.indexOf(nq);
      if (at === -1) return;
      hits.push({
        entry: entry,
        score: entry.weight + (at === 0 ? 24 : 0) - Math.min(at, 80) * 0.1
      });
    });

    hits.sort(function (a, b) { return b.score - a.score; });
    state.results = hits.slice(0, 8).map(function (h) {
      return {
        chapterId: h.entry.chapterId,
        blockId: h.entry.blockId,
        label: h.entry.label,
        html: snippet(h.entry.text, q)
      };
    });
    state.activeResult = state.results.length ? 0 : -1;
    renderResults();
  }

  function renderResults() {
    if (!state.results.length) {
      el.searchResults.innerHTML = '<div class="search-empty"><b>Tidak ada materi yang cocok…</b>Coba kata lain, istilah yang lebih singkat, atau periksa ejaan.</div>';
      state.searchOpen = true;
      el.searchResults.hidden = false;
      el.searchInput.setAttribute("aria-expanded", "true");
      el.searchInput.removeAttribute("aria-activedescendant");
      el.searchStatus.textContent = "Tidak ada hasil.";
      return;
    }

    el.searchResults.innerHTML = state.results.map(function (r, i) {
      return '<button class="search-result' + (i === state.activeResult ? " is-active" : "") + '" type="button" role="option" id="sr-' + i +
        '" data-i="' + i + '" aria-selected="' + (i === state.activeResult ? "true" : "false") + '">' +
        '<span class="sr-chapter">' + esc(r.label) + '</span><span class="sr-snippet">' + r.html + "</span></button>";
    }).join("");

    state.searchOpen = true;
    el.searchResults.hidden = false;
    el.searchInput.setAttribute("aria-expanded", "true");
    el.searchInput.setAttribute("aria-activedescendant", "sr-" + state.activeResult);
    el.searchStatus.textContent = state.results.length + " hasil ditemukan.";
  }

  function closeSearch() {
    if (!el.searchResults) return;
    state.searchOpen = false;
    el.searchResults.hidden = true;
    el.searchInput.setAttribute("aria-expanded", "false");
    el.searchInput.removeAttribute("aria-activedescendant");
  }

  function moveResult(delta) {
    if (!state.searchOpen || !state.results.length) return;
    state.activeResult = (state.activeResult + delta + state.results.length) % state.results.length;
    var nodes = $all(".search-result", el.searchResults);
    nodes.forEach(function (n, i) {
      var on = i === state.activeResult;
      n.classList.toggle("is-active", on);
      n.setAttribute("aria-selected", on ? "true" : "false");
    });
    el.searchInput.setAttribute("aria-activedescendant", "sr-" + state.activeResult);
    var active = nodes[state.activeResult];
    if (active && active.scrollIntoView) active.scrollIntoView({ block: "nearest" });
  }

  function chooseResult(i) {
    var r = state.results[i];
    if (!r) return;
    closeSearch();
    openChapter(r.chapterId, { blockId: r.blockId, scroll: true, focus: true });
  }

  /* ------------------------------------------------------------
     Progres belajar
     ------------------------------------------------------------ */

  function loadProgress() {
    var set = new Set();
    try {
      var raw = window.localStorage.getItem(PROGRESS_KEY);
      var arr = raw ? JSON.parse(raw) : [];
      if (Array.isArray(arr)) {
        arr.forEach(function (id) {
          if (CHAPTERS.some(function (c) { return c.id === id; })) set.add(id);
        });
      }
    } catch (err) {
      return new Set();
    }
    return set;
  }

  function saveProgress() {
    try {
      window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(Array.from(state.done)));
    } catch (err) { /* storage diblokir — tampilan tetap berjalan */ }
  }

  function initProgress() {
    state.done = loadProgress();
    updateProgressUI();
  }

  function updateProgressUI() {
    var total = CHAPTERS.length || 1;
    var done = state.done.size;

    $all(".chapter", el.chapterList).forEach(function (sec) {
      var isDone = state.done.has(sec.id);
      sec.classList.toggle("done", isDone);
      var btn = $(".btn-done", sec);
      if (btn) {
        btn.setAttribute("aria-pressed", isDone ? "true" : "false");
        var label = $(".done-label", btn);
        if (label) label.textContent = isDone ? "Selesai" : "Tandai selesai";
      }
    });

    if (el.progressCount) el.progressCount.textContent = done + "/" + total;
    if (el.ringFill) el.ringFill.style.strokeDashoffset = (RING_LEN * (1 - done / total)).toFixed(2);
    if (el.progressHint) {
      el.progressHint.textContent = done === total ? "Semua bab selesai." : done + " dari " + total + " bab selesai.";
    }
    if (el.progressList) {
      el.progressList.innerHTML = CHAPTERS.map(function (ch) {
        var isDone = state.done.has(ch.id);
        return '<button class="progress-item" type="button" data-ch="' + esc(ch.id) + '" data-done="' + isDone + '" aria-pressed="' + isDone + '">' +
          '<span class="pi-no">' + pad(ch.no) + '</span>' +
          '<span class="pi-title">' + esc(ch.short) + '</span>' +
          '<span class="pi-check" aria-hidden="true">✓</span>' +
        "</button>";
      }).join("");
    }
  }

  function toggleDone(id) {
    if (!id) return;
    var wasDone = state.done.has(id);
    if (wasDone) state.done.delete(id); else state.done.add(id);
    saveProgress();
    updateProgressUI();

    if (!wasDone && state.done.size === CHAPTERS.length) {
      toast("Semua bab selesai.");
      if (window.Orbit) window.Orbit.celebrate();
    } else {
      toast(wasDone ? "Tanda selesai dibatalkan" : "Bab ditandai selesai");
    }
  }

  /* ------------------------------------------------------------
     Akordeon
     ------------------------------------------------------------ */

  function setExpanded(id, open) {
    var sec = document.getElementById(id);
    if (!sec) return;
    var btn = document.getElementById(id + "-header");
    var panel = document.getElementById(id + "-panel");
    if (btn) btn.setAttribute("aria-expanded", open ? "true" : "false");
    sec.classList.toggle("open", open);
    if (panel) panel.inert = !open;
  }

  function openChapter(id, options) {
    options = options || {};
    var sec = document.getElementById(id);
    if (!sec) return;

    if (state.open && state.open !== id) setExpanded(state.open, false);

    var already = state.open === id;
    if (!already) {
      state.open = id;
      setExpanded(id, true);
      if (options.updateHash !== false) setHash(id);
    }

    var accent = sec.style.getPropertyValue("--accent") || "#141414";
    document.documentElement.style.setProperty("--active-accent", accent);

    setReading(true);
    updateReadProgress();

    var delay = reducedMotion() ? 40 : 680;
    window.setTimeout(function () {
      if (state.open !== id) return;
      if (options.blockId) {
        var block = document.getElementById(options.blockId);
        if (block) {
          scrollToEl(block, 26);
          flashBlock(block);
        }
      } else {
        var head = document.getElementById(id + "-header");
        if (head) scrollToEl(head, 14);
      }
      if (options.focus) {
        var header = document.getElementById(id + "-header");
        if (header) header.focus({ preventScroll: true });
      }
    }, delay);
  }

  function closeChapter() {
    if (!state.open) return;
    var id = state.open;
    setExpanded(id, false);
    state.open = null;
    clearHash(id);
    updateReadProgress();
  }

  function flashBlock(block) {
    if (!block) return;
    revealNow(block);
    block.classList.remove("is-flash");
    void block.offsetWidth;
    block.classList.add("is-flash");
    window.setTimeout(function () { block.classList.remove("is-flash"); }, 1800);
  }

  function scrollToEl(target, extra) {
    if (!target) return;
    var bar = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--bar")) || 66;
    var top = target.getBoundingClientRect().top + window.pageYOffset - bar - (extra == null ? 16 : extra);
    window.scrollTo({ top: Math.max(0, top), behavior: reducedMotion() ? "auto" : "smooth" });
  }

  function setReading(on) {
    state.reading = !!on;
    body.classList.toggle("reading", state.reading);
    $all(".mode-switch button").forEach(function (b) {
      b.setAttribute("aria-pressed", String((b.dataset.mode === "read") === state.reading));
    });
  }

  /* ------------------------------------------------------------
     Hash URL
     ------------------------------------------------------------ */

  function setHash(id) {
    if (location.hash === "#" + id) return;
    try {
      history.replaceState(null, "", "#" + id);
    } catch (err) {
      try { location.hash = id; } catch (err2) { /* diabaikan */ }
    }
  }

  function clearHash(id) {
    if (location.hash !== "#" + id) return;
    try {
      history.replaceState(null, "", location.pathname + location.search);
    } catch (err) { /* diabaikan */ }
  }

  function handleHash() {
    var m = /^#(bab-\d+)$/.exec(location.hash);
    if (!m) return;
    if (!document.getElementById(m[1])) return;
    window.setTimeout(function () {
      openChapter(m[1], { scroll: true, updateHash: false });
    }, 180);
  }

  /* ------------------------------------------------------------
     Toast + salin tautan
     ------------------------------------------------------------ */

  function toast(message) {
    if (!el.toast) return;
    el.toast.textContent = message;
    el.toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      el.toast.classList.remove("show");
    }, 2800);
  }

  function copyLink(id) {
    if (!id) return;
    var url = location.href.split("#")[0] + "#" + id;

    function ok() { toast("Tautan bab disalin"); }
    function fallback() {
      try {
        var ta = document.createElement("textarea");
        ta.value = url;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.left = "-9999px";
        document.body.appendChild(ta);
        ta.select();
        var success = document.execCommand("copy");
        document.body.removeChild(ta);
        if (success) ok(); else toast("Tidak dapat menyalin tautan");
      } catch (err) {
        toast("Tidak dapat menyalin tautan");
      }
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(ok).catch(fallback);
    } else {
      fallback();
    }
  }

  /* ------------------------------------------------------------
     Menu progres
     ------------------------------------------------------------ */

  function openProgress() {
    if (!el.progressMenu) return;
    closeSearch();
    state.progressOpen = true;
    el.progressMenu.hidden = false;
    el.progressBtn.setAttribute("aria-expanded", "true");
  }

  function closeProgress() {
    if (!el.progressMenu) return;
    state.progressOpen = false;
    el.progressMenu.hidden = true;
    el.progressBtn.setAttribute("aria-expanded", "false");
  }

  function toggleProgress() {
    if (state.progressOpen) closeProgress(); else openProgress();
  }

  /* ------------------------------------------------------------
     Orbit
     ------------------------------------------------------------ */

  function initOrbit() {
    if (!window.Orbit) return;
    window.Orbit.init({
      onOpen: function (id) {
        closeSearch();
        closeProgress();
        openChapter(id, { scroll: true, focus: false });
      }
    });
  }

  /* ------------------------------------------------------------
     Event binding
     ------------------------------------------------------------ */

  function isTyping(e) {
    var t = e.target;
    if (!t) return false;
    var tag = t.tagName;
    return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || t.isContentEditable;
  }

  function bindEvents() {
    /* Akordeon */
    el.chapterList.addEventListener("click", function (e) {
      var header = e.target.closest(".chapter-header");
      if (header) {
        var id = header.closest(".chapter").id;
        if (state.open === id) closeChapter();
        else openChapter(id, { scroll: true });
        return;
      }

      var doneBtn = e.target.closest(".btn-done");
      if (doneBtn) { toggleDone(doneBtn.getAttribute("data-done")); return; }

      var copyBtn = e.target.closest(".copy-btn");
      if (copyBtn) { copyLink(copyBtn.getAttribute("data-copy")); return; }

      var nextBtn = e.target.closest(".next-btn");
      if (nextBtn) {
        var nextId = nextBtn.getAttribute("data-next");
        if (nextId) {
          openChapter(nextId, { scroll: true, focus: true });
        } else {
          closeChapter();
          setReading(false);
          window.scrollTo({ top: 0, behavior: reducedMotion() ? "auto" : "smooth" });
        }
      }
    });

    el.chapterList.addEventListener("keydown", function (e) {
      var header = e.target.closest(".chapter-header");
      if (!header) return;
      var headers = $all(".chapter-header", el.chapterList);
      var i = headers.indexOf(header);

      if (e.key === "ArrowDown") {
        e.preventDefault();
        if (i < headers.length - 1) headers[i + 1].focus();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (i > 0) headers[i - 1].focus();
      } else if (e.key === "Home") {
        e.preventDefault();
        headers[0].focus();
      } else if (e.key === "End") {
        e.preventDefault();
        headers[headers.length - 1].focus();
      }
    });

    /* Chip + CTA */
    el.chips.addEventListener("click", function (e) {
      var chip = e.target.closest(".chip");
      if (!chip) return;
      openChapter(chip.getAttribute("data-ch"), { scroll: true, focus: true });
    });

    el.startBtn.addEventListener("click", function () {
      if (CHAPTERS[0]) openChapter(CHAPTERS[0].id, { scroll: true, focus: true });
    });

    el.wordmark.addEventListener("click", function () {
      setReading(false);
      window.scrollTo({ top: 0, behavior: reducedMotion() ? "auto" : "smooth" });
    });

    /* Mode switch */
    $all(".mode-switch button").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (btn.dataset.mode === "orbit") {
          setReading(false);
          closeSearch();
          closeProgress();
          if (window.Orbit) window.Orbit.kick("orbit");
          window.scrollTo({ top: 0, behavior: reducedMotion() ? "auto" : "smooth" });
        } else {
          setReading(true);
          closeSearch();
          closeProgress();
          if (window.Orbit) window.Orbit.kick("read");
          if (state.open) {
            scrollToEl(document.getElementById(state.open + "-header"), 14);
          } else {
            scrollToEl(document.getElementById("daftar-bab"), 8);
          }
        }
      });
    });

    /* Progres */
    el.progressBtn.addEventListener("click", function () {
      toggleProgress();
    });

    el.progressMenu.addEventListener("click", function (e) {
      var item = e.target.closest(".progress-item");
      if (item) {
        var id = item.getAttribute("data-ch");
        closeProgress();
        openChapter(id, { scroll: true, focus: true });
      }
    });

    el.progressReset.addEventListener("click", function () {
      state.done.clear();
      saveProgress();
      updateProgressUI();
      toast("Progres diatur ulang");
    });

    /* Pencarian */
    el.searchInput.addEventListener("input", function () {
      runSearch(el.searchInput.value);
    });

    el.searchInput.addEventListener("focus", function () {
      if (el.searchInput.value.trim()) runSearch(el.searchInput.value);
    });

    el.searchInput.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        if (!state.searchOpen) runSearch(el.searchInput.value);
        else moveResult(1);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (state.searchOpen) moveResult(-1);
      } else if (e.key === "Enter") {
        if (state.searchOpen) {
          e.preventDefault();
          if (state.activeResult >= 0) chooseResult(state.activeResult);
        }
      } else if (e.key === "Escape") {
        if (state.searchOpen) {
          e.preventDefault();
          e.stopPropagation();
          closeSearch();
        }
      }
    });

    el.searchbar.addEventListener("click", function (e) {
      if (e.target.closest(".search-result")) return;
      el.searchInput.focus();
    });

    el.searchResults.addEventListener("mousedown", function (e) { e.preventDefault(); });

    el.searchResults.addEventListener("click", function (e) {
      var btn = e.target.closest(".search-result");
      if (!btn) return;
      chooseResult(parseInt(btn.getAttribute("data-i"), 10));
    });

    /* Klik luar menu */
    document.addEventListener("pointerdown", function (e) {
      if (el.searchbar && !el.searchbar.contains(e.target)) closeSearch();
      if (el.progress && !el.progress.contains(e.target)) closeProgress();
    });

    /* Keyboard global */
    document.addEventListener("keydown", function (e) {
      if (e.key === "/" && !isTyping(e)) {
        e.preventDefault();
        el.searchInput.focus();
        el.searchInput.select();
        return;
      }

      if (e.key === "Escape") {
        if (state.searchOpen) { closeSearch(); return; }
        if (state.progressOpen) { closeProgress(); el.progressBtn.focus(); return; }
        if (state.open) {
          var id = state.open;
          closeChapter();
          var head = document.getElementById(id + "-header");
          if (head) head.focus({ preventScroll: true });
        }
      }
    });

    /* Top bar saat scroll */
    var ticking = false;
    window.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        ticking = false;
        updateScrollState();
      });
    }, { passive: true });

    window.addEventListener("resize", function () {
      updateScrollState();
    });

    /* Hash berubah manual */
    window.addEventListener("hashchange", function () {
      var m = /^#(bab-\d+)$/.exec(location.hash);
      if (!m) return;
      if (state.open !== m[1] && document.getElementById(m[1])) {
        openChapter(m[1], { scroll: true, updateHash: false });
      }
    });
  }

  function updateScrollState() {
    body.classList.toggle("is-scrolled", window.scrollY > 6);
    updateReadProgress();
  }

  function updateReadProgress() {
    if (!el.readbarFill) return;

    var progress = 0;
    var sec = state.open ? document.getElementById(state.open) : null;

    if (sec) {
      var pad = $(".panel-pad", sec);
      if (pad) {
        var rect = pad.getBoundingClientRect();
        var line = window.innerHeight * 0.28;
        progress = (line - rect.top) / Math.max(1, rect.height);
        progress = Math.min(1, Math.max(0, progress));
        pad.style.setProperty("--p", progress.toFixed(4));
      }
    } else {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    }

    el.readbarFill.style.transform = "scaleX(" + progress.toFixed(4) + ")";
    if (el.readbar) el.readbar.style.opacity = window.scrollY > 8 ? "1" : "0";
  }

  init();
})();

