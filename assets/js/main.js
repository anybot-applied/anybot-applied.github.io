/* Navigation, scroll reveal, on-screen video playback and BibTeX copy.
   The page still works with JavaScript disabled. */
(function () {
  "use strict";

  /* ---- navigation: mobile toggle + scroll-spy ---------------------------- */
  function initNav() {
    var toggle = document.querySelector(".nav-toggle");
    var nav = document.getElementById("nav");
    if (toggle && nav) {
      var setMenu = function (open) {
        nav.classList.toggle("open", open);
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
        toggle.setAttribute("aria-label", open ? "Close navigation" : "Toggle navigation");
        document.body.classList.toggle("nav-open", open);
      };
      toggle.addEventListener("click", function () { setMenu(!nav.classList.contains("open")); });
      nav.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
      document.addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("open")) setMenu(false); });
    }

    // highlight the nav link for the section currently in view (in-page anchors only)
    var links = Array.prototype.slice.call(document.querySelectorAll("#nav a"))
      .filter(function (a) { return (a.getAttribute("href") || "").charAt(0) === "#"; });
    var map = {};
    links.forEach(function (a) { var id = a.getAttribute("href").slice(1); if (document.getElementById(id)) map[id] = a; });
    var sections = Object.keys(map).map(function (id) { return document.getElementById(id); });
    if (!("IntersectionObserver" in window) || !sections.length) return;
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          links.forEach(function (l) { l.classList.remove("active"); });
          var a = map[e.target.id]; if (a) a.classList.add("active");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px", threshold: 0 });
    sections.forEach(function (s) { obs.observe(s); });
  }

  /* ---- scroll reveal ----------------------------------------------------- */
  function initReveal() {
    var items = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) { items.forEach(function (i) { i.classList.add("in"); }); return; }
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); obs.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0.05 });
    items.forEach(function (i) { obs.observe(i); });
  }

  /* ---- lazy video playback ----------------------------------------------- */
  // Videos with the `data-autoplay` attribute play only while on screen and
  // pause when they leave, so the page never streams every clip at once.
  function initVideos() {
    var vids = Array.prototype.slice.call(document.querySelectorAll("video[data-autoplay]"));
    if (!vids.length) return;
    if (!("IntersectionObserver" in window)) {
      vids.forEach(function (v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); });
      return;
    }
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
        else v.pause();
      });
    }, { threshold: 0.25 });
    vids.forEach(function (v) { obs.observe(v); });
  }

  /* ---- BibTeX ------------------------------------------------------------ */
  // Canonical pattern: a <button id="bibtex-btn"> copies a hidden
  //   <pre id="bibtex-src">…</pre>
  // to the clipboard and flashes "BibTeX copied". For more than one citation on
  // a page, give each button a data-bibtex-src="<id>" pointing at its own source.
  function copyText(txt, onDone) {
    if (navigator.clipboard) { navigator.clipboard.writeText(txt).then(onDone, function () {}); return; }
    var ta = document.createElement("textarea"); ta.value = txt; document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); onDone(); } catch (e) {}
    document.body.removeChild(ta);
  }
  function wireBibtexButton(btn) {
    var src = document.getElementById(btn.getAttribute("data-bibtex-src") || "bibtex-src");
    if (!src) return;
    var label = btn.textContent;
    btn.addEventListener("click", function () {
      copyText(src.textContent.trim(), function () {
        btn.textContent = "BibTeX copied";
        setTimeout(function () { btn.textContent = label; }, 1500);
      });
    });
  }
  function initBibtex() {
    var seen = [];
    var main = document.getElementById("bibtex-btn");
    if (main) { wireBibtexButton(main); seen.push(main); }
    document.querySelectorAll("[data-bibtex-src]").forEach(function (b) {
      if (seen.indexOf(b) === -1) wireBibtexButton(b);
    });
    // Optional: a displayed .bibtex block also gets its own inline Copy button.
    document.querySelectorAll(".bibtex").forEach(function (block) {
      if (block.querySelector(".copy-btn")) return;
      var btn = document.createElement("button");
      btn.className = "copy-btn"; btn.type = "button"; btn.textContent = "Copy";
      btn.addEventListener("click", function () {
        var code = block.querySelector("code, pre");
        copyText((code || block).textContent.replace(/\s*Copy\s*$/, "").trim(), function () {
          btn.textContent = "Copied"; setTimeout(function () { btn.textContent = "Copy"; }, 1500);
        });
      });
      block.appendChild(btn);
    });
  }

  function boot() { initNav(); initReveal(); initVideos(); initBibtex(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
