/* Sitewide banner for the Christmas Paid Ads Management price.
   No deadline, no spot count, and no promo code. */
(function () {
  "use strict";

  var HREF = "paid-advertising.html#pricing";
  var PRICE_LINE =
    "In the spirit of Christmas, we're changing our Paid Ads Management pricing to $750 CAD/month.";
  var REFERRAL_LINE =
    "When a paying Paid Ads client refers another business that signs up, the referring client gets $200 off each month for their first 3 months ($550 CAD/month).";
  var US_LINE =
    "US clients pay $750 USD/month, or $550 USD/month for the first 3 months after a referral.";

  if (document.getElementById("jrm-promo")) return;

  var css =
    "#jrm-promo{position:fixed;top:0;left:0;right:0;z-index:200;" +
    "background:#2a3355;border-bottom:1px solid rgba(240,165,0,0.55);" +
    "font-family:'Barlow',sans-serif;color:#fff;" +
    "box-shadow:0 1px 0 rgba(41,184,224,0.12);}" +
    "#jrm-promo a{display:flex;flex-direction:column;align-items:center;justify-content:center;" +
    "gap:3px;padding:8px 20px;text-decoration:none;color:#fff;" +
    "max-width:1200px;margin:0 auto;}" +
    "#jrm-promo a:hover .jrm-promo-text{color:#3dd6f5;}" +
    "#jrm-promo a:focus-visible{outline:2px solid #29b8e0;outline-offset:-2px;}" +
    "#jrm-promo .jrm-promo-text{display:flex;flex-direction:column;align-items:center;gap:2px;" +
    "max-width:920px;font-size:14px;font-weight:400;line-height:1.4;" +
    "letter-spacing:0;text-align:center;color:#fff;}" +
    "#jrm-promo .jrm-promo-text strong{font-weight:600;color:#fff;}" +
    "#jrm-promo .jrm-promo-outside{display:block;width:100%;max-width:920px;font-size:13px;font-weight:400;line-height:1.35;color:#fff;text-align:center;}" +
    "body.jrm-has-promo{padding-top:var(--jrm-promo-h,40px);}" +
    "body.jrm-has-promo nav," +
    "body.jrm-has-promo header.top{top:var(--jrm-promo-h,40px) !important;}" +
    "body.jrm-has-promo #contact{scroll-margin-top:calc(88px + var(--jrm-promo-h,40px));}" +
    "@media(max-width:720px){" +
    "#jrm-promo a{padding:8px 14px;gap:4px;}" +
    "#jrm-promo .jrm-promo-text{font-size:12.5px;line-height:1.45;}" +
    "#jrm-promo .jrm-promo-outside{font-size:12px;line-height:1.4;max-width:100%;}" +
    "}";

  var style = document.createElement("style");
  style.setAttribute("data-jrm-promo", "css");
  style.appendChild(document.createTextNode(css));
  document.head.appendChild(style);

  var aside = document.createElement("aside");
  aside.id = "jrm-promo";
  aside.setAttribute("role", "region");
  aside.setAttribute("aria-label", "Paid ads pricing");

  var link = document.createElement("a");
  link.href = HREF;

  var text = document.createElement("span");
  text.className = "jrm-promo-text";
  var strong = document.createElement("strong");
  strong.textContent = PRICE_LINE;
  text.appendChild(strong);
  var referral = document.createElement("span");
  referral.textContent = REFERRAL_LINE;
  text.appendChild(referral);

  var outside = document.createElement("span");
  outside.className = "jrm-promo-outside";
  outside.textContent = US_LINE;

  link.appendChild(text);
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
