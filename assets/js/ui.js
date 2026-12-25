// Cybersec Protocol website: the site-wide interface layer. Plain JavaScript, no library, no network, no cookies.
// What it adds to every page: a scroll progress bar, a header that shrinks, a back-to-top button, toasts, reveal on
// scroll, a spotlight on cards, magnetic buttons, the command palette (Ctrl/Cmd+K or "/"), a shortcuts sheet ("?"),
// an accent colour (kept in this browser only), copy buttons, a table of contents with scrollspy on long pages, a
// search box on the FAQ, and a marker on external links.
(function () {
  "use strict";
  var doc = document, root = doc.documentElement;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || doc).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); };
  function el(tag, cls, html) { var e = doc.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }


  // ── toasts ──
  var toasts = el("div", "toasts"); toasts.setAttribute("role", "status"); toasts.setAttribute("aria-live", "polite");
  doc.body.appendChild(toasts);
  window.cpToast = function (msg) {
    var t = el("div", "toast"); t.textContent = msg; toasts.appendChild(t);
    setTimeout(function () { t.classList.add("out"); setTimeout(function () { t.remove(); }, 260); }, 2200);
  };

  // ── progress bar, shrinking header, back-to-top ──
  var bar = el("div", "progress"); bar.setAttribute("aria-hidden", "true"); doc.body.appendChild(bar);
  var header = $(".site-header");
  var top = el("button", "to-top", '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="m6 14 6-6 6 6"/></svg>');
  top.type = "button"; top.setAttribute("aria-label", "Back to the top");
  top.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }); });
  doc.body.appendChild(top);
  var ticking = false;
  function onScroll() {
    var h = root.scrollHeight - innerHeight, y = scrollY;
    bar.style.transform = "scaleX(" + (h > 0 ? Math.min(1, y / h) : 0) + ")";
    if (header) header.classList.toggle("is-small", y > 24);
    top.classList.toggle("on", y > 700);
    ticking = false;
  }
  addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  // ── reveal on scroll ──
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    // The fade starts a little BEFORE a block reaches the screen: started once it was already on screen (and
    // after a stagger), a quick swipe showed empty space between sections that filled in a moment later.
    }, { threshold: 0, rootMargin: "0px 0px 25% 0px" });
    $$(".card, .tile, .stat, .tl, .section-head, .reveal-me").forEach(function (n, i) {
      n.classList.add("reveal"); n.style.setProperty("--d", (i % 3) * 40 + "ms"); io.observe(n);
    });
    // If the browser never reports them (a paused tab, an in-app browser), nothing stays hidden.
    setTimeout(function () { $$(".reveal:not(.in)").forEach(function (n) { if (n.getBoundingClientRect().top < innerHeight * 1.25) n.classList.add("in"); }); }, 1500);
  }

  // ── spotlight on cards, magnetic buttons ──
  doc.addEventListener("pointermove", function (e) {
    var s = e.target.closest && e.target.closest(".spot");
    if (s) { var r = s.getBoundingClientRect(); s.style.setProperty("--mx", e.clientX - r.left + "px"); s.style.setProperty("--my", e.clientY - r.top + "px"); }
  }, { passive: true });
  $$(".card").forEach(function (c) { c.classList.add("spot"); });
  if (!reduce && matchMedia("(pointer: fine)").matches) {
    $$(".btn-primary, .btn-ghost").forEach(function (b) {
      b.classList.add("mag");
      b.addEventListener("pointermove", function (e) {
        var r = b.getBoundingClientRect(), x = (e.clientX - r.left - r.width / 2) / r.width, y = (e.clientY - r.top - r.height / 2) / r.height;
        b.style.transform = "translate(" + x * 6 + "px," + y * 6 + "px)";
      });
      b.addEventListener("pointerleave", function () { b.style.transform = ""; });
    });
  }

  // ── copy buttons on every code block and on elements marked data-copy ──
  function copy(text) {
    function done() { window.cpToast("Copied"); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
    function fallback() { var t = el("textarea"); t.value = text; t.style.position = "fixed"; t.style.opacity = "0"; doc.body.appendChild(t); t.select(); try { doc.execCommand("copy"); done(); } catch (e) { window.cpToast("Select the text and copy it"); } t.remove(); }
  }
  window.cpCopy = copy;
  $$("pre").forEach(function (p) {
    if (p.closest(".code-wrap")) return;
    var w = el("div", "code-wrap"); p.parentNode.insertBefore(w, p); w.appendChild(p);
    var b = el("button", "copy-btn", "Copy"); b.type = "button";
    b.addEventListener("click", function () { copy(p.innerText); });
    w.appendChild(b);
  });
  $$("[data-copy]").forEach(function (n) { n.addEventListener("click", function () { copy(n.getAttribute("data-copy") || n.textContent.trim()); }); });

  // ── a marker on links that leave the site ──
  $$("a[href^='http']").forEach(function (a) {
    if (a.hostname !== location.hostname && !a.querySelector("svg") && !a.classList.contains("btn")) { a.setAttribute("target", "_blank"); a.setAttribute("rel", "noopener"); a.insertAdjacentHTML("beforeend", '<span aria-hidden="true" style="font-size:.8em;opacity:.6"> ↗</span>'); }
  });

  // ── the table of contents with scrollspy, on long text pages ──
  var prose = $(".prose");
  if (prose) {
    var heads = $$("h2", prose);
    if (heads.length >= 3 && innerWidth > 960 && !$(".toc, .toc-rail")) {
      var wrap = prose.parentElement;
      var rail = el("nav", "toc-rail"); rail.setAttribute("aria-label", "On this page"); rail.appendChild(el("b", "", "On this page"));
      heads.forEach(function (h, i) {
        if (!h.id) h.id = "s" + (i + 1) + "-" + h.textContent.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
        var a = el("a"); a.href = "#" + h.id; a.textContent = h.textContent.replace(/^\d+\.\s*/, ""); rail.appendChild(a);
      });
      var grid = el("div", "wrap has-toc"); wrap.parentNode.insertBefore(grid, wrap); grid.appendChild(wrap); grid.appendChild(rail);
      wrap.classList.remove("wrap"); wrap.style.maxWidth = "none";
      var links = $$("a", rail);
      if ("IntersectionObserver" in window) {
        var spy = new IntersectionObserver(function (es) {
          es.forEach(function (e) { if (e.isIntersecting) { links.forEach(function (l) { l.classList.toggle("on", l.getAttribute("href") === "#" + e.target.id); }); } });
        }, { rootMargin: "-90px 0px -65% 0px" });
        heads.forEach(function (h) { spy.observe(h); });
      }
    }
  }

  // ── a search box on the FAQ ──
  var faq = $$("details").length > 5 && /faq/.test(location.pathname);
  if (faq) {
    var first = $("details");
    var box = el("label", "search-box", '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" d="m21 21-4.3-4.3M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15z"/></svg><input type="search" placeholder="Search the questions" aria-label="Search the questions">');
    first.parentNode.insertBefore(box, first);
    var inp = $("input", box), none = el("p", "muted", "Nothing matches. Try another word, or write to us from the contact page."); none.hidden = true; first.parentNode.appendChild(none);
    inp.addEventListener("input", function () {
      var q = inp.value.trim().toLowerCase(), n = 0;
      $$("details").forEach(function (d) { var ok = !q || d.textContent.toLowerCase().indexOf(q) > -1; d.hidden = !ok; if (ok) n++; if (q && ok) d.open = true; });
      $$("h2").forEach(function (h) { h.hidden = !!q; });
      none.hidden = n > 0;
    });
  }

  var tb = $(".theme-btn");

  // ── phones: Download beside the menu button, and the theme by name inside the menu (ui.css shows them) ──
  var menuBtn = $(".menu-btn"), nav = $(".nav-links");
  if (menuBtn && nav) {
    // Never for a visit from the Google Play app: that visit offers no APK (see main.js).
    if (!root.classList.contains("from-play")) {
      var dl = el("a", "btn btn-primary nav-dl", "Download"); dl.href = "/download.html";
      menuBtn.parentNode.insertBefore(dl, menuBtn);
    }
    if (tb) {
      var themeAct = el("button", "nav-act"); themeAct.type = "button";
      var nameTheme = function () { themeAct.textContent = root.getAttribute("data-theme") === "light" ? "Switch to the dark theme" : "Switch to the light theme"; };
      nameTheme();
      new MutationObserver(nameTheme).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
      themeAct.addEventListener("click", function () { tb.click(); });
      nav.appendChild(themeAct);
    }
  }
})();

// Tabs on the pages other than home (the system checker on the download page).
(function () {
  Array.prototype.slice.call(document.querySelectorAll(".os-tabs")).forEach(function (root) {
    var ts = Array.prototype.slice.call(root.querySelectorAll('[role="tab"]')), ps = Array.prototype.slice.call(root.querySelectorAll(".panel"));
    var guess = /Win/.test(navigator.platform) ? 0 : /Android/.test(navigator.userAgent) ? 3 : /Mac/.test(navigator.platform) ? 1 : /Linux|X11/.test(navigator.platform) ? 2 : 0;
    function pick(i, focus) { ts.forEach(function (t, k) { t.setAttribute("aria-selected", String(k === i)); t.tabIndex = k === i ? 0 : -1; }); ps.forEach(function (p, k) { p.classList.toggle("on", k === i); }); if (focus) ts[i].focus(); }
    ts.forEach(function (t, i) {
      t.addEventListener("click", function () { pick(i); });
      t.addEventListener("keydown", function (e) { if (e.key === "ArrowRight") { e.preventDefault(); pick((i + 1) % ts.length, true); } if (e.key === "ArrowLeft") { e.preventDefault(); pick((i + ts.length - 1) % ts.length, true); } });
    });
    pick(guess);
  });
})();
