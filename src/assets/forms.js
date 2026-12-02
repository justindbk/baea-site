// Sends the "Get involved" contact form and newsletter signups to the
// Google Apps Script web app set in src/_data/site.json ("formEndpoint").
// The script saves each submission as a row in a Google Sheet.
(function () {
  var endpoint = window.BAEDA_FORM_ENDPOINT || "";
  var CONTACT = window.BAEDA_EMAIL || "";
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function setStatus(form, msg, kind) {
    var el = form.querySelector(".form-status");
    if (!el) return;
    el.textContent = msg;
    el.className = "form-status" + (kind ? " " + kind : "");
  }

  function validate(form) {
    var firstBad = null;
    form.querySelectorAll("[required]").forEach(function (el) {
      var v = el.value.trim();
      var bad = !v || (el.type === "email" && !EMAIL.test(v));
      el.setAttribute("aria-invalid", bad ? "true" : "false");
      if (bad && !firstBad) firstBad = el;
    });
    if (firstBad) firstBad.focus();
    return !firstBad;
  }

  function payload(form) {
    var data = new FormData(form);
    var out = new URLSearchParams();
    var interests = data.getAll("interests");
    data.forEach(function (v, k) { if (k !== "interests") out.append(k, String(v).trim()); });
    if (interests.length) out.set("interests", interests.join("; "));
    if (form.dataset.form === "contact" && !data.get("newsletter")) out.set("newsletter", "no");
    out.set("page", location.pathname);
    return out;
  }

  document.querySelectorAll("form[data-form]").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (form.website && form.website.value) return; // spam trap
      if (!validate(form)) { setStatus(form, "Please fill in the highlighted fields.", "err"); return; }

      // Stop double-submits of the same address from this browser.
      var email = (form.email.value || "").trim().toLowerCase();
      var key = "baeda-" + form.dataset.form + "-" + email;
      if (form.dataset.form === "newsletter") {
        try { if (localStorage.getItem(key)) { setStatus(form, "You're already on the list. Thanks!", "ok"); return; } } catch (_) {}
      }

      if (!endpoint) {
        setStatus(form, "This form isn't connected yet. Please email " + CONTACT + ".", "err");
        return;
      }

      var btn = form.querySelector("button[type=submit]");
      btn.disabled = true;
      setStatus(form, "Sending…");

      fetch(endpoint, { method: "POST", mode: "no-cors", body: payload(form) })
        .then(function () {
          try { localStorage.setItem(key, "1"); } catch (_) {}
          form.reset();
          setStatus(form, form.dataset.form === "newsletter"
            ? "You're on the list. Thanks for signing up!"
            : "Thanks! Your message has been sent and we'll be in touch soon.", "ok");
        })
        .catch(function () {
          setStatus(form, "Something went wrong. Please try again, or email " + CONTACT + ".", "err");
        })
        .finally(function () { btn.disabled = false; });
    });
  });
})();
