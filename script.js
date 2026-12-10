(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const scrollBehavior = () => (reduceMotion.matches ? "auto" : "smooth");
  const WHATSAPP = "77073807175";

  /* -----------------------------------------------------------------------
     Header
     ----------------------------------------------------------------------- */

  const header = $("#site-header");

  const updateHeader = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 20);
  };

  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  /* -----------------------------------------------------------------------
     Mobile CTA
     ----------------------------------------------------------------------- */

  const mobileCta = $(".mobile-cta");
  const updateMobileCta = () => {
    if (!mobileCta) return;
    const form = document.getElementById("form-card");
    const footer = document.querySelector(".site-footer");
    const viewportHeight = window.innerHeight;
    const formRect = form?.getBoundingClientRect();
    const footerRect = footer?.getBoundingClientRect();
    const formInView = Boolean(formRect && formRect.top < viewportHeight - 80 && formRect.bottom > 120);
    const footerInView = Boolean(footerRect && footerRect.top < viewportHeight);
    const shouldShow = window.scrollY > 600 && !formInView && !footerInView;
    mobileCta.classList.toggle("is-visible", shouldShow);
  };

  updateMobileCta();
  window.addEventListener("scroll", updateMobileCta, { passive: true });
  window.addEventListener("resize", updateMobileCta);
  window.addEventListener("load", updateMobileCta);

  /* -----------------------------------------------------------------------
     Mobile menu
     ----------------------------------------------------------------------- */

  const burger = $(".burger");
  const mobileMenu = $("#mobile-menu");
  const menuClose = $(".menu-close");
  const pageRegions = [$("#main"), $(".site-footer"), header, $(".topbar"), $(".skip-link")].filter(Boolean);
  let lastMenuTrigger = null;

  const setPageInert = (inert) => {
    pageRegions.forEach((region) => {
      region.inert = inert;
    });
  };

  const openMenu = () => {
    if (!mobileMenu || !burger) return;
    lastMenuTrigger = burger;
    mobileMenu.inert = false;
    mobileMenu.classList.add("is-open");
    mobileMenu.setAttribute("aria-hidden", "false");
    burger.setAttribute("aria-expanded", "true");
    burger.setAttribute("aria-label", "Закрыть меню");
    document.body.classList.add("menu-open");
    menuClose?.focus({ preventScroll: true });
    setPageInert(true);
  };

  const closeMenu = (restoreFocus = true) => {
    if (!mobileMenu || !burger) return;
    document.body.classList.remove("menu-open");
    setPageInert(false);
    if (restoreFocus && lastMenuTrigger instanceof HTMLElement) {
      lastMenuTrigger.focus({ preventScroll: true });
    } else if (mobileMenu.contains(document.activeElement)) {
      document.activeElement.blur();
    }
    mobileMenu.classList.remove("is-open");
    mobileMenu.setAttribute("aria-hidden", "true");
    mobileMenu.inert = true;
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "Открыть меню");
  };

  burger?.addEventListener("click", () => {
    const isOpen = burger.getAttribute("aria-expanded") === "true";
    isOpen ? closeMenu() : openMenu();
  });

  menuClose?.addEventListener("click", () => closeMenu());

  if (mobileMenu) {
    $$("a", mobileMenu).forEach((link) => {
      link.addEventListener("click", () => closeMenu(true));
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && mobileMenu?.classList.contains("is-open")) {
      closeMenu();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 980 && mobileMenu?.classList.contains("is-open")) {
      closeMenu(false);
    }
  });

  /* -----------------------------------------------------------------------
     Form selection
     ----------------------------------------------------------------------- */

  const formCard = $("#form-card");
  const bookingForm = $("#booking-form");
  const serviceSelect = $("#service");
  const nameField = $("#name");
  let highlightTimer = 0;

  const flashForm = () => {
    if (!formCard) return;
    window.clearTimeout(highlightTimer);
    formCard.classList.remove("is-highlight");
    void formCard.offsetWidth;
    formCard.classList.add("is-highlight");
    highlightTimer = window.setTimeout(() => formCard.classList.remove("is-highlight"), 1000);
  };

  const setSelectValue = (select, value) => {
    if (!select || !value) return;
    const option = Array.from(select.options).find((item) => item.value === value);
    if (option) select.value = value;
  };

  const scrollToForm = () => {
    if (!formCard) return;
    const top = formCard.getBoundingClientRect().top + window.scrollY - 92;
    window.scrollTo({ top: Math.max(0, top), behavior: scrollBehavior() });
    window.setTimeout(() => {
      nameField?.focus({ preventScroll: true });
    }, reduceMotion.matches ? 40 : 480);
  };

  const selectService = (service) => {
    if (!bookingForm) return;
    setSelectValue(serviceSelect, service);
    saveFormState();
    flashForm();
    scrollToForm();
    const status = $("#form-status");
    if (status) status.textContent = "";
  };

  $$(".service-row").forEach((row) => {
    row.addEventListener("click", () => selectService(row.dataset.service));
  });

  $$('a[href="#form-card"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      if (link.dataset.service) selectService(link.dataset.service);
      else scrollToForm();
    });
  });

  /* -----------------------------------------------------------------------
     Open status (Almaty time)
     ----------------------------------------------------------------------- */

  const updateOpenStatus = () => {
    const nodes = $$("[data-open-status]");
    if (!nodes.length) return;

    try {
      const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Almaty",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23"
      }).formatToParts(new Date());

      const get = (type) => parts.find((part) => part.type === type)?.value;
      const hour = Number(get("hour"));
      const minute = Number(get("minute"));
      const minutes = hour * 60 + minute;
      const isOpen = minutes >= 9 * 60 && minutes < 18 * 60;

      nodes.forEach((node) => {
        node.textContent = isOpen ? "Сейчас открыто · до 18:00" : "Сейчас закрыто · ежедневно 09:00–18:00";
        node.dataset.state = isOpen ? "open" : "closed";
      });
    } catch (error) {
      nodes.forEach((node) => {
        node.textContent = "Ежедневно 09:00–18:00";
        node.dataset.state = "closed";
      });
    }
  };

  updateOpenStatus();
  window.setInterval(updateOpenStatus, 60000);

  /* -----------------------------------------------------------------------
     Booking form
     ----------------------------------------------------------------------- */

  const phoneInput = $("#phone");
  const carInput = $("#car");
  const commentField = $("#comment");
  const consentInput = $("#consent");
  const formStatus = $("#form-status");
  const formSuccess = $("#form-success");
  const messagePreview = $("#message-preview");
  const waLink = $("#wa-link");
  const editFormButton = $("#edit-form");
  const STORAGE_KEY = "nnn-service-booking";

  const fields = {
    name: {
      input: nameField,
      error: $("#name-error"),
      validate: (value) => value.trim().length >= 2,
      message: "Укажите имя — как к вам обращаться."
    },
    phone: {
      input: phoneInput,
      error: $("#phone-error"),
      validate: (value) => {
        const digits = value.replace(/\D/g, "");
        return digits.length >= 10 && digits.length <= 15;
      },
      message: "Введите телефон: не менее 10 цифр."
    },
    consent: {
      input: consentInput,
      error: $("#consent-error"),
      validate: () => Boolean(consentInput?.checked),
      message: "Подтвердите согласие на обработку данных."
    }
  };

  const setFieldError = (field, message) => {
    if (!field.input) return;
    field.input.setAttribute("aria-invalid", "true");
    if (field.error) field.error.textContent = message || "";
  };

  const clearFieldError = (field) => {
    if (!field.input) return;
    field.input.removeAttribute("aria-invalid");
    if (field.error) field.error.textContent = "";
  };

  const validateField = (field) => {
    if (!field.input) return true;
    const valid = field.validate(field.input.value || "");
    if (valid) clearFieldError(field);
    else setFieldError(field, field.message);
    return valid;
  };

  const formatPhone = (value) => {
    let digits = value.replace(/\D/g, "");
    if (digits.length === 11 && digits.startsWith("8")) digits = `7${digits.slice(1)}`;
    if (digits.length === 11 && digits.startsWith("7")) {
      return `+7 ${digits.slice(1, 4)} ${digits.slice(4, 7)} ${digits.slice(7, 9)} ${digits.slice(9, 11)}`;
    }
    if (digits.length === 10) {
      return `+7 ${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6, 8)} ${digits.slice(8, 10)}`;
    }
    return value.trim();
  };

  const loadFormState = () => {
    try {
      const stored = window.sessionStorage.getItem(STORAGE_KEY);
      if (!stored) return;
      const data = JSON.parse(stored);
      if (nameField && data.name) nameField.value = data.name;
      if (phoneInput && data.phone) phoneInput.value = data.phone;
      if (carInput && data.car) carInput.value = data.car;
      if (serviceSelect && data.service) setSelectValue(serviceSelect, data.service);
      if (commentField && data.comment) commentField.value = data.comment;
    } catch (error) {
      /* sessionStorage can be unavailable; the form still works. */
    }
  };

  function saveFormState() {
    try {
      window.sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          name: nameField?.value || "",
          phone: phoneInput?.value || "",
          car: carInput?.value || "",
          service: serviceSelect?.value || "",
          comment: commentField?.value || ""
        })
      );
    } catch (error) {
      /* Ignore storage errors. */
    }
  }

  const buildMessage = () => {
    const lines = [
      "Заявка с сайта NNN Service",
      "",
      `Имя: ${nameField?.value.trim() || "—"}`,
      `Телефон: ${phoneInput?.value.trim() || "—"}`,
      carInput?.value.trim() ? `Авто: ${carInput.value.trim()}` : "Авто: не указано",
      `Что нужно: ${serviceSelect?.value || "Замена масла"}`,
      commentField?.value.trim() ? `Комментарий: ${commentField.value.trim()}` : "",
      "",
      "Прошу связаться для записи."
    ];

    return lines.filter((line, index, array) => line !== "" || (index > 0 && array[index - 1] !== "")).join("\n");
  };

  const showSuccess = (message, url) => {
    if (!bookingForm || !formSuccess) return;
    if (messagePreview) messagePreview.textContent = message;
    if (waLink) waLink.href = url;
    bookingForm.hidden = true;
    formSuccess.hidden = false;
    formSuccess.setAttribute("tabindex", "-1");
    formSuccess.focus({ preventScroll: true });
  };

  bookingForm?.addEventListener("input", (event) => {
    const target = event.target;
    if (target instanceof HTMLElement) {
      const field = Object.values(fields).find((item) => item.input === target);
      if (field && target.getAttribute("aria-invalid") === "true") clearFieldError(field);
    }
    saveFormState();
  });

  bookingForm?.addEventListener("change", (event) => {
    if (event.target === consentInput && consentInput?.checked) clearFieldError(fields.consent);
    saveFormState();
  });

  phoneInput?.addEventListener("blur", () => {
    if (phoneInput.value.trim()) {
      phoneInput.value = formatPhone(phoneInput.value);
      saveFormState();
    }
  });

  bookingForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    if (formStatus) formStatus.textContent = "";

    const validFields = [fields.name, fields.phone, fields.consent];
    const validity = validFields.map((field) => validateField(field));
    const firstInvalid = validFields.find((field, index) => !validity[index]);

    if (firstInvalid) {
      if (formStatus) formStatus.textContent = "Проверьте поля, отмеченные ниже.";
      firstInvalid.input?.focus({ preventScroll: false });
      return;
    }

    if (phoneInput) phoneInput.value = formatPhone(phoneInput.value);
    saveFormState();

    const message = buildMessage();
    const url = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank", "noopener,noreferrer");
    showSuccess(message, url);
  });

  editFormButton?.addEventListener("click", () => {
    if (!bookingForm || !formSuccess) return;
    formSuccess.hidden = true;
    bookingForm.hidden = false;
    nameField?.focus({ preventScroll: false });
  });

  loadFormState();

  /* -----------------------------------------------------------------------
     Gallery & lightbox
     ----------------------------------------------------------------------- */

  const galleryItems = $$("[data-gallery]");
  const lightbox = $("#lightbox");
  const lightboxImage = $("#lightbox-image");
  const lightboxCaption = $("#lightbox-caption");
  const lightboxCount = $("#lightbox-count");
  const lightboxClose = $(".lightbox-close");
  const lightboxPrev = $("[data-lightbox-prev]");
  const lightboxNext = $("[data-lightbox-next]");
  let lightboxIndex = 0;
  let lastGalleryTrigger = null;

  const galleryData = galleryItems.map((item) => {
    const image = $("img", item);
    return {
      src: image?.getAttribute("src") || "",
      alt: image?.getAttribute("alt") || "",
      caption: item.dataset.caption || ""
    };
  });

  const setLightboxSlide = (index) => {
    if (!galleryData.length) return;
    lightboxIndex = (index + galleryData.length) % galleryData.length;
    const data = galleryData[lightboxIndex];
    if (lightboxImage) {
      lightboxImage.src = data.src;
      lightboxImage.alt = data.alt;
    }
    if (lightboxCaption) lightboxCaption.textContent = data.caption;
    if (lightboxCount) {
      lightboxCount.textContent = `${String(lightboxIndex + 1).padStart(2, "0")} / ${String(galleryData.length).padStart(2, "0")}`;
    }
  };

  const openLightbox = (index) => {
    if (!lightbox || typeof lightbox.showModal !== "function") return;
    lastGalleryTrigger = document.activeElement;
    setLightboxSlide(index);
    lightbox.showModal();
    document.body.classList.add("lightbox-open");
    lightboxClose?.focus({ preventScroll: true });
  };

  const closeLightbox = () => {
    lightbox?.close();
  };

  galleryItems.forEach((item, index) => {
    item.addEventListener("click", () => openLightbox(index));
  });

  lightboxClose?.addEventListener("click", closeLightbox);
  lightboxPrev?.addEventListener("click", () => setLightboxSlide(lightboxIndex - 1));
  lightboxNext?.addEventListener("click", () => setLightboxSlide(lightboxIndex + 1));

  lightbox?.addEventListener("click", (event) => {
    if (event.target === lightbox) closeLightbox();
  });

  lightbox?.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      setLightboxSlide(lightboxIndex + 1);
    }
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      setLightboxSlide(lightboxIndex - 1);
    }
  });

  lightbox?.addEventListener("close", () => {
    document.body.classList.remove("lightbox-open");
    if (lastGalleryTrigger instanceof HTMLElement) {
      lastGalleryTrigger.focus({ preventScroll: true });
    }
  });

  /* -----------------------------------------------------------------------
     Small niceties
     ----------------------------------------------------------------------- */

  const year = new Date().getFullYear();
  const copyright = $(".footer-bottom p");
  if (copyright && copyright.textContent.includes("2026") && year !== 2026) {
    copyright.textContent = copyright.textContent.replace("2026", String(year));
  }
})();
