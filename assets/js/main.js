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
  const TIPS = [
    { key: "tip_1", emoji: "☕", name: "Thanks", price: "$1.00", color: "#FFB86B" },
    { key: "tip_2", emoji: "🍕", name: "Big thanks", price: "$2.99", color: "#FF7AC6" },
    { key: "tip_3", emoji: "🦸", name: "Hero", price: "$4.99", color: "#8B5CF6" },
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
  let dWin = null, dLast = null, dPicked = 1; // the app opens on the middle tip too
  const dInput = () => document.getElementById("donate-amount");
  const dCustom = () => { const i = dInput(); return !!i && i.value.trim() !== ""; };

  function dRefresh() {
    if (!dWin) return;
    const cta = dWin.querySelector(".donate-cta");
    const input = dInput();
    const err = document.getElementById("donate-amount-error");
    const tips = dWin.querySelector(".donate-tips");
    if (tips) tips.classList.toggle("is-custom", dCustom());
    if (dCustom()) {
      const msg = dAmountError(input.value);
      if (err) { err.textContent = msg; err.hidden = !msg; }
      if (msg) {
        input.setAttribute("aria-invalid", "true");
        cta.setAttribute("aria-disabled", "true");
        cta.textContent = "Check the amount";
        return;
      }
      input.removeAttribute("aria-invalid");
      const n = Number(input.value.trim().replace(",", ".").replace(/^\$/, ""));
      cta.textContent = "Donate $" + n.toFixed(2);
      if (!CHECKOUT.tip_custom) cta.setAttribute("aria-disabled", "true");
      else cta.removeAttribute("aria-disabled");
      return;
    }
    if (err) err.hidden = true;
    if (input) input.removeAttribute("aria-invalid");
    const t = TIPS[dPicked];
    cta.style.setProperty("--dc", t.color);
    cta.textContent = "Donate " + t.price;
    if (!CHECKOUT[t.key]) cta.setAttribute("aria-disabled", "true");
    else cta.removeAttribute("aria-disabled");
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
      '<button type="button" class="d-tip' + (i === dPicked ? " picked" : "") + '" role="radio" aria-checked="' + (i === dPicked) + '" style="--c:' + t.color + '">' +
      '<span class="d-em" aria-hidden="true">' + t.emoji + '</span><span class="d-nm">' + t.name + '</span><span class="d-pr">' + t.price + "</span></button>"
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
      '<div class="donate-custom"><label class="d-lab" for="donate-amount">Or your own amount</label>' +
      '<div class="tip-field"><span class="tip-cur" aria-hidden="true">$</span>' +
      '<input id="donate-amount" type="number" inputmode="decimal" min="1.00" max="500" step="0.01" placeholder="2.50" aria-describedby="donate-amount-error"></div>' +
      '<p id="donate-amount-error" class="tip-error" role="alert" hidden></p></div>' +
      '<button type="button" class="btn donate-cta" aria-disabled="true">Donate $2.99</button>' +
      '<p class="donate-note">Paid securely on Creem. A tip gives the Supporter badge and a supporter avatar for 30 days, and nothing else — nobody has to tip to learn.</p>' +
      "</div></div>";
    document.body.appendChild(wrap);
    dWin = wrap;

    wrap.querySelector(".donate-mask").addEventListener("click", dClose);
    wrap.querySelector(".donate-x").addEventListener("click", dClose);
    wrap.querySelectorAll(".d-tip").forEach((b) => {
      b.addEventListener("click", () => {
        dPicked = Array.prototype.indexOf.call(wrap.querySelectorAll(".d-tip"), b);
        wrap.querySelectorAll(".d-tip").forEach((x, j) => {
          x.classList.toggle("picked", j === dPicked);
          x.setAttribute("aria-checked", String(j === dPicked));
        });
        const input = dInput();
        if (input) input.value = ""; // a character replaces a typed amount
        const em = b.querySelector(".d-em");
        if (em) { em.style.animation = "none"; void em.offsetWidth; em.style.animation = ""; } // bounce again
        dRefresh();
      });
    });
    const input = dInput();
    if (input) input.addEventListener("input", dRefresh);
    wrap.querySelector(".donate-cta").addEventListener("click", () => {
      const cta = wrap.querySelector(".donate-cta");
      if (cta.getAttribute("aria-disabled") === "true") {
        if (window.cpToast) window.cpToast(dCustom() ? dAmountError(dInput().value) || "Donation checkout is not set up yet." : "Donation checkout is not set up yet.");
        return;
      }
      const url = dCustom() ? CHECKOUT.tip_custom : CHECKOUT[TIPS[dPicked].key];
      if (url) location.href = url;
    });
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
