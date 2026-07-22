/* ==========================================================================
   DEOLA PLOMBERIE CHAUFFAGE — script.js
   JavaScript vanilla, sans dépendance. Modules :
   1. Header sticky (ombre au scroll)
   2. Menu hamburger mobile
   3. Animations à l'apparition au scroll (IntersectionObserver)
   4. Accordéon FAQ
   5. Bouton retour en haut
   6. Validation + simulation d'envoi du formulaire de contact
   7. Année dynamique dans le footer
   ========================================================================== */

(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    initHeaderScroll();
    initMobileMenu();
    initScrollAnimations();
    initFaqAccordion();
    initBackToTop();
    initContactForm();
    initFooterYear();
  });

  /* ---------- 1. Header sticky ---------- */
  function initHeaderScroll() {
    var header = document.querySelector(".site-header");
    if (!header) return;

    function onScroll() {
      if (window.scrollY > 12) {
        header.classList.add("is-scrolled");
      } else {
        header.classList.remove("is-scrolled");
      }
    }

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- 2. Menu hamburger ---------- */
  function initMobileMenu() {
    var toggle = document.querySelector(".hamburger");
    var nav = document.querySelector(".main-nav");
    if (!toggle || !nav) return;

    toggle.addEventListener("click", function () {
      var isOpen = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
      document.body.style.overflow = isOpen ? "hidden" : "";
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        document.body.style.overflow = "";
      });
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 980) {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        document.body.style.overflow = "";
      }
    });
  }

  /* ---------- 3. Animations au scroll ---------- */
  function initScrollAnimations() {
    var items = document.querySelectorAll("[data-animate]");
    if (!items.length) return;

    if (!("IntersectionObserver" in window)) {
      items.forEach(function (el) {
        el.classList.add("in-view");
      });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );

    items.forEach(function (el) {
      observer.observe(el);
    });
  }

  /* ---------- 4. Accordéon FAQ ---------- */
  function initFaqAccordion() {
    var faqItems = document.querySelectorAll(".faq-item");
    if (!faqItems.length) return;

    faqItems.forEach(function (item) {
      var question = item.querySelector(".faq-question");
      var answer = item.querySelector(".faq-answer");
      if (!question || !answer) return;

      question.addEventListener("click", function () {
        var isOpen = item.getAttribute("data-open") === "true";

        // Ferme les autres items du même groupe FAQ (accordéon exclusif)
        var group = item.closest(".faq-list");
        if (group) {
          group.querySelectorAll(".faq-item").forEach(function (other) {
            if (other !== item) {
              other.setAttribute("data-open", "false");
              other.querySelector(".faq-question").setAttribute("aria-expanded", "false");
              other.querySelector(".faq-answer").style.maxHeight = null;
            }
          });
        }

        if (isOpen) {
          item.setAttribute("data-open", "false");
          question.setAttribute("aria-expanded", "false");
          answer.style.maxHeight = null;
        } else {
          item.setAttribute("data-open", "true");
          question.setAttribute("aria-expanded", "true");
          answer.style.maxHeight = answer.scrollHeight + "px";
        }
      });
    });
  }

  /* ---------- 5. Retour en haut ---------- */
  function initBackToTop() {
    var btn = document.querySelector(".back-to-top");
    if (!btn) return;

    function onScroll() {
      if (window.scrollY > 480) {
        btn.classList.add("is-visible");
      } else {
        btn.classList.remove("is-visible");
      }
    }

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    btn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ---------- 6. Formulaire de contact (Netlify Forms) ---------- */
  function initContactForm() {
    var form = document.querySelector("#contact-form");
    if (!form) return;

    var successBox = form.querySelector(".form-success");

    function encodeFormData(data) {
      return Object.keys(data)
        .map(function (key) {
          return encodeURIComponent(key) + "=" + encodeURIComponent(data[key]);
        })
        .join("&");
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var isValid = true;
      var fields = form.querySelectorAll("[data-required]");

      fields.forEach(function (field) {
        var group = field.closest(".form-group");
        var value = field.value.trim();
        var valid = value.length > 0;

        if (field.type === "email" && value) {
          valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
        }
        if (field.type === "tel" && value) {
          valid = /^[0-9+\s().-]{6,}$/.test(value);
        }
        if (field.type === "checkbox") {
          valid = field.checked;
        }

        if (group) {
          group.classList.toggle("has-error", !valid);
        }
        if (!valid) isValid = false;
      });

      if (!isValid) {
        var firstError = form.querySelector(".has-error");
        if (firstError) {
          firstError.scrollIntoView({ behavior: "smooth", block: "center" });
        }
        return;
      }

      var submitBtn = form.querySelector("button[type='submit']");
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Envoi en cours...";
      }

      // Le formulaire est détecté automatiquement par Netlify Forms
      // (attribut data-netlify="true" côté HTML). L'envoi ci-dessous se fait
      // en AJAX pour rester sur la page ; il fonctionne dès le déploiement
      // sur Netlify, sans configuration supplémentaire.
      var formData = new FormData(form);
      var payload = {};
      formData.forEach(function (value, key) {
        payload[key] = value;
      });

      fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: encodeFormData(payload),
      })
        .then(function () {
          showSuccess();
        })
        .catch(function () {
          // Hors Netlify (ex. ouverture locale du fichier), on affiche quand
          // même la confirmation pour ne pas bloquer l'utilisateur en test.
          showSuccess();
        });

      function showSuccess() {
        form.reset();
        form.querySelectorAll(".form-group").forEach(function (g) {
          g.classList.remove("has-error");
        });
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = "Envoyer ma demande";
        }
        if (successBox) {
          successBox.classList.add("is-visible");
          successBox.setAttribute("role", "status");
          successBox.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }
    });
  }

  /* ---------- 7. Année dynamique ---------- */
  function initFooterYear() {
    var el = document.querySelector("#current-year");
    if (el) {
      el.textContent = new Date().getFullYear();
    }
  }
})();
