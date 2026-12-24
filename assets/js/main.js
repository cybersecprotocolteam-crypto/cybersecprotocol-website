// Cybersec Protocol website: a few small behaviours. No trackers, no cookies, no third-party scripts.
//
// RELEASE is the one place to update when a new version ships: the download
// buttons, the APK details and the Google Play link all read from it.
const RELEASE = {
  version: "1.0.1",
  // Published APK (same site). Leave as is, or point to a GitHub Release asset.
  apk: "/download/cybersec-protocol.apk",
  // Fill these in when the signed APK is published (see the website README).
  sizeMb: "16.5",
  sha256: "0f096455c96dc75f918a999173e302e4d3ef199e326dc8d01d4072886b510f3c",
  certSha256: "adcef5eb79e6016ecd49b3510d6d3abbe40556338ef6b6899a9ba79bd8e0370e",
  minAndroid: "Android 8.0 or newer",
  apkReady: true,
  // The closed test's opt-in link works while the app is in closed testing;
  // the public store link takes over once the app is fully live.
  play: "https://play.google.com/store/apps/details?id=com.cybersec.protocol",
  playTesting: "https://play.google.com/apps/testing/com.cybersec.protocol",
  playLive: false,
};

// Checkout links, filled in once the Creem products exist. Empty = "soon".
const CHECKOUT = {
  elite_month: "https://www.creem.io/payment/prod_2ltWkw9drV6QJ8aTucQejg", elite_year: "https://www.creem.io/product/prod_2PvwZUkjwpyeikSmcmJgbd",
  vault_small: "https://www.creem.io/product/prod_51zUdzu3JQtsJgFrAkIRlE",
  // Support the project (a small thank-you with the Supporter badge): the first thing to open.
  tip_1: "https://www.creem.io/product/prod_5tXiiL1Dd3eh188nxpbzq", tip_2: "https://www.creem.io/product/prod_63TOp3UsTMDNRDKVB60CIs",
  // Pay-what-you-want: the Creem product's minimum must also be 1.00 (the website checks it first).
  tip_custom: "https://www.creem.io/product/prod_6DdFWFuqo1UZqKPSfaBvCl",
};

// Opened from the Google Play app (its links carry ?app=play): this visit shows no purchase and no APK download.
// The flag is kept for the visit in sessionStorage (this tab only, never sent anywhere), so it survives moving
// between pages. Every link to the pricing or download page, every checkout or support button and the APK buttons
// are hidden, and the pricing, download and payment-received pages themselves send the visitor to the home page.
// The small script in each page's head sets the same flag and the from-play class before the first paint; style.css
// hides by that class. In the pages, data-store marks text for the other visitors only (a price, how to pay, the APK)
// and data-play-only marks the few words that replace it.
const FROM_PLAY = (() => {
  let asked = false;
  try { asked = new URLSearchParams(location.search).get("app") === "play"; } catch (e) { /* very old browser */ }
  try {
    if (asked) sessionStorage.setItem("cp-app", "play");
    return asked || sessionStorage.getItem("cp-app") === "play";
  } catch (e) { return asked; } // storage blocked: this page only
})();
if (FROM_PLAY && /^\/(pricing|download|success)(\.html)?\/?$/i.test(location.pathname)) location.replace("/?app=play");

function hideStoreLinks() {
  if (!FROM_PLAY) return;
  document.documentElement.classList.add("from-play");
  // Taken out, not only hidden: the FAQ search and the contents list read the text of the page.
  document.querySelectorAll("[data-store]").forEach((el) => el.remove());
  document.querySelectorAll("[data-play-only]").forEach((el) => { el.hidden = false; });
  const sel = 'a[href*="pricing"], a[href*="download"], a[href*="creem.io"], [data-download="apk"], [data-offer], [data-plan], [data-support]';
  document.querySelectorAll(sel).forEach((el) => {
    // A footer item holds only its link: hide the whole item, so no empty bullet is left.
    const li = el.closest("li");
    const target = li && li.querySelectorAll("a").length === 1 ? li : el;
    target.style.display = "none";
    el.setAttribute("tabindex", "-1");
    el.setAttribute("aria-hidden", "true");
  });
}

hideStoreLinks(); // this script is deferred: the page is already parsed, and ui.js and home.js have not read it yet

// A link opened in a new tab does not take sessionStorage with it, so a link to this site carries ?app=play too.
// Done when the link is used, so links added later by a script are covered.
function playUrl(href) {
  if (!FROM_PLAY) return href;
  try {
    const u = new URL(href, location.href);
    if (u.origin !== location.origin || (u.pathname === location.pathname && u.hash)) return href;
    u.searchParams.set("app", "play");
    return u.pathname + u.search + u.hash;
  } catch (e) { return href; }
}
window.cpPlayUrl = playUrl;
if (FROM_PLAY) {
  ["pointerdown", "contextmenu", "click", "auxclick"].forEach((type) => document.addEventListener(type, (e) => {
    const a = e.target.closest && e.target.closest("a[href]");
    if (!a) return;
    const href = a.getAttribute("href"), next = playUrl(href);
    if (next !== href) a.setAttribute("href", next);
  }, true));
}

document.addEventListener("DOMContentLoaded", () => {

  // Mobile menu.
  const btn = document.querySelector(".menu-btn");
  const links = document.querySelector(".nav-links");
  if (btn && links) {
    btn.addEventListener("click", () => {
      const open = links.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(open));
    });
  }

  // Light or dark: the early script in each page's head already set it; this is the button. The choice stays in this
  // browser only (local storage), never sent anywhere.
  const themeBtn = document.querySelector(".theme-btn");
  if (themeBtn) {
    const apply = (t, save) => {
      document.documentElement.setAttribute("data-theme", t);
      const meta = document.querySelector("meta[name=theme-color]");
      if (meta) meta.content = t === "light" ? "#f4f7fd" : "#070b1a";
      themeBtn.setAttribute("aria-label", t === "light" ? "Switch to the dark theme" : "Switch to the light theme");
      if (save) { try { localStorage.setItem("cp-theme", t); } catch (e) { /* private mode: it just will not be remembered */ } }
    };
    apply(document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark", false);
    themeBtn.addEventListener("click", () => apply(document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light", true));
  }

  // The year in the footer.
  document.querySelectorAll("[data-year]").forEach((el) => { el.textContent = String(new Date().getFullYear()); });

  // Download buttons: live links when ready, an honest "soon" otherwise.
  document.querySelectorAll("[data-download='play']").forEach((a) => {
    if (RELEASE.playLive) {
      a.href = RELEASE.play;
      a.rel = "noopener";
    } else if (RELEASE.playTesting) {
      a.href = RELEASE.playTesting;
      a.rel = "noopener";
      const s = a.querySelector("small");
      if (s) s.textContent = "Join the closed test on";
    } else {
      a.removeAttribute("href");
      a.setAttribute("aria-disabled", "true");
      const s = a.querySelector("small");
      if (s) s.textContent = "Coming soon to";
    }
  });
  document.querySelectorAll("[data-download='apk']").forEach((a) => {
    if (RELEASE.apkReady) {
      a.href = RELEASE.apk;
      a.setAttribute("download", "");
    } else {
      a.href = "/download.html#apk";
    }
  });
  const fill = (sel, value) => document.querySelectorAll(sel).forEach((el) => { el.textContent = value; });
  fill("[data-release='version']", RELEASE.version);
  fill("[data-release='size']", RELEASE.sizeMb ? RELEASE.sizeMb + " MB" : "Published with the first release");
  fill("[data-release='sha256']", RELEASE.sha256 || "Published with the first release");
  fill("[data-release='cert']", RELEASE.certSha256 || "Published with the first release");
  fill("[data-release='android']", RELEASE.minAndroid);
  document.querySelectorAll("[data-release-status='apk']").forEach((el) => {
    el.className = "status " + (RELEASE.apkReady ? "live" : "soon");
    el.textContent = RELEASE.apkReady ? "Available" : "First release coming soon";
  });
  document.querySelectorAll("[data-release-status='play']").forEach((el) => {
    el.className = "status " + (RELEASE.playLive || RELEASE.playTesting ? "live" : "soon");
    el.textContent = RELEASE.playLive ? "Available" : RELEASE.playTesting ? "Closed test open — join with your Google account" : "In review, coming soon";
  });

  // Pricing: monthly or yearly.
  const toggle = document.querySelector(".toggle");
  if (toggle) {
    const set = (period) => {
      toggle.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.period === period)));
      document.querySelectorAll("[data-month][data-year-price]").forEach((el) => {
        el.innerHTML = period === "year" ? el.dataset.yearPrice + " <small>/ year</small>" : el.dataset.month + " <small>/ month</small>";
      });
      document.querySelectorAll("[data-per-month]").forEach((el) => { el.hidden = period !== "year"; });
      document.querySelectorAll("[data-billing-art]").forEach((el) => { el.hidden = el.dataset.billingArt !== period; });
      document.querySelectorAll("[data-plan]").forEach((a) => {
        const key = a.dataset.plan + "_" + period;
        const url = CHECKOUT[key];
        if (url) { a.href = url; a.removeAttribute("aria-disabled"); a.textContent = "Subscribe to " + a.dataset.label; }
        else { a.removeAttribute("href"); a.setAttribute("aria-disabled", "true"); a.textContent = "Coming soon"; }
      });
    };
    toggle.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => set(b.dataset.period)));
    set("month");
  }
  document.querySelectorAll("[data-offer]").forEach((a) => {
    const url = CHECKOUT[a.dataset.offer];
    if (url) {
      a.href = url;
      a.removeAttribute("aria-disabled");
      a.removeAttribute("title");
    } else {
      a.removeAttribute("href");
      a.setAttribute("aria-disabled", "true");
      a.title = "This product is not available yet.";
      a.textContent = a.dataset.offer.indexOf("tip_") === 0 ? "Opens soon" : "Coming soon";
    }
  });

  // The "your own amount" tip: the amount is entered again on Creem's page; this input checks it first.
  const tipInput = document.getElementById("tip-amount");
  const tipError = document.getElementById("tip-amount-error");
  const tipButton = document.querySelector("[data-offer='tip_custom']");
  if (tipInput && tipError && tipButton) {
    const MIN = 1.00, MAX = 500;
    const fail = (msg) => { tipError.textContent = msg; tipError.hidden = false; tipInput.setAttribute("aria-invalid", "true"); return false; };
    const pass = () => { tipError.hidden = true; tipInput.removeAttribute("aria-invalid"); return true; };
    const check = () => {
      const raw = tipInput.value.trim().replace(",", ".").replace(/^\$/, "");
      if (raw === "") return fail("Enter an amount first (minimum $1.00).");
      const n = Number(raw);
      if (!Number.isFinite(n)) return fail("Enter a number, like 3 or 4.50.");
      if (n < MIN) return fail("$1.00 is the minimum a card payment allows.");
      if (n > MAX) return fail("That looks too large. For anything above $500, please write to support@cybersecprotocol.app.");
      return pass();
    };
    tipInput.addEventListener("input", () => { if (!tipError.hidden || tipInput.getAttribute("aria-invalid") === "true") check(); });
    tipButton.addEventListener("click", (e) => {
      if (!CHECKOUT.tip_custom) { e.preventDefault(); return; }   // no product yet: the disabled state stands
      if (!check()) e.preventDefault();
    });
  }

  // ── The support window: the app's Donate screen, as a special window on the site.
  //    Opened by anything with [data-support] (the pricing page's button and every
  //    footer's link). It carries the app's three tips and the custom amount, and
  //    opens Creem's checkout when the matching link exists.
  // Three cards: two fixed tips and "your amount" (the heart), whose number box opens only when the heart is chosen.
  // (The $4.99 Hero tip is no longer offered here; its Creem product stays untouched.)
  const TIPS = [
    { key: "tip_1", img: "/assets/img/tips/coffee.png", name: "Thanks", price: "$1.00", color: "#FFB86B" },
    { key: "tip_2", img: "/assets/img/tips/pizza.png", name: "Big thanks", price: "$2.99", color: "#FF7AC6" },
    { key: "tip_custom", img: "/assets/img/tips/heart.png", name: "Your amount", price: "from $1.00", color: "#FF4D6D", custom: true },
  ];
  const dAmountError = (raw) => {
    const v = String(raw == null ? "" : raw).trim().replace(",", ".").replace(/^\$/, "");
    if (v === "") return "Enter an amount first (minimum $1.00).";
    const n = Number(v);
    if (!Number.isFinite(n)) return "Enter a number, like 3 or 4.50.";
    if (n < 1.00) return "$1.00 is the minimum a card payment allows.";
    if (n > 500) return "That looks too large. For anything above $500, please write to support@cybersecprotocol.app.";
    return "";
  };
  let dWin = null, dLast = null, dPicked = 1; // opens on the middle tip, like the app
  const dInput = () => document.getElementById("donate-amount");
  const dCustom = () => !!TIPS[dPicked].custom;   // the amount box is in use only when the heart is chosen

  function dRefresh() {
    if (!dWin) return;
    const cta = dWin.querySelector(".donate-cta");
    const input = dInput();
    const err = document.getElementById("donate-amount-error");
    const t = TIPS[dPicked];
    cta.style.setProperty("--dc", t.color);
    cta.textContent = "Donate";   // never a price in the button
    if (dCustom()) {
      const raw = input ? input.value : "";
      const msg = dAmountError(raw);
      const typed = raw.trim() !== "";
      // The message shows once something was typed (an empty box only keeps the button waiting).
      if (err) { err.textContent = typed ? msg : ""; err.hidden = !(typed && msg); }
      if (input) { if (typed && msg) input.setAttribute("aria-invalid", "true"); else input.removeAttribute("aria-invalid"); }
      if (msg || !CHECKOUT.tip_custom) cta.setAttribute("aria-disabled", "true");
      else cta.removeAttribute("aria-disabled");
      return;
    }
    if (err) err.hidden = true;
    if (input) input.removeAttribute("aria-invalid");
    if (!CHECKOUT[t.key]) cta.setAttribute("aria-disabled", "true");
    else cta.removeAttribute("aria-disabled");
  }

  // Slow, smooth reveal of the amount box (CSS does the motion; prefers-reduced-motion makes it instant there).
  function dShowAmount(on, focusIt) {
    const box = dWin.querySelector(".donate-custom");
    box.classList.toggle("open", on);
    box.setAttribute("aria-hidden", String(!on));
    const heart = dWin.querySelector(".d-tip[data-custom]");
    if (heart) heart.setAttribute("aria-expanded", String(on));
    const input = dInput();
    if (input) input.tabIndex = on ? 0 : -1;
    if (on && focusIt && input) setTimeout(() => input.focus({ preventScroll: true }), 120);
  }

  function dPick(wrap, i, focusIt) {
    dPicked = i;
    const cards = wrap.querySelectorAll(".d-tip");
    cards.forEach((x, j) => {
      x.classList.toggle("picked", j === dPicked);
      x.setAttribute("aria-checked", String(j === dPicked));
      x.tabIndex = j === dPicked ? 0 : -1;
    });
    const b = cards[i];
    const em = b.querySelector(".d-em");
    if (em) { em.style.animation = "none"; void em.offsetWidth; em.style.animation = ""; } // bounce again
    dShowAmount(dCustom(), focusIt);
    if (!dCustom()) { const input = dInput(); if (input) input.value = ""; } // leaving the heart clears a typed amount
    dRefresh();
  }

  function dBuild() {
    const hearts = Array.from({ length: 14 }, (_, i) => {
      const left = (i * 7.3) % 94;
      const dur = 11 + (i % 4) * 2;
      const delay = (i * 1.1) % 14;
      const size = 10 + (i % 4) * 4;
      return '<span style="left:' + left.toFixed(1) + '%;font-size:' + size + 'px;animation-duration:' + dur + 's;animation-delay:-' + delay + 's"></span>';
    }).join("");
    const tipBtns = TIPS.map((t, i) =>
      '<button type="button" class="d-tip' + (i === dPicked ? " picked" : "") + '" role="radio" aria-checked="' + (i === dPicked) + '" tabindex="' + (i === dPicked ? 0 : -1) + '" style="--c:' + t.color + '"' +
      (t.custom ? ' data-custom aria-expanded="false" aria-controls="donate-custom"' : "") + ">" +
      '<span class="d-em" aria-hidden="true"><img src="' + t.img + '" alt="" width="48" height="48" loading="lazy" decoding="async"></span><span class="d-nm">' + t.name + '</span><span class="d-pr">' + t.price + "</span></button>"
    ).join("");
    const wrap = document.createElement("div");
    wrap.className = "donate-win";
    wrap.hidden = true;
    wrap.innerHTML =
      '<div class="donate-mask" data-close></div>' +
      '<div class="donate-panel" role="dialog" aria-modal="true" aria-labelledby="donate-title">' +
      '<div class="donate-hearts" aria-hidden="true">' + hearts + "</div>" +
      '<div class="donate-top"><button type="button" class="donate-x" aria-label="Close the support window">✕</button></div>' +
      '<div class="donate-in">' +
      '<div class="donate-heart" aria-hidden="true">💜</div>' +
      '<h2 id="donate-title">Support the project</h2>' +
      '<p class="donate-blurb">A small team makes CYBERSEC:PROTOCOL. A tip helps it grow, and you get a Supporter badge and a supporter avatar on your profile for 30 days.</p>' +
      '<div class="donate-tips" role="radiogroup" aria-label="Choose a tip">' + tipBtns + "</div>" +
      '<div class="donate-custom" id="donate-custom" aria-hidden="true"><div class="dc-inner"><label class="d-lab" for="donate-amount">Your amount</label>' +
      '<div class="tip-field"><span class="tip-cur" aria-hidden="true">$</span>' +
      '<input id="donate-amount" type="number" inputmode="decimal" min="1.00" max="500" step="0.01" placeholder="3.00" tabindex="-1" aria-describedby="donate-amount-error"></div>' +
      '<p id="donate-amount-error" class="tip-error" role="alert" hidden></p></div></div>' +
      '<button type="button" class="btn donate-cta" aria-disabled="true">Donate</button>' +
      '<p class="donate-note">Paid securely on Creem. A tip gives the Supporter badge and a supporter avatar for 30 days, and nothing else — nobody has to tip to learn.</p>' +
      "</div></div>";
    document.body.appendChild(wrap);
    dWin = wrap;

    wrap.querySelector(".donate-mask").addEventListener("click", dClose);
    wrap.querySelector(".donate-x").addEventListener("click", dClose);
    const cards = wrap.querySelectorAll(".d-tip");
    cards.forEach((b, i) => {
      b.addEventListener("click", () => dPick(wrap, i, true));
      // Radio-like: the arrow keys move and select, Tab leaves the group.
      b.addEventListener("keydown", (e) => {
        const k = e.key;
        const next = (k === "ArrowRight" || k === "ArrowDown") ? 1 : (k === "ArrowLeft" || k === "ArrowUp") ? -1 : 0;
        if (!next) return;
        e.preventDefault();
        const j = (i + next + cards.length) % cards.length;
        dPick(wrap, j, false);
        cards[j].focus();
      });
    });
    const input = dInput();
    if (input) input.addEventListener("input", dRefresh);
    wrap.querySelector(".donate-cta").addEventListener("click", () => {
      const cta = wrap.querySelector(".donate-cta");
      if (cta.getAttribute("aria-disabled") === "true") {
        if (window.cpToast) window.cpToast(dCustom() ? dAmountError(dInput().value) || "Donation checkout is not set up yet." : "Donation checkout is not set up yet.");
        if (dCustom() && dInput()) dInput().focus();
        return;
      }
      const url = CHECKOUT[TIPS[dPicked].key];
      if (url) location.href = url;
    });
    dShowAmount(dCustom(), false);
  }

  function dOpen() {
    if (FROM_PLAY) return;
    if (!dWin) dBuild();
    dLast = document.activeElement;
    dWin.hidden = false;
    document.body.style.overflow = "hidden";
    const x = dWin.querySelector(".donate-x");
    if (x) x.focus();
    dRefresh();
  }
  function dClose() {
    if (!dWin || dWin.hidden) return;
    dWin.hidden = true;
    document.body.style.overflow = "";
    if (dLast && dLast.focus) dLast.focus();
    dLast = null;
  }
  document.querySelectorAll("[data-support]").forEach((el) => {
    el.addEventListener("click", (e) => { e.preventDefault(); dOpen(); });
  });
  document.addEventListener("keydown", (e) => {
    if (!dWin || dWin.hidden) return;
    if (e.key === "Escape") { e.preventDefault(); dClose(); return; }
    if (e.key !== "Tab") return;
    const f = Array.prototype.slice.call(dWin.querySelectorAll('button, input, [href], [tabindex]:not([tabindex="-1"])'))
      .filter((n) => n.offsetParent !== null);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    else if (!dWin.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
  });

});
