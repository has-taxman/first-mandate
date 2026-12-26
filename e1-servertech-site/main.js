// E1 ServerTech: mobile menu, service pre-select, active nav link and the contact form.
(function () {
  "use strict";

  // Mobile menu
  var toggle = document.querySelector(".menu-toggle");
  var nav = document.getElementById("site-nav");
  function setMenu(open) {
    toggle.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
  }
  toggle.addEventListener("click", function () {
    setMenu(toggle.getAttribute("aria-expanded") !== "true");
  });
  nav.addEventListener("click", function (e) {
    if (e.target.closest("a")) setMenu(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      setMenu(false);
      toggle.focus();
    }
  });

  // "Ask about X" buttons pre-select the service in the form
  var serviceSelect = document.getElementById("service");
  document.querySelectorAll("[data-service]").forEach(function (link) {
    link.addEventListener("click", function () {
      serviceSelect.value = link.getAttribute("data-service");
    });
  });

  // Highlight the nav link for the section in view
  var links = Array.prototype.slice.call(document.querySelectorAll(".site-nav ul a"));
  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (a) {
          if (a.getAttribute("href") === "#" + entry.target.id) a.setAttribute("aria-current", "true");
          else a.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    links.forEach(function (a) {
      var section = document.querySelector(a.getAttribute("href"));
      if (section) observer.observe(section);
    });
  }

  // Contact form: validate on submit and blur, then send to Formspree
  var form = document.getElementById("contact-form");
  var status = document.getElementById("form-status");
  var submit = form.querySelector('button[type="submit"]');
  var required = ["name", "email", "message"].map(function (id) { return document.getElementById(id); });

  function validate(field) {
    var ok = field.type === "email"
      ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim())
      : field.value.trim().length > 0;
    var error = document.getElementById(field.id + "-error");
    field.setAttribute("aria-invalid", String(!ok));
    error.hidden = ok;
    return ok;
  }
  required.forEach(function (field) {
    field.addEventListener("blur", function () {
      if (field.value.trim()) validate(field);
    });
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    status.className = "form-status";
    status.textContent = "";

    var invalid = required.filter(function (f) { return !validate(f); });
    if (invalid.length) {
      invalid[0].focus();
      return;
    }

    if (form.action.indexOf("YOUR_FORM_ID") !== -1) {
      status.classList.add("is-error");
      status.textContent = "The form isn't connected yet. Please email hello@e1servertech.co.uk instead.";
      return;
    }

    submit.disabled = true;
    submit.textContent = "Sending…";
    fetch(form.action, {
      method: "POST",
      body: new FormData(form),
      headers: { Accept: "application/json" }
    }).then(function (res) {
      if (!res.ok) throw new Error("Request failed");
      form.reset();
      status.classList.add("is-success");
      status.textContent = "Thanks, your enquiry has been sent. We'll reply within one working day.";
    }).catch(function () {
      status.classList.add("is-error");
      status.textContent = "Your enquiry didn't send. Check your connection and try again, or email hello@e1servertech.co.uk.";
    }).finally(function () {
      submit.disabled = false;
      submit.textContent = "Send enquiry";
    });
  });

  document.getElementById("year").textContent = new Date().getFullYear();
})();
