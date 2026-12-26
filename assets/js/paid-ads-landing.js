/* Query params, checkout links, callout highlight, and Formspree helpers
   for Paid Ads landing pages and the purchase thank-you page. */
(function () {
  "use strict";

  var ENDPOINT = "https://formspree.io/f/xvzvandr";
  var params = new URLSearchParams(window.location.search);
  var currency = (params.get("currency") || "").trim().toLowerCase();
  var adStatus = (params.get("ad_status") || "").trim().toLowerCase();
  var vertical = (params.get("vertical") || "").trim();
  var pageVertical = (document.body.getAttribute("data-vertical") || "").trim();

  if (currency !== "usd" && currency !== "cad") currency = "";
  if (adStatus !== "active" && adStatus !== "gap") adStatus = "";
  if (!vertical) vertical = pageVertical;

  function checkoutHref() {
    var query = ["service=paid-ads"];
    if (currency) query.push("currency=" + encodeURIComponent(currency));
    if (adStatus) query.push("ad_status=" + encodeURIComponent(adStatus));
    if (vertical) query.push("vertical=" + encodeURIComponent(vertical));
    return "get-started.html?" + query.join("&");
  }

  document.querySelectorAll("a.js-paid-ads-checkout").forEach(function (link) {
    link.setAttribute("href", checkoutHref());
  });

  var highlightId = adStatus === "active" ? "already-running-ads" : adStatus === "gap" ? "competitor-gap" : "";
  if (highlightId) {
    var callout = document.getElementById(highlightId);
    if (callout) {
      callout.classList.add("is-highlighted");
      if (window.location.hash !== "#" + highlightId) {
        callout.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  }

  function fillHidden(form) {
    var verticalField = form.querySelector('[name="vertical"]');
    var statusField = form.querySelector('[name="ad_status"]');
    var currencyField = form.querySelector('[name="currency"]');
    if (verticalField) verticalField.value = vertical;
    if (statusField) statusField.value = adStatus;
    if (currencyField) currencyField.value = currency;
  }

  document.querySelectorAll("form.jbr-site-check, form.jbr-onboard, form.jbr-referral-intro").forEach(function (form) {
    form.setAttribute("action", ENDPOINT);
    form.setAttribute("method", "POST");
    fillHidden(form);
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      fillHidden(form);
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      var btn = form.querySelector("[type='submit']");
      var note = form.querySelector(".jbr-form-status");
      var data = {};
      new FormData(form).forEach(function (value, key) {
        data[key] = value;
      });
      var label = btn ? btn.textContent : "Send";
      if (btn) {
        btn.disabled = true;
        btn.textContent = "Sending...";
      }
      if (note) {
        note.textContent = "";
        note.classList.remove("is-error");
      }
      fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(data)
      }).then(function (res) {
        if (!res.ok) throw new Error("Formspree " + res.status);
        if (btn) {
          btn.textContent = form.classList.contains("jbr-onboard")
            ? "Intake sent"
            : form.classList.contains("jbr-referral-intro")
              ? "Referral sent"
              : "Request sent";
          btn.style.background = "#1a9c2a";
        }
        if (note) {
          note.textContent = form.classList.contains("jbr-onboard")
            ? "Thanks. We have your setup details and will follow up by email."
            : form.classList.contains("jbr-referral-intro")
              ? "Thanks. Tyler will follow up at the email you entered."
              : "Thanks. Tyler will reply at the email you entered.";
        }
        form.reset();
        fillHidden(form);
      }).catch(function () {
        if (btn) {
          btn.disabled = false;
          btn.textContent = label;
          btn.style.background = "";
        }
        if (note) {
          note.classList.add("is-error");
          note.textContent = "That did not send. Email tyler@jellybeanrowmarketing.com.";
        }
      });
    });
  });

  var copyBtn = document.getElementById("copy-referral-note");
  var copyStatus = document.getElementById("copy-referral-status");
  var referralNote = document.getElementById("referral-note");
  if (copyBtn && referralNote) {
    copyBtn.addEventListener("click", function () {
      var text = referralNote.value || referralNote.textContent || "";
      function done(ok) {
        copyBtn.textContent = ok ? "Copied" : "Copy referral note";
        if (copyStatus) {
          copyStatus.textContent = ok
            ? "Referral note copied. You can paste it into a text or email."
            : "Copy did not work. Select the note and copy it yourself.";
        }
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { done(true); }).catch(function () { done(false); });
      } else {
        referralNote.focus();
        referralNote.select();
        try {
          done(document.execCommand("copy"));
        } catch (err) {
          done(false);
        }
      }
    });
  }
})();
