const storageKey = "kizuna:demo:business-onboarding:v1";
const app = document.querySelector("[data-onboarding-app]");

if (app) {
  const wizard = app.querySelector("[data-onboarding-wizard]");
  const completeView = app.querySelector("[data-onboarding-complete]");
  const stepPanels = Array.from(app.querySelectorAll("[data-step-panel]"));
  const stepIndicators = Array.from(app.querySelectorAll("[data-step-indicator]"));
  const stepCounts = Array.from(app.querySelectorAll("[data-step-count]"));
  const stepProgressBars = Array.from(app.querySelectorAll("[data-step-progress]"));
  const progressPercents = Array.from(app.querySelectorAll("[data-progress-percent]"));
  const stepError = app.querySelector("[data-step-error]");
  const backButton = app.querySelector("[data-step-back]");
  const nextButton = app.querySelector("[data-step-next]");
  const finishButton = app.querySelector("[data-step-finish]");
  const reviewBackButton = app.querySelector("[data-review-back]");
  const saveStatus = app.querySelector("[data-save-status]");
  const formFields = Array.from(app.querySelectorAll("[data-field]"));
  const themeButtons = Array.from(app.querySelectorAll("[data-theme-choice]"));
  const accentButtons = Array.from(app.querySelectorAll("[data-accent-choice]"));
  const loyaltyButtons = Array.from(app.querySelectorAll("[data-loyalty-choice]"));
  const loyaltyPanels = Array.from(app.querySelectorAll("[data-loyalty-fields]"));
  const promoButtons = Array.from(app.querySelectorAll("[data-promo-template]"));
  const resetButtons = Array.from(app.querySelectorAll("[data-reset-demo]"));
  const logoInput = app.querySelector("[data-logo-input]");
  const logoDropzone = app.querySelector("[data-logo-dropzone]");
  const logoError = app.querySelector("[data-logo-error]");
  const cropDialog = app.querySelector("[data-logo-crop-dialog]");
  const cropCanvas = app.querySelector("[data-logo-crop-canvas]");
  const cropZoom = app.querySelector("[data-logo-zoom]");
  const cropError = app.querySelector("[data-crop-error]");
  const cropApplyButton = app.querySelector("[data-crop-apply]");
  const cropCancelButtons = Array.from(app.querySelectorAll("[data-crop-cancel]"));
  const maxLogoSize = 1024 * 1024;
  const cropSize = 320;

  const themeNames = {
    cobalto: "Cobalto",
    bosque: "Bosque",
    lavanda: "Lavanda",
    arcilla: "Arcilla",
  };

  const categoryNames = {
    cafeteria: "Cafetería",
    restaurante: "Restaurante",
    barberia: "Barbería",
    belleza: "Belleza y bienestar",
    comercio: "Comercio local",
    servicios: "Otro servicio",
  };

  const themes = {
    cobalto: {
      surface: ["from-[#315f91]", "via-[#244a72]", "to-[#182b43]"],
      text: ["text-white"],
      orb: ["bg-[#7dc0e7]/15"],
    },
    bosque: {
      surface: ["from-[#34765f]", "via-[#245b4d]", "to-[#18382f]"],
      text: ["text-white"],
      orb: ["bg-[#9de0bd]/15"],
    },
    lavanda: {
      surface: ["from-[#8066b0]", "via-[#5e4d8c]", "to-[#342d50]"],
      text: ["text-white"],
      orb: ["bg-[#d0b9ff]/15"],
    },
    arcilla: {
      surface: ["from-[#b46a4f]", "via-[#86533f]", "to-[#49372f]"],
      text: ["text-white"],
      orb: ["bg-[#f5c29f]/15"],
    },
  };

  const accents = {
    ambar: ["bg-[#e39b4b]", "text-[#17120d]"],
    cielo: ["bg-[#64b9dc]", "text-[#11151c]"],
    violeta: ["bg-[#a58be0]", "text-[#201928]"],
    menta: ["bg-[#78c7a6]", "text-[#12241d]"],
  };

  const promoTemplates = {
    bienvenida: {
      title: "Tu primera visita tiene premio",
      description: "Únete al programa y recibe un detalle especial en tu próxima visita.",
    },
    doble: {
      title: "Puntos dobles esta semana",
      description: "Visítanos esta semana y avanza el doble hacia tu recompensa.",
    },
    regreso: {
      title: "Te guardamos un detalle",
      description: "Vuelve pronto y disfruta una sorpresa preparada para ti.",
    },
  };

  const makeEmptyDraft = () => ({
    currentStep: 1,
    completed: false,
    businessName: "",
    businessCategory: "",
    locationName: "",
    theme: "",
    accent: "ambar",
    logoName: "",
    logoDataUrl: "",
    loyaltyType: "",
    visitsGoal: "",
    spendThreshold: "",
    spendPoints: "",
    rewardName: "",
    rewardDescription: "",
    rewardPoints: "",
    promoTemplate: "",
    promoTitle: "",
    promoDescription: "",
    staffEmail: "",
    followUps: { logo: false, staff: false, location: false },
  });

  const readDraft = () => {
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (!saved) return makeEmptyDraft();

      const parsed = JSON.parse(saved);
      if (!parsed || typeof parsed !== "object") return makeEmptyDraft();
      const logoDataUrl = typeof parsed.logoDataUrl === "string" &&
        parsed.logoDataUrl.length <= 1_450_000 &&
        /^data:image\/(png|jpeg|webp);base64,/i.test(parsed.logoDataUrl)
        ? parsed.logoDataUrl
        : "";

      return {
        ...makeEmptyDraft(),
        ...parsed,
        logoName: logoDataUrl ? String(parsed.logoName ?? "") : "",
        logoDataUrl,
        currentStep: Math.min(7, Math.max(1, Number(parsed.currentStep) || 1)),
        followUps: { ...makeEmptyDraft().followUps, ...parsed.followUps },
      };
    } catch {
      return makeEmptyDraft();
    }
  };

  let draft = readDraft();
  let cropImage;
  let pendingLogoName = "";
  let cropOffsetX = 0;
  let cropOffsetY = 0;
  let dragPointerId;
  let lastPointerX = 0;
  let lastPointerY = 0;
  let logoReadSequence = 0;

  const persistDraft = () => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(draft));
      if (saveStatus) saveStatus.textContent = "Guardado en este navegador.";
    } catch {
      if (saveStatus) saveStatus.textContent = "No se pudo guardar en este navegador.";
    }
  };

  const drawLogoCrop = () => {
    if (!(cropCanvas instanceof HTMLCanvasElement) || !cropImage) return;
    const context = cropCanvas.getContext("2d");
    if (!context) {
      if (cropError) {
        cropError.textContent = "No se pudo preparar la vista de recorte en este navegador.";
        cropError.hidden = false;
      }
      return;
    }

    const zoom = Number(cropZoom?.value ?? 1);
    const baseScale = Math.max(
      cropSize / cropImage.naturalWidth,
      cropSize / cropImage.naturalHeight,
    );
    const imageWidth = cropImage.naturalWidth * baseScale * zoom;
    const imageHeight = cropImage.naturalHeight * baseScale * zoom;
    const maxOffsetX = Math.max(0, (imageWidth - cropSize) / 2);
    const maxOffsetY = Math.max(0, (imageHeight - cropSize) / 2);

    cropOffsetX = Math.min(maxOffsetX, Math.max(-maxOffsetX, cropOffsetX));
    cropOffsetY = Math.min(maxOffsetY, Math.max(-maxOffsetY, cropOffsetY));

    const imageX = (cropSize - imageWidth) / 2 + cropOffsetX;
    const imageY = (cropSize - imageHeight) / 2 + cropOffsetY;

    context.clearRect(0, 0, cropSize, cropSize);
    context.save();
    context.beginPath();
    context.arc(cropSize / 2, cropSize / 2, cropSize / 2, 0, Math.PI * 2);
    context.clip();
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";
    context.drawImage(cropImage, imageX, imageY, imageWidth, imageHeight);
    context.restore();
  };

  const loadLogoForCrop = (file) => {
    if (!file) return;
    const requestId = ++logoReadSequence;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      if (logoError) {
        logoError.textContent = "Usa una imagen PNG, JPG o WebP.";
        logoError.hidden = false;
      }
      if (logoInput instanceof HTMLInputElement) logoInput.value = "";
      return;
    }
    if (file.size > maxLogoSize) {
      if (logoError) {
        logoError.textContent = "La imagen debe pesar 1 MB o menos para esta demostración.";
        logoError.hidden = false;
      }
      if (logoInput instanceof HTMLInputElement) logoInput.value = "";
      return;
    }

    const reader = new FileReader();
    reader.addEventListener("load", () => {
      if (requestId !== logoReadSequence) return;
      if (typeof reader.result !== "string") {
        if (logoError) {
          logoError.textContent = "No pudimos leer esa imagen. Intenta con otro archivo.";
          logoError.hidden = false;
        }
        return;
      }

      const image = new Image();
      image.addEventListener("load", () => {
        if (requestId !== logoReadSequence) return;
        cropImage = image;
        pendingLogoName = file.name;
        cropOffsetX = 0;
        cropOffsetY = 0;
        if (cropZoom instanceof HTMLInputElement) cropZoom.value = "1";
        if (logoError) {
          logoError.textContent = "";
          logoError.hidden = true;
        }
        if (cropError) {
          cropError.textContent = "";
          cropError.hidden = true;
        }
        drawLogoCrop();
        if (cropDialog instanceof HTMLDialogElement && !cropDialog.open) cropDialog.showModal();
      });
      image.addEventListener("error", () => {
        if (requestId !== logoReadSequence) return;
        if (logoError) {
          logoError.textContent = "No pudimos abrir esa imagen. Intenta con otro archivo.";
          logoError.hidden = false;
        }
      });
      image.src = reader.result;
    });
    reader.addEventListener("error", () => {
      if (requestId !== logoReadSequence) return;
      if (logoError) {
        logoError.textContent = "No pudimos leer esa imagen. Intenta con otro archivo.";
        logoError.hidden = false;
      }
    });
    reader.readAsDataURL(file);
    if (logoInput instanceof HTMLInputElement) logoInput.value = "";
  };

  const setPressedChoice = (buttons, selectedValue, valueAttribute) => {
    buttons.forEach((button) => {
      button.setAttribute(
        "aria-pressed",
        String(button.dataset[valueAttribute] === selectedValue),
      );
    });
  };

  const updateLogoPreview = () => {
    const logoImage = app.querySelector("[data-preview-logo]");
    const logoMark = app.querySelector("[data-preview-mark]");
    if (!logoImage || !logoMark) return;

    if (draft.logoDataUrl) {
      logoImage.src = draft.logoDataUrl;
      logoImage.alt = `Logotipo de ${draft.businessName || "tu negocio"}`;
      logoImage.hidden = false;
      logoMark.hidden = true;
      return;
    }

    logoImage.removeAttribute("src");
    logoImage.hidden = true;
    logoMark.hidden = false;
    const businessName = typeof draft.businessName === "string" ? draft.businessName : "";
    logoMark.textContent = businessName.trim().charAt(0).toUpperCase() || "K";
  };

  const applyThemePreview = () => {
    const preview = app.querySelector("[data-theme-preview]");
    const emptyPreview = app.querySelector("[data-theme-empty]");
    const previewOrb = app.querySelector("[data-preview-orb]");
    const previewAccent = app.querySelector("[data-preview-accent]");
    const theme = themes[draft.theme];
    const allAccentClasses = Object.values(accents).flat();

    setPressedChoice(themeButtons, draft.theme, "themeChoice");
    setPressedChoice(accentButtons, draft.accent, "accentChoice");

    if (preview) preview.hidden = !theme;
    if (emptyPreview) emptyPreview.hidden = Boolean(theme);

    if (preview && previewOrb && theme) {
      const allThemeClasses = Object.values(themes).flatMap((value) =>
        Object.values(value).flat(),
      );
      preview.classList.remove(...allThemeClasses);
      preview.classList.add(...theme.surface, ...theme.text);
      previewOrb.classList.remove(...allThemeClasses);
      previewOrb.classList.add(...theme.orb);
    }

    if (previewAccent) {
      previewAccent.classList.remove(...allAccentClasses);
      previewAccent.classList.add(...(accents[draft.accent] ?? []));
    }

    const businessName = app.querySelector("[data-preview-business]");
    const businessCategory = app.querySelector("[data-preview-category]");
    if (businessName) businessName.textContent = draft.businessName || "Tu negocio";
    if (businessCategory) {
      businessCategory.textContent = categoryNames[draft.businessCategory] || "Tu categoría";
    }
    updateLogoPreview();
  };

  const updateDynamicFields = () => {
    loyaltyPanels.forEach((panel) => {
      panel.hidden = panel.dataset.loyaltyFields !== draft.loyaltyType;
    });
    setPressedChoice(loyaltyButtons, draft.loyaltyType, "loyaltyChoice");

    const rewardPointCost = app.querySelector("[data-reward-cost-field]");
    const rewardVisitsNote = app.querySelector("[data-reward-visits-note]");
    if (rewardPointCost) rewardPointCost.hidden = draft.loyaltyType !== "spending";
    if (rewardVisitsNote) rewardVisitsNote.hidden = draft.loyaltyType !== "visits";

    const visitsSummary = app.querySelector("[data-reward-visits-summary]");
    if (visitsSummary) visitsSummary.textContent = draft.visitsGoal || "las visitas que elijas";

    promoButtons.forEach((button) => {
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.promoTemplate === draft.promoTemplate),
      );
    });

    const logoName = app.querySelector("[data-logo-name]");
    if (logoName) logoName.textContent = draft.logoName || "Puedes agregarlo después.";
    updateLogoPreview();
  };

  const updateReview = () => {
    const setText = (selector, value, fallback = "—") => {
      const element = app.querySelector(selector);
      if (element) element.textContent = value || fallback;
    };

    setText("[data-review-business-name]", draft.businessName);
    setText("[data-review-category]", categoryNames[draft.businessCategory], "Tu negocio");
    setText("[data-review-location]", draft.locationName, "Sucursal principal");
    setText("[data-review-theme-chip]", themeNames[draft.theme], "Elige un tema");

    const programSummary = draft.loyaltyType === "visits"
      ? `Visitas · premio después de ${draft.visitsGoal || "—"} visitas`
      : draft.loyaltyType === "spending"
        ? `Gasto · $${draft.spendThreshold || "—"} MXN = ${draft.spendPoints || "—"} puntos`
        : "Elige una mecánica";
    setText("[data-review-program]", programSummary);

    const rewardSummary = draft.loyaltyType === "spending" && draft.rewardPoints
      ? `${draft.rewardName || "—"} · ${draft.rewardPoints} puntos`
      : draft.rewardName;
    setText("[data-review-reward]", rewardSummary);
    setText("[data-review-promo]", draft.promoTitle);
    setText(
      "[data-review-scanner]",
      draft.staffEmail ? `Tú + ${draft.staffEmail}` : "Tú, como propietario",
    );
    setText("[data-complete-business-name]", draft.businessName, "Tu negocio");
  };

  const renderFollowUps = () => {
    const tasks = Array.from(app.querySelectorAll("[data-follow-up-task]"));
    tasks.forEach((task) => {
      const taskName = task.dataset.followUpTask;
      const completed = Boolean(draft.followUps[taskName]) || (taskName === "logo" && Boolean(draft.logoDataUrl));
      task.hidden = completed;
    });

    const remaining = tasks.filter((task) => !task.hidden).length;
    const remainingLabel = app.querySelector("[data-remaining-tasks]");
    const emptyState = app.querySelector("[data-follow-up-empty]");
    if (remainingLabel) remainingLabel.textContent = remaining === 1 ? "1 pendiente" : `${remaining} pendientes`;
    if (emptyState) emptyState.hidden = remaining > 0;
  };

  const render = () => {
    if (!wizard || !completeView) return;

    wizard.hidden = draft.completed;
    completeView.hidden = !draft.completed;

    const visibleStep = draft.completed ? 7 : draft.currentStep;

    stepIndicators.forEach((indicator) => {
      const step = Number(indicator.dataset.stepNumber);
      const state = step < visibleStep ? "done" : step === visibleStep ? "current" : "upcoming";
      const marker = indicator.querySelector("[data-step-marker]");
      indicator.dataset.state = state;
      indicator.setAttribute("aria-current", state === "current" ? "step" : "false");
      if (marker) {
        marker.dataset.state = state;
        marker.textContent = state === "done" ? "✓" : String(step);
      }
    });

    stepCounts.forEach((element) => {
      element.textContent = `Paso ${visibleStep} de 7`;
    });
    progressPercents.forEach((element) => {
      element.textContent = `${Math.round((visibleStep / 7) * 100)}%`;
    });
    stepProgressBars.forEach((progress) => {
      if (!(progress instanceof HTMLProgressElement)) return;
      progress.max = 7;
      progress.value = visibleStep;
    });

    if (draft.completed) {
      renderFollowUps();
      updateReview();
      return;
    }

    stepPanels.forEach((panel) => {
      panel.hidden = Number(panel.dataset.stepPanel) !== draft.currentStep;
    });

    if (backButton instanceof HTMLButtonElement) backButton.disabled = draft.currentStep === 1;
    if (nextButton instanceof HTMLButtonElement) nextButton.hidden = draft.currentStep === 7;
    if (finishButton instanceof HTMLButtonElement) finishButton.hidden = draft.currentStep !== 7;

    updateDynamicFields();
    updateReview();
  };

  const showError = (message, selector) => {
    if (!stepError) return;
    stepError.textContent = message;
    stepError.hidden = false;
    const invalidField = selector ? app.querySelector(selector) : null;
    invalidField?.setAttribute("aria-invalid", "true");
    invalidField?.focus();
  };

  const clearError = () => {
    if (stepError) {
      stepError.textContent = "";
      stepError.hidden = true;
    }
    app.querySelectorAll('[aria-invalid="true"]').forEach((field) => {
      field.removeAttribute("aria-invalid");
    });
  };

  const validateStep = () => {
    clearError();

    if (draft.currentStep === 1) {
      if (!draft.businessName.trim()) return showError("Escribe el nombre de tu negocio.", "#business-name"), false;
      if (!draft.businessCategory) return showError("Selecciona el tipo de negocio.", "#business-category"), false;
    }

    if (draft.currentStep === 2) {
      if (!draft.theme) return showError("Elige un tema para tu tarjeta.", "[data-theme-choice]"), false;
      if (!draft.accent) return showError("Elige un color de acento.", "[data-accent-choice]"), false;
    }

    if (draft.currentStep === 3) {
      if (!draft.loyaltyType) return showError("Elige cómo tus clientes ganarán puntos.", "[data-loyalty-choice]"), false;
      if (draft.loyaltyType === "visits" && Number(draft.visitsGoal) < 2) {
        return showError("Define al menos 2 visitas para la recompensa.", "#visits-goal"), false;
      }
      if (draft.loyaltyType === "spending" && (Number(draft.spendThreshold) <= 0 || Number(draft.spendPoints) <= 0)) {
        return showError("Indica un monto y una cantidad de puntos mayores que cero.", "#spend-threshold"), false;
      }
    }

    if (draft.currentStep === 4) {
      if (!draft.rewardName.trim()) return showError("Escribe el nombre de la primera recompensa.", "#reward-name"), false;
      if (draft.loyaltyType === "spending" && Number(draft.rewardPoints) <= 0) {
        return showError("Define cuántos puntos necesita la recompensa.", "#reward-points"), false;
      }
    }

    if (draft.currentStep === 5) {
      if (!draft.promoTitle.trim()) return showError("Ponle un nombre a tu primera promoción.", "#promo-title"), false;
      if (!draft.promoDescription.trim()) return showError("Describe qué recibirá el cliente.", "#promo-description"), false;
    }

    if (draft.currentStep === 6 && draft.staffEmail && !/^\S+@\S+\.\S+$/.test(draft.staffEmail)) {
      return showError("Revisa el correo de invitación o déjalo vacío por ahora.", "#staff-email"), false;
    }

    return true;
  };

  const resetDemo = () => {
    if (!window.confirm("¿Quieres borrar el avance de esta demostración y empezar de nuevo?")) return;
    try {
      window.localStorage.removeItem(storageKey);
    } catch {
      // The form still resets in memory if browser storage is unavailable.
    }
    draft = makeEmptyDraft();
    logoReadSequence += 1;
    formFields.forEach((field) => {
      if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) field.value = "";
      if (field instanceof HTMLSelectElement) field.value = "";
    });
    if (logoInput instanceof HTMLInputElement) logoInput.value = "";
    closeLogoCrop();
    if (logoError) {
      logoError.textContent = "";
      logoError.hidden = true;
    }
    if (logoDropzone) logoDropzone.dataset.dragging = "false";
    clearError();
    applyThemePreview();
    render();
    persistDraft();
  };

  const updateInputs = () => {
    formFields.forEach((field) => {
      const fieldName = field.dataset.field;
      if (fieldName && "value" in field) field.value = draft[fieldName] ?? "";
    });
    applyThemePreview();
    updateDynamicFields();
  };

  formFields.forEach((field) => {
    const eventName = field instanceof HTMLSelectElement ? "change" : "input";
    field.addEventListener(eventName, () => {
      const fieldName = field.dataset.field;
      if (!fieldName) return;
      draft[fieldName] = field.value;
      field.removeAttribute("aria-invalid");
      clearError();
      applyThemePreview();
      updateDynamicFields();
      updateReview();
      persistDraft();
    });
  });

  themeButtons.forEach((button) => {
    button.addEventListener("click", () => {
      draft.theme = button.dataset.themeChoice;
      applyThemePreview();
      persistDraft();
      clearError();
    });
  });

  accentButtons.forEach((button) => {
    button.addEventListener("click", () => {
      draft.accent = button.dataset.accentChoice;
      applyThemePreview();
      persistDraft();
      clearError();
    });
  });

  loyaltyButtons.forEach((button) => {
    button.addEventListener("click", () => {
      draft.loyaltyType = button.dataset.loyaltyChoice;
      updateDynamicFields();
      updateReview();
      persistDraft();
      clearError();
    });
  });

  promoButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const template = promoTemplates[button.dataset.promoTemplate];
      if (!template) return;
      draft.promoTemplate = button.dataset.promoTemplate;
      draft.promoTitle = template.title;
      draft.promoDescription = template.description;
      app.querySelector('[data-field="promoTitle"]').value = draft.promoTitle;
      app.querySelector('[data-field="promoDescription"]').value = draft.promoDescription;
      updateDynamicFields();
      updateReview();
      persistDraft();
      clearError();
    });
  });

  if (logoInput instanceof HTMLInputElement) {
    logoInput.addEventListener("change", () => {
      loadLogoForCrop(logoInput.files?.[0]);
    });
  }

  if (logoDropzone && logoInput instanceof HTMLInputElement) {
    ["dragenter", "dragover"].forEach((eventName) => {
      logoDropzone.addEventListener(eventName, (event) => {
        event.preventDefault();
        logoDropzone.dataset.dragging = "true";
      });
    });

    logoDropzone.addEventListener("dragleave", (event) => {
      if (event.relatedTarget instanceof Node && logoDropzone.contains(event.relatedTarget)) return;
      logoDropzone.dataset.dragging = "false";
    });

    logoDropzone.addEventListener("drop", (event) => {
      event.preventDefault();
      logoDropzone.dataset.dragging = "false";
      loadLogoForCrop(event.dataTransfer?.files?.[0]);
    });
  }

  if (cropCanvas instanceof HTMLCanvasElement) {
    cropCanvas.addEventListener("pointerdown", (event) => {
      if (!cropImage) return;
      event.preventDefault();
      dragPointerId = event.pointerId;
      lastPointerX = event.clientX;
      lastPointerY = event.clientY;
      cropCanvas.setPointerCapture(event.pointerId);
    });

    cropCanvas.addEventListener("pointermove", (event) => {
      if (!cropImage || dragPointerId !== event.pointerId) return;
      const bounds = cropCanvas.getBoundingClientRect();
      const scaleX = cropCanvas.width / bounds.width;
      const scaleY = cropCanvas.height / bounds.height;
      cropOffsetX += (event.clientX - lastPointerX) * scaleX;
      cropOffsetY += (event.clientY - lastPointerY) * scaleY;
      lastPointerX = event.clientX;
      lastPointerY = event.clientY;
      drawLogoCrop();
    });

    const finishCropDrag = (event) => {
      if (dragPointerId !== event.pointerId) return;
      dragPointerId = undefined;
      if (cropCanvas.hasPointerCapture(event.pointerId)) {
        cropCanvas.releasePointerCapture(event.pointerId);
      }
    };

    cropCanvas.addEventListener("pointerup", finishCropDrag);
    cropCanvas.addEventListener("pointercancel", finishCropDrag);
    cropCanvas.addEventListener("lostpointercapture", () => {
      dragPointerId = undefined;
    });
  }

  cropZoom?.addEventListener("input", drawLogoCrop);

  const closeLogoCrop = () => {
    if (cropDialog instanceof HTMLDialogElement && cropDialog.open) cropDialog.close();
    cropImage = undefined;
    pendingLogoName = "";
    dragPointerId = undefined;
    if (cropCanvas instanceof HTMLCanvasElement) {
      cropCanvas.getContext("2d")?.clearRect(0, 0, cropCanvas.width, cropCanvas.height);
    }
  };

  cropCancelButtons.forEach((button) => {
    button.addEventListener("click", closeLogoCrop);
  });

  cropDialog?.addEventListener("cancel", (event) => {
    event.preventDefault();
    closeLogoCrop();
  });

  cropApplyButton?.addEventListener("click", () => {
    if (!(cropCanvas instanceof HTMLCanvasElement) || !cropImage) return;
    let circularLogo;
    try {
      circularLogo = cropCanvas.toDataURL("image/png");
    } catch {
      if (cropError) {
        cropError.textContent = "No pudimos guardar el recorte. Intenta de nuevo.";
        cropError.hidden = false;
      }
      return;
    }
    if (!circularLogo.startsWith("data:image/png;base64,")) {
      if (cropError) {
        cropError.textContent = "No pudimos guardar el recorte. Intenta de nuevo.";
        cropError.hidden = false;
      }
      return;
    }

    draft.logoName = pendingLogoName;
    draft.logoDataUrl = circularLogo;
    if (logoError) {
      logoError.textContent = "";
      logoError.hidden = true;
    }
    updateDynamicFields();
    persistDraft();
    closeLogoCrop();
  });

  backButton?.addEventListener("click", () => {
    if (draft.currentStep <= 1) return;
    draft.currentStep -= 1;
    persistDraft();
    render();
    clearError();
  });

  reviewBackButton?.addEventListener("click", () => {
    draft.currentStep = 6;
    persistDraft();
    render();
    clearError();
    app.querySelector("[data-step-panel='6'] h2")?.focus?.({ preventScroll: true });
  });

  nextButton?.addEventListener("click", () => {
    if (!validateStep()) return;
    draft.currentStep = Math.min(7, draft.currentStep + 1);
    persistDraft();
    render();
    clearError();
    app.querySelector("[data-step-panel]:not([hidden]) h2")?.focus?.({ preventScroll: true });
  });

  finishButton?.addEventListener("click", () => {
    if (!validateStep()) return;
    draft.completed = true;
    draft.currentStep = 7;
    draft.followUps.logo = Boolean(draft.logoDataUrl);
    persistDraft();
    render();
    completeView?.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" });
  });

  app.querySelectorAll("[data-complete-task]").forEach((button) => {
    button.addEventListener("click", () => {
      const task = button.dataset.completeTask;
      if (!task) return;
      draft.followUps[task] = true;
      persistDraft();
      renderFollowUps();
    });
  });

  resetButtons.forEach((button) => button.addEventListener("click", resetDemo));
  wizard?.addEventListener("submit", (event) => event.preventDefault());

  updateInputs();
  render();
}
