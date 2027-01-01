/* Jellybean Row Marketing: GA4 and Meta Pixel tracking.
   Reads window.JRM_TRACKING from tracking-config.js.
   - Loads the Google tag (gtag.js) and configures GA4 only when ga4Id is set.
   - Loads the Meta Pixel base code and sends PageView only when metaPixelId is set.
   - Sends a lead when a lead form is sent successfully to Formspree:
       GA4 "generate_lead" and Meta "Lead".
     Lead forms: form.jbr-quote, form.jbr-site-check, form.jbr-referral-intro, form.jbr-onboard,
     and any other form whose action posts to Formspree.
     The Check-Up form (hidden page field "paid-ads-check-up.html") reports form_name "paid-ads-check-up".
     The signed service agreement on get-started.html (#sign-form) is not counted as a lead.
   - On a thank-you page (thank-you*.html) sends GA4 "generate_lead" with thank_you: true
     and Meta "Lead", at most once per browser session.
   Dedupe: every lead sent by this script sets a sessionStorage flag (jrm_lead_tracked).
   A successful form send on a thank-you page (the purchase intake form) is skipped if a
   lead was already sent in this session.
   A thank-you page view only sends its lead if no lead was sent yet in this session,
   so a form success followed by a thank-you page is counted once. If sessionStorage is
   blocked, the flag falls back to memory for the current page only.
   With both IDs empty, this file does nothing and makes no network requests. */
(function () {
  "use strict";

  var cfg = window.JRM_TRACKING || {};
  var ga4Id = String(cfg.ga4Id || "").trim();
  var metaPixelId = String(cfg.metaPixelId || "").trim();
  var ga4On = /^G-[A-Z0-9]{4,}$/i.test(ga4Id);
  var metaOn = /^\d{5,20}$/.test(metaPixelId);
  var LEAD_FORMS = "form.jbr-quote, form.jbr-site-check, form.jbr-referral-intro, form.jbr-onboard";
  var FORMSPREE = "formspree.io/f/";
  var FLAG = "jrm_lead_tracked";
  var memoryFlag = false;

  if (!ga4On && !metaOn) return;

  function loadScript(src) {
    var s = document.createElement("script");
    s.async = true;
    s.src = src;
    var first = document.getElementsByTagName("script")[0];
    first.parentNode.insertBefore(s, first);
  }

  if (ga4On) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", ga4Id);
    loadScript("https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(ga4Id));
  }

  if (metaOn) {
    if (!window.fbq) {
      var n = window.fbq = function () {
        n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
      };
      if (!window._fbq) window._fbq = n;
      n.push = n;
      n.loaded = true;
      n.version = "2.0";
      n.queue = [];
      loadScript("https://connect.facebook.net/en_US/fbevents.js");
    }
    window.fbq("init", metaPixelId);
    window.fbq("track", "PageView");
  }

  function leadAlreadySent() {
    if (memoryFlag) return true;
    try { return window.sessionStorage.getItem(FLAG) === "1"; } catch (e) { return false; }
  }

  function markLeadSent() {
    memoryFlag = true;
    try { window.sessionStorage.setItem(FLAG, "1"); } catch (e) { /* storage blocked */ }
  }

  function pageName() {
    var p = window.location.pathname.split("/").pop();
    return p || "index.html";
  }

  function sendLead(method, formName) {
    var params = { method: method, page_location: window.location.href, page_title: document.title };
    if (formName) params.form_name = formName;
    if (method === "thank_you_page") params.thank_you = true;
    if (ga4On) window.gtag("event", "generate_lead", params);
    if (metaOn) window.fbq("track", "Lead", { content_name: formName || pageName() });
    markLeadSent();
  }

  function formLabel(form) {
    var pageField = form.querySelector('input[name="page"]');
    if (pageField && pageField.value === "paid-ads-check-up.html") return "paid-ads-check-up";
    if (form.classList.contains("jbr-site-check")) return "site_check";
    if (form.classList.contains("jbr-referral-intro")) return "referral_intro";
    if (form.classList.contains("jbr-onboard")) return "purchase_intake";
    if (form.classList.contains("jbr-quote")) return "quote";
    return form.id || "formspree";
  }

  function isLeadForm(form) {
    if (!form || !form.matches) return false;
    if (form.id === "sign-form") return false;
    if (form.matches(LEAD_FORMS)) return true;
    return form.tagName === "FORM" && (form.getAttribute("action") || "").indexOf(FORMSPREE) !== -1;
  }

  /* Successful sends are detected by wrapping window.fetch. The site's form scripts
     (quote.js, paid-ads-landing.js) POST JSON to Formspree and only show the thank-you
     message when the response is ok. A submit on a lead form marks it as pending; the
     next Formspree POST is matched to it, and a lead is sent only if that response is ok. */
  var pending = [];

  document.addEventListener("submit", function (event) {
    var form = event.target;
    if (!isLeadForm(form)) return;
    if (typeof form.checkValidity === "function" && !form.checkValidity()) return;
    pending.push({ form: form, at: Date.now() });
  }, true);

  function takePending() {
    var now = Date.now();
    pending = pending.filter(function (p) { return now - p.at < 15000; });
    return pending.shift() || null;
  }

  if (typeof window.fetch === "function") {
    var originalFetch = window.fetch;
    window.fetch = function (input, init) {
      var url = typeof input === "string" ? input : (input && input.url) || "";
      var method = String((init && init.method) || (input && input.method) || "GET").toUpperCase();
      var result = originalFetch.apply(this, arguments);
      if (url.indexOf(FORMSPREE) !== -1 && method === "POST") {
        var entry = takePending();
        if (entry) {
          result.then(function (res) {
            if (!res || !res.ok) return;
            /* On a thank-you page the page view already sent the lead for this session,
               so a form sent on that same page is not counted a second time. */
            if (isThankYouPage() && leadAlreadySent()) return;
            sendLead("form_submit", formLabel(entry.form));
          }).catch(function () { /* failed send: no lead */ });
        }
      }
      return result;
    };
  }

  function isThankYouPage() {
    return /^thank-you[^\/]*\.html$/i.test(pageName()) || /^\/thank-you[^\/]*\/?$/i.test(window.location.pathname);
  }

  if (isThankYouPage() && !leadAlreadySent()) {
    sendLead("thank_you_page", "");
  }
})();
