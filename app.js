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

  /* ---------- hero: Bezier curves with anchors and handles, font metric lines ---------- */
  var canvas = document.getElementById("bez");
  var ctx = canvas && canvas.getContext ? canvas.getContext("2d") : null;
  var cw = 0, ch = 0, dpr = 1, running = false, visible = true, raf = 0, t0 = performance.now();
  var metric = { cap: 0, xh: 0, base: 0 };
  var CURVES = [
    { c: "#6d8cff", p: [0.03, 0.74, 0.18, 0.22, 0.33, 0.98, 0.47, 0.54], ph: 0.0 },
    { c: "#D946A8", p: [0.97, 0.30, 0.84, 0.86, 0.70, 0.08, 0.55, 0.58], ph: 1.7 },
    { c: "#F97316", p: [0.07, 0.20, 0.20, 0.52, 0.29, 0.06, 0.41, 0.32], ph: 3.1 },
    { c: "#16A34A", p: [0.94, 0.88, 0.80, 0.62, 0.67, 1.00, 0.59, 0.80], ph: 4.4 }
  ];
  function measure() {
    var f = document.querySelector(".wm-f");
    if (!f || !canvas) return;
    var r = f.getBoundingClientRect(), cr = canvas.getBoundingClientRect();
    metric.cap = r.top - cr.top; metric.base = r.bottom - cr.top;
    metric.left = r.left - cr.left;
    metric.xh = metric.base - (metric.base - metric.cap) * 0.72;
  }
  function resize() {
    if (!canvas) return;
    var rect = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cw = rect.width; ch = rect.height;
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
    measure();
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
    ctx.lineCap = "round";
    // font metric lines behind the wordmark
    var labels = cw >= 768;
    var M = [[metric.cap, "CAP HEIGHT"], [metric.xh, "X-HEIGHT"], [metric.base, "BASELINE"]];
    ctx.lineWidth = 1; ctx.font = "500 10px 'Geist Mono',monospace"; ctx.textBaseline = "bottom";
    M.forEach(function (m) {
      ctx.strokeStyle = lineColor(0.12);
      ctx.beginPath(); ctx.moveTo(0, Math.round(m[0]) + 0.5); ctx.lineTo(cw, Math.round(m[0]) + 0.5); ctx.stroke();
      if (labels) { ctx.fillStyle = lineColor(0.42); ctx.textAlign = "right"; ctx.fillText(m[1], (metric.left || 120) - 14, m[0] - 5); ctx.textAlign = "left"; }
    });
    // Bezier curves with square anchors and round-ended handles
    var amp = Math.min(cw, ch) * 0.02, sc = Math.min(cw, ch * 1.4);
    CURVES.forEach(function (K) {
      var q = [];
      for (var i = 0; i < 4; i++) {
        var x = K.p[i * 2] * cw + Math.sin(time * 0.35 + K.ph + i) * amp;
        var y = K.p[i * 2 + 1] * ch + Math.cos(time * 0.3 + K.ph * 1.3 + i) * amp;
        q.push([x, y]);
      }
      ctx.strokeStyle = K.c; ctx.lineWidth = 2; ctx.globalAlpha = 0.85;
      ctx.beginPath(); ctx.moveTo(q[0][0], q[0][1]); ctx.bezierCurveTo(q[1][0], q[1][1], q[2][0], q[2][1], q[3][0], q[3][1]); ctx.stroke();
      ctx.globalAlpha = 0.5; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(q[0][0], q[0][1]); ctx.lineTo(q[1][0], q[1][1]); ctx.moveTo(q[3][0], q[3][1]); ctx.lineTo(q[2][0], q[2][1]); ctx.stroke();
      ctx.globalAlpha = 1; ctx.fillStyle = K.c;
      [1, 2].forEach(function (i) { ctx.beginPath(); ctx.arc(q[i][0], q[i][1], 3.5, 0, Math.PI * 2); ctx.fill(); });
      [0, 3].forEach(function (i) { ctx.fillRect(q[i][0] - 4.5, q[i][1] - 4.5, 9, 9); });
    });
    void sc;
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
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(resize);
    new MutationObserver(drawStatic).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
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
  initHero();
  loadVersions();
})();
