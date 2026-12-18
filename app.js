(function () {
  "use strict";

  var LANG_KEY = "finstools-lang";
  var THEME_KEY = "finstools-theme";
  var CACHE_KEY = "finstools-release-v1";
  var CACHE_TTL_MS = 15 * 60 * 1000;
  var FALLBACK = { trasea: "v1.11.0", aksera: "v0.6.6" };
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
  var TALL = [0.30, 0.13, 1.00, 0.36, 0.00, 0.62, 0.66, 0.86];
  var FLAT = [0.12, 0.62, 0.36, 0.15, 0.64, 1.00, 0.88, 0.42];
  var COLORS = ["#6d8cff", "#D946A8"];
  var tiles = [].slice.call(document.querySelectorAll(".tl"));
  var zone = { l: 0, r: 0, t: 0, b: 0 };
  var curves = [];
  function unionRect(els, cr) {
    var u = null;
    els.forEach(function (e) {
      if (!e) return;
      var r;
      if (e.tagName === "A" || e.tagName === "DIV") r = e.getBoundingClientRect();
      else { var g = document.createRange(); g.selectNodeContents(e); r = g.getBoundingClientRect(); }
      if (!r.width) return;
      u = u ? { l: Math.min(u.l, r.left), r: Math.max(u.r, r.right), t: Math.min(u.t, r.top), b: Math.max(u.b, r.bottom) } : { l: r.left, r: r.right, t: r.top, b: r.bottom };
    });
    return u && { l: u.l - cr.left, r: u.r - cr.left, t: u.t - cr.top, b: u.b - cr.top };
  }
  function buildZone() {
    var cr = canvas.getBoundingClientRect(), hc = document.querySelector(".hero .hc");
    if (!hc) return;
    var els = [hc.querySelector(".wm"), hc.querySelector("h1"), hc.querySelector(".lead"), hc.querySelector(".meta")];
    var btns = hc.querySelectorAll(".btn"), u = unionRect(els, cr), bu = unionRect([].slice.call(btns), cr);
    if (!u) return;
    if (bu) { u.l = Math.min(u.l, bu.l); u.r = Math.max(u.r, bu.r); u.t = Math.min(u.t, bu.t); u.b = Math.max(u.b, bu.b); }
    var pad = 24;
    if (cw >= 768 && metric.left) u.l = Math.min(u.l, metric.left - 14 - 80);
    zone = { l: u.l - pad, r: u.r + pad, t: u.t - pad, b: u.b + pad };
    var rects;
    if (cw >= 1100) {
      // one upright curve on each side of the text, mirrored
      var w = Math.min(zone.l, 320), gap = (zone.l - w) / 2, rw = Math.min(cw - zone.r, 320), rg = (cw - zone.r - rw) / 2;
      rects = [{ x: gap, y: 0, w: w, h: ch, p: TALL }, { x: zone.r + rg, y: 0, w: rw, h: ch, p: TALL, flip: true }];
    } else {
      // one flat curve above the text, one below
      var bh = Math.min(ch - zone.b, 170);
      rects = [{ x: 0, y: 0, w: cw, h: zone.t, p: FLAT }, { x: 0, y: zone.b, w: cw, h: bh, p: FLAT, flip: true }];
    }
    curves = rects.map(function (R, i) {
      return { c: COLORS[i], R: R, ph: i * 1.7, on: R.w >= 120 && R.h >= 70, tiles: tiles.slice(i * 4, i * 4 + 4) };
    });
    curves.forEach(function (K) { K.tiles.forEach(function (t) { t.style.display = K.on ? "" : "none"; }); });
  }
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
    buildZone();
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
    // Bezier curves that carry the tool icons
    drawCurves(time);
  }
  function bez(q, t, k) {
    var u = 1 - t;
    return u * u * u * q[0][k] + 3 * u * u * t * q[1][k] + 3 * u * t * t * q[2][k] + t * t * t * q[3][k];
  }
  function drawCurves(time) {
    curves.forEach(function (K) {
      if (!K.on) return;
      var R = K.R, q = [], amp = Math.min(R.w, R.h) * 0.03;
      for (var i = 0; i < 4; i++) {
        var px = R.flip ? 1 - R.p[i * 2] : R.p[i * 2];
        var x = R.x + px * R.w + Math.sin(time * 0.35 + K.ph + i) * amp;
        var y = R.y + R.p[i * 2 + 1] * R.h + Math.cos(time * 0.3 + K.ph + i) * amp;
        q.push([Math.max(R.x + 6, Math.min(R.x + R.w - 6, x)), Math.max(R.y + 6, Math.min(R.y + R.h - 6, y))]);
      }
      ctx.strokeStyle = K.c; ctx.lineWidth = 2; ctx.globalAlpha = 0.85;
      ctx.beginPath(); ctx.moveTo(q[0][0], q[0][1]); ctx.bezierCurveTo(q[1][0], q[1][1], q[2][0], q[2][1], q[3][0], q[3][1]); ctx.stroke();
      ctx.globalAlpha = 0.5; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(q[0][0], q[0][1]); ctx.lineTo(q[1][0], q[1][1]); ctx.moveTo(q[3][0], q[3][1]); ctx.lineTo(q[2][0], q[2][1]); ctx.stroke();
      ctx.globalAlpha = 1; ctx.fillStyle = K.c;
      [1, 2].forEach(function (n) { ctx.beginPath(); ctx.arc(q[n][0], q[n][1], 3.5, 0, Math.PI * 2); ctx.fill(); });
      K.tiles.forEach(function (t, n) {
        t.style.transform = "translate(" + bez(q, n / 3, 0).toFixed(2) + "px," + bez(q, n / 3, 1).toFixed(2) + "px)";
      });
    });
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
