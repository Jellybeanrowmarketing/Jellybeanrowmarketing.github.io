(function () {
  var cfg = window.JRM_CHECKOUT;
  if (!cfg) return;

  var params = new URLSearchParams(window.location.search);
  var slug = (params.get("service") || "").trim().toLowerCase();
  var service = cfg.services[slug] || null;

  var missing = document.getElementById("service-missing");
  var flow = document.getElementById("checkout-flow");
  var list = document.getElementById("service-list");

  function money(amount) {
    return amount.toLocaleString("en-CA", { style: "currency", currency: "CAD" });
  }

  function todayStamp() {
    var now = new Date();
    var local = now.toLocaleString("en-CA", {
      timeZone: "America/St_Johns",
      year: "numeric",
      month: "long",
      day: "numeric"
    });
    var clock = now.toLocaleString("en-CA", {
      timeZone: "America/St_Johns",
      hour: "numeric",
      minute: "2-digit",
      timeZoneName: "short"
    });
    return {
      date: local,
      dateTime: local + " at " + clock,
      iso: now.toISOString()
    };
  }

  function plusOneMonth(from) {
    var next = new Date(from.getTime());
    next.setMonth(next.getMonth() + 1);
    return next.toLocaleString("en-CA", {
      timeZone: "America/St_Johns",
      year: "numeric",
      month: "long",
      day: "numeric"
    });
  }

  function setScheduleCell(label, value) {
    var cells = document.querySelectorAll("#agreement td");
    for (var i = 0; i < cells.length; i++) {
      if (cells[i].textContent.trim() === label && cells[i + 1]) {
        cells[i + 1].textContent = value;
        return;
      }
    }
  }

  function fillSchedule(item, stamp) {
    var platforms = "Not part of this service.";
    if (item.billing === "monthly" && /^(starter|basic|growth|enterprise|paid-ads)$/.test(currentSlug())) {
      platforms = "Not chosen on this page. Ad spend is paid by you directly to the ad platforms.";
    }
    var recurring = "None.";
    var minimum = "None.";
    if (item.billing === "monthly") {
      recurring = feeLabel(item) + " per month, starting " + plusOneMonth(startDateObj()) + ".";
      minimum = "3 months, then month to month with 30 days' written notice.";
    } else if (item.billing === "annual") {
      recurring = "Not a monthly charge. Renews at " + money(item.amount) + " CAD for a Canadian client, on each anniversary unless cancelled in writing before the renewal date.";
    }
    setScheduleCell("Order / Stripe reference", "Shown on your Stripe receipt after payment.");
    setScheduleCell("Service selected", item.name);
    setScheduleCell("Type", billingLabel(item.billing));
    var feeLine = feeLabel(item);
    if (currentSlug() === "paid-ads" && !isUsPaidAds()) {
      feeLine += ". A US client pays $750 USD per month.";
    } else if (currentSlug() !== "paid-ads") {
      feeLine += ". A US client is charged in US dollars.";
    }
    setScheduleCell("Fee", feeLine);
    setScheduleCell("Total charged today", feeLabel(item) + ", in the same currency as the fee");
    setScheduleCell("Recurring charge (if monthly)", recurring);
    setScheduleCell("Minimum term (if any)", minimum);
    setScheduleCell("Ad platforms (if paid ads)", platforms);
    setScheduleCell("Written quote / proposal reference (if any)", "None on this page.");
    setScheduleCell("Start Date", chosenStartLong());
  }

  function currentSlug() {
    var choice = document.getElementById("service-choice");
    return choice && choice.value ? choice.value : slug;
  }

  function startDateObj() {
    var input = document.getElementById("start-date");
    var iso = input && input.value;
    if (!iso || iso.split("-").length !== 3) return new Date();
    var parts = iso.split("-");
    return new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]), 12, 0, 0);
  }

  function chosenStartLong() {
    var input = document.getElementById("start-date");
    var iso = input && input.value;
    var months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    if (!iso || iso.split("-").length !== 3) return todayStamp().date;
    var parts = iso.split("-");
    return months[Number(parts[1]) - 1] + " " + Number(parts[2]) + ", " + parts[0];
  }

  function stJohnsISODate() {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/St_Johns",
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).format(new Date());
  }

  function billingLabel(kind) {
    if (kind === "monthly") return "Monthly service";
    if (kind === "annual") return "Annual plan";
    return "One-time project";
  }

  function fillList() {
    if (!list) return;
    var html = "";
    Object.keys(cfg.services).forEach(function (key) {
      var item = cfg.services[key];
      html += '<li><a href="get-started.html?service=' + encodeURIComponent(key) + '">' +
        item.name + " - " + item.priceLabel + "</a></li>";
    });
    list.innerHTML = html;
  }

  function fillServiceSelect() {
    var choice = document.getElementById("service-choice");
    if (!choice) return;
    Object.keys(cfg.services).forEach(function (key) {
      var item = cfg.services[key];
      var option = document.createElement("option");
      option.value = key;
      option.textContent = item.name + " - " + item.priceLabel;
      choice.appendChild(option);
    });
    if (cfg.services[slug]) choice.value = slug;
  }

  function showService(item) {
    var stamp = todayStamp();
    document.getElementById("agree-version").textContent = cfg.agreementVersion;
    document.getElementById("agree-date").textContent = stamp.date;
    document.getElementById("agree-version-2").textContent = cfg.agreementVersion;
    document.getElementById("agree-date-2").textContent = stamp.date;
    var signed = document.getElementById("signature-date");
    if (signed) signed.textContent = stamp.date;

    var minimumWrap = document.getElementById("minimum-wrap");
    var minimumBox = document.getElementById("minimum-term");
    var holdNote = document.getElementById("paid-ads-hold");
    if (!item) {
      document.getElementById("svc-name").textContent = "Choose a service";
      document.getElementById("svc-price").textContent = "";
      document.getElementById("svc-detail").textContent = "Pick the service and package in the agreement. If you opened this page from a service, it is already filled in.";
      document.getElementById("svc-billing").textContent = "Service";
      if (holdNote) holdNote.hidden = true;
      if (minimumWrap) minimumWrap.hidden = true;
      if (minimumBox) {
        minimumBox.required = false;
        minimumBox.checked = false;
      }
      return;
    }

    document.title = "Sign and pay: " + item.name + " | Jellybean Row Marketing";
    document.getElementById("svc-name").textContent = item.name;
    document.getElementById("svc-price").textContent = displayPrice(item);
    document.getElementById("svc-detail").textContent = item.detail;
    document.getElementById("svc-billing").textContent = billingLabel(item.billing);
    if (holdNote) holdNote.hidden = currentSlug() !== "paid-ads";
    document.getElementById("order-service").textContent = item.name;
    document.getElementById("order-type").textContent = billingLabel(item.billing);
    document.getElementById("order-fee").textContent = feeLabel(item);
    document.getElementById("order-total").textContent = feeLabel(item);
    refreshPaidAdsOption();

    var recurring = document.getElementById("order-recurring");
    var minimum = document.getElementById("order-minimum");
    if (item.billing === "monthly") {
      recurring.textContent = feeLabel(item) + " per month, after the first month.";
      minimum.textContent = "3 months, then month to month with 30 days' written notice.";
      minimumWrap.hidden = false;
      minimumBox.required = true;
    } else if (item.billing === "annual") {
      recurring.textContent = "Renews yearly at " + money(item.amount) + " CAD for a Canadian client, unless you cancel the renewal in writing before the renewal date.";
      minimum.textContent = "None. The year is paid upfront.";
      minimumWrap.hidden = true;
      minimumBox.required = false;
      minimumBox.checked = false;
    } else {
      recurring.textContent = "None. This is a one-time fee.";
      minimum.textContent = "None.";
      minimumWrap.hidden = true;
      minimumBox.required = false;
      minimumBox.checked = false;
    }
    document.getElementById("order-start").textContent = chosenStartLong();
    fillSchedule(item, stamp);
  }

  function isUsPaidAds() {
    var countryEl = document.getElementById("client-country");
    return currentSlug() === "paid-ads" && countryEl && countryEl.value === "United States";
  }

  function feeLabel(item) {
    if (isUsPaidAds()) return "$750.00 USD for a US client";
    return money(item.amount) + " CAD for a Canadian client";
  }

  function refreshPaidAdsOption() {
    var choice = document.getElementById("service-choice");
    if (!choice) return;
    for (var i = 0; i < choice.options.length; i++) {
      if (choice.options[i].value === "paid-ads") {
        choice.options[i].textContent = isUsPaidAds()
          ? "Paid ads - $750 USD/month (first platform)"
          : "Paid ads - $750 CAD/month (first platform)";
      }
    }
  }

  function displayPrice(item) {
    if (item && isUsPaidAds()) {
      return "$750 USD/month (first platform)";
    }
    return item ? item.priceLabel : "";
  }

  function checkoutUrl(item, email) {
    var link = item && item.paymentLink;
    var countryEl = document.getElementById("client-country");
    var country = countryEl ? countryEl.value : "";
    if (item && currentSlug() === "paid-ads" && country === "United States" && item.usPaymentLink) {
      link = item.usPaymentLink;
    }
    if (!link || link === cfg.paymentPlaceholder) return "";
    try {
      var url = new URL(link);
      if (email) url.searchParams.set("prefilled_email", email);
      return url.toString();
    } catch (err) {
      if (!email) return link;
      var joiner = link.indexOf("?") === -1 ? "?" : "&";
      return link + joiner + "prefilled_email=" + encodeURIComponent(email);
    }
  }
  cfg.checkoutUrl = checkoutUrl;

  fillList();
  fillServiceSelect();
  if (missing) missing.hidden = true;
  if (flow) flow.hidden = false;

  var startInput = document.getElementById("start-date");
  if (startInput && !startInput.value) startInput.value = stJohnsISODate();

  var countrySelect = document.getElementById("client-country");
  var currencyParam = (params.get("currency") || "").trim().toLowerCase();
  if (countrySelect) {
    if (currencyParam === "usd") countrySelect.value = "United States";
    else if (currencyParam === "cad") countrySelect.value = "Canada";
  }

  showService(cfg.services[currentSlug()] || null);

  if (countrySelect) {
    countrySelect.addEventListener("change", function () {
      showService(cfg.services[currentSlug()] || null);
    });
  }

  var choice = document.getElementById("service-choice");
  if (choice) {
    choice.addEventListener("change", function () {
      slug = choice.value;
      showService(cfg.services[slug] || null);
    });
  }
  if (startInput) {
    startInput.addEventListener("change", function () {
      showService(cfg.services[currentSlug()] || null);
    });
  }

  var printButton = document.getElementById("print-agreement");
  if (printButton) {
    printButton.addEventListener("click", function () {
      window.print();
    });
  }

  var form = document.getElementById("sign-form");
  var status = document.getElementById("form-status");
  var stepPay = document.getElementById("step-pay");
  var stepSign = document.getElementById("step-sign");

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    status.textContent = "";
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    service = cfg.services[currentSlug()] || null;
    if (!service) {
      status.textContent = "Choose a service and package before you sign.";
      if (choice) choice.focus();
      return;
    }

    var name = form.elements.name.value.trim().replace(/\s+/g, " ");
    var signature = form.elements["typed signature"].value.trim().replace(/\s+/g, " ");
    if (name.toLowerCase() !== signature.toLowerCase()) {
      status.textContent = "Type your full legal name as the signature. It needs to match the full legal name above.";
      form.elements["typed signature"].focus();
      return;
    }

    var now = todayStamp();
    var payload = {
      _subject: "Signed service agreement: " + service.name + " - " + name,
      _replyto: form.elements.email.value.trim(),
      "contact name": name,
      "business name": form.elements.business.value.trim(),
      email: form.elements.email.value.trim(),
      phone: form.elements.phone.value.trim(),
      address: form.elements.address.value.trim(),
      country: form.elements.country.value,
      service: service.name,
      package: service.priceLabel,
      "start date": chosenStartLong(),
      signature: signature,
      "date signed": now.date,
      "agreement version": cfg.agreementVersion,
      timestamp: now.dateTime + " (" + now.iso + ")",
      title: form.elements.title.value.trim(),
      "portfolio opt-out": form.elements["portfolio opt-out"].checked ? "Yes" : "No",
      "3-month minimum confirmed": service.billing === "monthly" ? "Yes" : "Not a monthly service",
      accept: "Yes"
    };

    var button = form.querySelector("[type='submit']");
    button.disabled = true;
    button.textContent = "Sending…";

    fetch(cfg.formspree, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload)
    }).then(function (res) {
      if (!res.ok) throw new Error("Formspree " + res.status);
      var link = checkoutUrl(service, payload.email);
      if (!link) {
        showPay(payload.email);
        return;
      }
      window.location.assign(link);
    }).catch(function () {
      button.disabled = false;
      button.textContent = "Sign and continue to payment";
      status.textContent = "That did not send. Nothing is signed yet. Email Tyler@Jellybeanrowmarketing.com.";
    });
  });

  function showPay(email) {
    stepSign.hidden = true;
    stepPay.hidden = false;
    document.getElementById("pay-service").textContent = service.name;
    document.getElementById("pay-price").textContent = displayPrice(service);
    document.getElementById("pay-email").textContent = email;

    var paySlot = document.getElementById("pay-slot");
    paySlot.replaceChildren();
    var link = checkoutUrl(service, email);
    if (!link) {
      var note = document.createElement("p");
      note.className = "lede";
      note.setAttribute("role", "status");
      note.textContent = "Thanks, your signed agreement is in. Tyler will email you a secure payment link within one business day.";
      paySlot.appendChild(note);
    } else {
      var href = link;
      var payLink = document.createElement("a");
      payLink.className = "pay-btn";
      payLink.id = "pay-link";
      payLink.href = href;
      payLink.textContent = "Pay " + displayPrice(service);
      paySlot.appendChild(payLink);
    }

    var heading = document.getElementById("pay-heading");
    heading.focus();
    heading.scrollIntoView({ behavior: "smooth", block: "start" });
  }
})();
