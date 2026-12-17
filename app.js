(function () {
  "use strict";

  var LANG_KEY = "finstools-lang";
  var CACHE_KEY = "finstools-release-v1";
  var CACHE_TTL_MS = 15 * 60 * 1000;
  var FALLBACK = {
    trasea: "v1.11.0",
    aksera: "v0.6.5"
  };

  var currentLang = "en";

  function detectInitialLang() {
    try {
      var saved = localStorage.getItem(LANG_KEY);
      if (saved === "en" || saved === "id") return saved;
    } catch (_) {}
    var navLang = (navigator.language || "en").toLowerCase();
    return navLang.indexOf("id") === 0 ? "id" : "en";
  }

  function applyLang(lang) {
    var dict = (window.FINSTOOLS_I18N && window.FINSTOOLS_I18N[lang]) || {};
    currentLang = lang;
    document.documentElement.lang = lang;
    if (dict._title) document.title = dict._title;
    var metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && dict._desc) metaDesc.setAttribute("content", dict._desc);

    var nodes = document.querySelectorAll("[data-i18n]");
    for (var i = 0; i < nodes.length; i++) {
      var key = nodes[i].getAttribute("data-i18n");
      if (dict[key]) nodes[i].textContent = dict[key];
    }

    var alts = document.querySelectorAll("[data-i18n-alt]");
    for (var j = 0; j < alts.length; j++) {
      var altKey = alts[j].getAttribute("data-i18n-alt");
      if (dict[altKey]) alts[j].setAttribute("alt", dict[altKey]);
    }

    var btn = document.getElementById("lang-btn");
    if (btn && dict.lang_aria) btn.setAttribute("aria-label", dict.lang_aria);
  }

  function renderVersions(versions) {
    var tEl = document.getElementById("trasea-ver");
    var aEl = document.getElementById("aksera-ver");
    if (tEl && versions.trasea) tEl.textContent = versions.trasea;
    if (aEl && versions.aksera) aEl.textContent = versions.aksera;

    var tNodes = document.querySelectorAll(".trasea-ver-text");
    for (var i = 0; i < tNodes.length; i++) {
      if (versions.trasea) tNodes[i].textContent = versions.trasea;
    }
    var aNodes = document.querySelectorAll(".aksera-ver-text");
    for (var j = 0; j < aNodes.length; j++) {
      if (versions.aksera) aNodes[j].textContent = versions.aksera;
    }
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
        if (parsed && parsed.ts && Date.now() - parsed.ts < CACHE_TTL_MS && parsed.data) {
          renderVersions(parsed.data);
          return;
        }
      }
    } catch (_) {}

    Promise.all([
      fetch("https://api.github.com/repos/Finarfin12/trasea/releases?per_page=10", {
        headers: { Accept: "application/vnd.github+json" }
      }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }),
      fetch("https://api.github.com/repos/Finarfin12/aksera/releases?per_page=10", {
        headers: { Accept: "application/vnd.github+json" }
      }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
    ]).then(function (results) {
      var next = {
        trasea: latestStableTag(results[0]) || FALLBACK.trasea,
        aksera: latestStableTag(results[1]) || FALLBACK.aksera
      };
      renderVersions(next);
      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), data: next }));
      } catch (_) {}
    }).catch(function () {});
  }

  applyLang(detectInitialLang());
  renderVersions(FALLBACK);

  var langBtn = document.getElementById("lang-btn");
  if (langBtn) {
    langBtn.addEventListener("click", function () {
      var next = currentLang === "en" ? "id" : "en";
      try { localStorage.setItem(LANG_KEY, next); } catch (_) {}
      applyLang(next);
    });
  }

  loadVersions();
})();
