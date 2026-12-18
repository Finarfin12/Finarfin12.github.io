(function () {
  "use strict";

  var LANG_KEY = "finstools-lang";
  var THEME_KEY = "finstools-theme";
  var CACHE_KEY = "finstools-release-v1";
  var CACHE_TTL_MS = 15 * 60 * 1000;
  var FALLBACK = { trasea: "v1.11.0", aksera: "v0.6.5" };
  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var currentLang = "en";

  function detectInitialLang() {
    try {
      var saved = localStorage.getItem(LANG_KEY);
      if (saved === "en" || saved === "id") return saved;
    } catch (_) {}
    var navLang = (navigator.language || "en").toLowerCase();
    return navLang.indexOf("id") === 0 ? "id" : "en";
  }

  function dict() {
    return (window.FINSTOOLS_I18N && window.FINSTOOLS_I18N[currentLang]) || {};
  }

  function applyLang(lang) {
    currentLang = lang;
    var d = dict();
    root.lang = lang;
    if (d._title) document.title = d._title;
    var metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && d._desc) metaDesc.setAttribute("content", d._desc);
    var nodes = document.querySelectorAll("[data-i18n]");
    for (var i = 0; i < nodes.length; i++) {
      var key = nodes[i].getAttribute("data-i18n");
      if (d[key]) nodes[i].textContent = d[key];
    }
    var alts = document.querySelectorAll("[data-i18n-alt]");
    for (var j = 0; j < alts.length; j++) {
      var altKey = alts[j].getAttribute("data-i18n-alt");
      if (d[altKey]) alts[j].setAttribute("alt", d[altKey]);
    }
    var arias = document.querySelectorAll("[data-i18n-aria]");
    for (var k = 0; k < arias.length; k++) {
      var ak = arias[k].getAttribute("data-i18n-aria");
      if (d[ak]) arias[k].setAttribute("aria-label", d[ak]);
    }
    var btn = document.getElementById("lang-btn");
    if (btn && d.lang_aria) { btn.setAttribute("title", d.lang_aria); btn.setAttribute("aria-label", d.lang_aria); }
    renderVersions(lastVersions);
    updateShare();
  }

  /* ---------- versions ---------- */
  var lastVersions = FALLBACK;
  function renderVersions(versions) {
    lastVersions = versions;
    var map = { trasea: ".trasea-ver-text", aksera: ".aksera-ver-text" };
    Object.keys(map).forEach(function (app) {
      var nodes = document.querySelectorAll(map[app]);
      for (var i = 0; i < nodes.length; i++) if (versions[app]) nodes[i].textContent = versions[app];
    });
  }
  function latestStableTag(payload) {
    if (!Array.isArray(payload)) return null;
    var rel = payload.find(function (r) { return r && !r.draft && !r.prerelease && r.tag_name; });
    return rel ? rel.tag_name : null;
  }
  function loadVersions() {
    try {
      var raw = localStorage.getItem(CACHE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && parsed.ts && Date.now() - parsed.ts < CACHE_TTL_MS && parsed.data) { renderVersions(parsed.data); return; }
      }
    } catch (_) {}
    function get(repo) {
      return fetch("https://api.github.com/repos/Finarfin12/" + repo + "/releases?per_page=10", { headers: { Accept: "application/vnd.github+json" } })
        .then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
    }
    Promise.all([get("trasea"), get("aksera")]).then(function (res) {
      var next = { trasea: latestStableTag(res[0]) || FALLBACK.trasea, aksera: latestStableTag(res[1]) || FALLBACK.aksera };
      renderVersions(next);
      try { localStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), data: next })); } catch (_) {}
    }).catch(function () {});
  }

  /* ---------- theme ---------- */
  function setTheme(t) {
    root.setAttribute("data-theme", t);
    try { localStorage.setItem(THEME_KEY, t); } catch (_) {}
    drawStatic();
  }

  /* ---------- share ---------- */
  function pageUrl() { return location.origin + location.pathname; }
  function updateShare() {
    var u = encodeURIComponent(pageUrl());
    var tx = encodeURIComponent(dict().share_text || document.title);
    var links = document.querySelectorAll("[data-share]");
    for (var i = 0; i < links.length; i++) {
      var s = links[i].getAttribute("data-share");
      var h = "";
      if (s === "x") h = "https://x.com/intent/post?url=" + u + "&text=" + tx;
      else if (s === "reddit") h = "https://www.reddit.com/submit?url=" + u + "&title=" + tx;
      else if (s === "bsky") h = "https://bsky.app/intent/compose?text=" + tx + "%20" + u;
      else if (s === "in") h = "https://www.linkedin.com/sharing/share-offsite/?url=" + u;
      links[i].setAttribute("href", h);
    }
  }
  function copyLink() {
    var url = pageUrl();
    var span = document.querySelector("#copy-btn span");
    function done() {
      if (!span) return;
      span.textContent = dict().share_copied || "Copied";
      setTimeout(function () { span.textContent = dict().share_copy || "Copy link"; }, 1600);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(done, done);
    } else {
      var ta = document.createElement("textarea");
      ta.value = url; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); } catch (_) {}
      document.body.removeChild(ta); done();
    }
  }

  /* ---------- mobile menu ---------- */
  function initMenu() {
    var btn = document.getElementById("menu-btn");
    var links = document.getElementById("navlinks");
    if (!btn || !links) return;
    function close(focus) {
      links.classList.remove("open");
      btn.setAttribute("aria-expanded", "false");
      if (focus) btn.focus();
    }
    btn.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && links.classList.contains("open")) close(true);
    });
    links.addEventListener("click", function (e) { if (e.target.closest("a")) close(false); });
  }

  /* ---------- ruler ---------- */
  function initRuler() {
    var el = document.getElementById("ruler");
    if (!el) return;
    var STEP = 73, ticks = [], ticking = false;
    function build() {
      el.textContent = "";
      ticks = [];
      var n = Math.ceil(window.innerHeight / STEP) + 2;
      for (var i = 0; i < n; i++) {
        var t = document.createElement("div");
        t.className = "rk";
        var lab = document.createElement("i");
        t.appendChild(lab);
        el.appendChild(t);
        ticks.push({ el: t, lab: lab });
      }
      update();
    }
    function update() {
      ticking = false;
      var y = window.scrollY || 0;
      var first = Math.floor(y / STEP);
      for (var i = 0; i < ticks.length; i++) {
        var idx = first + i;
        var top = idx * STEP - y;
        ticks[i].el.style.transform = "translateY(" + top + "px)";
        var major = idx % 5 === 0;
        ticks[i].el.className = "rk" + (major ? " n" : "");
        ticks[i].lab.textContent = major ? String(idx) : "";
      }
    }
    window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener("resize", build);
    build();
  }

  /* ---------- hero spiral (own 2D canvas drawing) ---------- */
  var canvas = document.getElementById("spiral");
  var ctx = canvas && canvas.getContext ? canvas.getContext("2d") : null;
  var cw = 0, ch = 0, dpr = 1, running = false, visible = true, raf = 0, t0 = performance.now();
  var ARCS = [
    { r: 1.0, a: 0.9, len: 1.0, w: 3, sp: 0.045, c: "#E5484D" },
    { r: 1.0, a: 2.6, len: 1.3, w: 3, sp: -0.035, c: "#8B5CF6" },
    { r: 1.0, a: 4.1, len: 0.9, w: 3, sp: 0.03, c: "#3B6BFF" },
    { r: 1.02, a: 5.4, len: 1.1, w: 3, sp: -0.05, c: "#16A34A" },
    { r: 0.97, a: 3.3, len: 0.7, w: 2.5, sp: 0.06, c: "#F97316" }
  ];
  function resize() {
    if (!canvas) return;
    var rect = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cw = rect.width; ch = rect.height;
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
    drawStatic();
  }
  function lineColor(a) {
    var light = root.getAttribute("data-theme") === "light";
    return light ? "rgba(18,19,22," + a + ")" : "rgba(242,241,238," + a + ")";
  }
  function draw(time) {
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cw, ch);
    var cx = cw / 2, cy = ch * 0.58;
    var R = Math.max(220, Math.min(cw * 0.396, ch * 0.7));
    ctx.lineCap = "round";
    // spiral
    ctx.strokeStyle = lineColor(0.08); ctx.lineWidth = 1;
    ctx.beginPath();
    var turns = 7, steps = 720;
    for (var i = 0; i <= steps; i++) {
      var p = i / steps, ang = p * turns * Math.PI * 2 + time * 0.02, rr = 20 + (R * 0.98 - 20) * p;
      var x = cx + Math.cos(ang) * rr, y = cy + Math.sin(ang) * rr;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    // rings
    [1, 0.82, 0.62, 0.4].forEach(function (f, k) {
      ctx.strokeStyle = lineColor(k === 0 ? 0.14 : 0.06); ctx.beginPath(); ctx.arc(cx, cy, R * f, 0, Math.PI * 2); ctx.stroke();
    });
    // measure ticks on the outer ring
    ctx.strokeStyle = lineColor(0.22); ctx.lineWidth = 1;
    for (var d = 0; d < 360; d += 3) {
      var a = d * Math.PI / 180, len = d % 15 === 0 ? 12 : 5;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * (R + 4), cy + Math.sin(a) * (R + 4));
      ctx.lineTo(cx + Math.cos(a) * (R + 4 + len), cy + Math.sin(a) * (R + 4 + len));
      ctx.stroke();
    }
    // colored arcs
    ARCS.forEach(function (A) {
      var a0 = A.a + A.sp * time;
      ctx.strokeStyle = A.c; ctx.lineWidth = 2; ctx.globalAlpha = 0.7;
      ctx.shadowColor = A.c; ctx.shadowBlur = 8;
      ctx.beginPath(); ctx.arc(cx, cy, R * A.r, a0, a0 + A.len); ctx.stroke();
      ctx.shadowBlur = 0; ctx.globalAlpha = 1;
      ctx.fillStyle = A.c;
      ctx.beginPath(); ctx.arc(cx + Math.cos(a0 + A.len) * R * A.r, cy + Math.sin(a0 + A.len) * R * A.r, 4, 0, Math.PI * 2); ctx.fill();
    });
    // small dots
    ctx.fillStyle = lineColor(0.35);
    for (var q = 0; q < 14; q++) {
      var qa = q * 0.9 + time * 0.01, qr = R * (0.45 + (q % 5) * 0.11);
      ctx.beginPath(); ctx.arc(cx + Math.cos(qa) * qr, cy + Math.sin(qa) * qr, 1.6, 0, Math.PI * 2); ctx.fill();
    }
  }
  function drawStatic() { if (ctx && cw) draw(reduce ? 0 : (performance.now() - t0) / 1000); }
  function loop(now) {
    if (!running) return;
    draw((now - t0) / 1000);
    raf = requestAnimationFrame(loop);
  }
  function setRunning() {
    var should = !reduce && visible && !document.hidden;
    if (should && !running) { running = true; raf = requestAnimationFrame(loop); }
    else if (!should && running) { running = false; cancelAnimationFrame(raf); }
    var hero = document.getElementById("hero");
    if (hero) hero.classList.toggle("off", !(visible && !document.hidden));
  }
  function initHero() {
    if (!canvas) return;
    resize();
    window.addEventListener("resize", resize);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; setRunning(); }).observe(document.getElementById("hero"));
    }
    document.addEventListener("visibilitychange", setRunning);
    setRunning();
  }

  /* ---------- boot ---------- */
  applyLang(detectInitialLang());
  renderVersions(FALLBACK);
  var langBtn = document.getElementById("lang-btn");
  if (langBtn) langBtn.addEventListener("click", function () {
    var next = currentLang === "en" ? "id" : "en";
    try { localStorage.setItem(LANG_KEY, next); } catch (_) {}
    applyLang(next);
  });
  var themeBtn = document.getElementById("theme-btn");
  if (themeBtn) themeBtn.addEventListener("click", function () {
    setTheme(root.getAttribute("data-theme") === "light" ? "dark" : "light");
  });
  var copyBtn = document.getElementById("copy-btn");
  if (copyBtn) copyBtn.addEventListener("click", copyLink);
  initMenu();
  initRuler();
  initHero();
  loadVersions();
})();
