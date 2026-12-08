/* Jellybean Row Marketing — sitewide paid-ads promo banner.
   Loaded on every page. No Calendly or “book a call” wording.
   To update the remaining spots, change SPOTS_LEFT only.
   Set SPOTS_LEFT to 0 to hide the banner (offer full). */
(function () {
  "use strict";

  // === EDIT THIS NUMBER when a spot is taken ===
  var SPOTS_LEFT = 9;
  // === Optional copy (leave unless the offer itself changes) ===
  var HREF = "https://jellybeanrowmarketing.com/paid-advertising";
  var PRICE_LINE =
    "50% off paid ads management: $750/month + HST for your first 3 months (normally $1,500).";
  var OUTSIDE_LINE =
    "Outside NL: $750 CAD/month + applicable tax in the rest of Canada, or $750 USD/month (normally $1,500 USD) for US clients.";
  var TERMS_LINE = "First 10 new clients, ends January 1, 2027.";

  if (!SPOTS_LEFT || SPOTS_LEFT < 1) return;
  if (document.getElementById("jrm-promo")) return;

  var spotsLabel =
    "Only " + SPOTS_LEFT + " spot" + (SPOTS_LEFT === 1 ? "" : "s") + " left";

  var css =
    "#jrm-promo{position:fixed;top:0;left:0;right:0;z-index:200;" +
    "background:#2a3355;border-bottom:1px solid rgba(240,165,0,0.55);" +
    "font-family:'Barlow',sans-serif;color:#fff;" +
    "box-shadow:0 1px 0 rgba(41,184,224,0.12);}" +
    "#jrm-promo a{display:flex;flex-direction:column;align-items:center;justify-content:center;" +
    "gap:3px;padding:8px 20px;text-decoration:none;color:#fff;" +
    "max-width:1200px;margin:0 auto;}" +
    "#jrm-promo .jrm-promo-row{display:flex;align-items:center;justify-content:center;" +
    "gap:14px;flex-wrap:wrap;width:100%;}" +
    "#jrm-promo a:hover .jrm-promo-text{color:#3dd6f5;}" +
    "#jrm-promo a:focus-visible{outline:2px solid #29b8e0;outline-offset:-2px;}" +
    "#jrm-promo .jrm-promo-text{display:flex;flex-direction:column;align-items:center;gap:2px;" +
    "max-width:920px;font-size:14px;font-weight:400;line-height:1.4;" +
    "letter-spacing:0;text-align:center;color:#fff;}" +
    "#jrm-promo .jrm-promo-text strong{font-weight:600;color:#fff;}" +
    "#jrm-promo .jrm-promo-outside{display:block;width:100%;max-width:920px;font-size:13px;font-weight:400;line-height:1.35;color:#fff;}" +
    "#jrm-promo .jrm-promo-spots{flex:0 0 auto;" +
    "font-family:'Barlow Condensed',sans-serif;font-weight:800;font-size:12px;" +
    "letter-spacing:1.4px;text-transform:uppercase;color:#212844;" +
    "background:#f0a500;padding:4px 10px;border-radius:2px;white-space:nowrap;}" +
    "body.jrm-has-promo{padding-top:var(--jrm-promo-h,40px);}" +
    "body.jrm-has-promo nav," +
    // header.top only. A bare .top selector also matches .platform-icon.top.
    "body.jrm-has-promo header.top{top:var(--jrm-promo-h,40px) !important;}" +
    "body.jrm-has-promo #contact{scroll-margin-top:calc(88px + var(--jrm-promo-h,40px));}" +
    "@media(max-width:720px){" +
    "#jrm-promo a{padding:8px 14px;gap:4px;}" +
    "#jrm-promo .jrm-promo-row{gap:8px;}" +
    "#jrm-promo .jrm-promo-text{font-size:12.5px;line-height:1.45;}" +
    "#jrm-promo .jrm-promo-outside{font-size:12px;line-height:1.4;max-width:100%;}" +
    "#jrm-promo .jrm-promo-spots{font-size:11px;letter-spacing:1px;padding:3px 8px;}" +
    "}";

  var style = document.createElement("style");
  style.setAttribute("data-jrm-promo", "css");
  style.appendChild(document.createTextNode(css));
  document.head.appendChild(style);

  var aside = document.createElement("aside");
  aside.id = "jrm-promo";
  aside.setAttribute("role", "region");
  aside.setAttribute("aria-label", "Paid ads offer");

  var link = document.createElement("a");
  link.href = HREF;

  var text = document.createElement("span");
  text.className = "jrm-promo-text";
  var main = document.createElement("span");
  var strong = document.createElement("strong");
  strong.textContent = PRICE_LINE + " ";
  main.appendChild(strong);
  main.appendChild(document.createTextNode(TERMS_LINE));
  var outside = document.createElement("span");
  outside.className = "jrm-promo-outside";
  outside.textContent = OUTSIDE_LINE;
  text.appendChild(main);
  text.appendChild(outside);

  var badge = document.createElement("span");
  badge.className = "jrm-promo-spots";
  badge.textContent = spotsLabel;

  var row = document.createElement("span");
  row.className = "jrm-promo-row";
  row.appendChild(text);
  row.appendChild(badge);
  link.appendChild(row);
  link.appendChild(outside);
  aside.appendChild(link);

  document.body.classList.add("jrm-has-promo");
  document.body.insertBefore(aside, document.body.firstChild);

  function syncHeight() {
    var h = aside.offsetHeight;
    document.documentElement.style.setProperty("--jrm-promo-h", h + "px");
  }
  syncHeight();
  if (window.ResizeObserver) {
    new ResizeObserver(syncHeight).observe(aside);
  } else {
    window.addEventListener("resize", syncHeight);
  }
})();
