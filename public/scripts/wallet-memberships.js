const triggers = Array.from(
  document.querySelectorAll("[data-membership-trigger]"),
);
const dialog = document.querySelector("[data-membership-dialog]");

if (triggers.length > 0 && dialog instanceof HTMLDialogElement) {
  const flipCard = dialog.querySelector("[data-flip-card]");
  const front = dialog.querySelector("[data-flip-front]");
  const back = dialog.querySelector("[data-flip-back]");
  const frontCard = dialog.querySelector("[data-flip-front]");
  const backCard = dialog.querySelector("[data-flip-back]");
  const frontOrb = dialog.querySelector("[data-front-orb]");
  const backOrb = dialog.querySelector("[data-back-orb]");
  const frontCategory = dialog.querySelector("[data-front-category]");
  const frontName = dialog.querySelector("[data-front-name]");
  const frontMark = dialog.querySelector("[data-front-mark]");
  const frontStamps = dialog.querySelector("[data-front-stamps]");
  const frontPoints = dialog.querySelector("[data-front-points]");
  const frontMemberSince = dialog.querySelector("[data-front-member-since]");
  const backName = dialog.querySelector("[data-back-name]");
  const backMark = dialog.querySelector("[data-back-mark]");
  const backOffers = dialog.querySelector("[data-flip-content]");
  const backReward = dialog.querySelector("[data-back-reward]");
  const backProgress = dialog.querySelector("[data-back-progress]");
  const backProgressBar = dialog.querySelector("[data-back-progressbar]");

  const themes = {
    coffee: {
      surface: ["from-[#80583c]", "via-[#65442c]", "to-[#372317]"],
      text: ["text-[#fff4e8]"],
      muted: ["text-[#f0cba9]"],
      orb: ["bg-[#f3c58f]/20"],
      mark: ["bg-[#efbb83]", "text-[#51321e]"],
      stamp: ["border-[#efbb83]", "bg-[#efbb83]"],
      emptyStamp: ["border-[#efbb83]/80"],
    },
    fire: {
      surface: ["from-[#b82f26]", "via-[#d94228]", "to-[#ef602e]"],
      text: ["text-white"],
      muted: ["text-[#ffe1cb]"],
      orb: ["bg-[#ff9a45]/25"],
      mark: ["bg-[#ffd348]", "text-[#722411]"],
      stamp: ["border-[#ffd348]", "bg-[#ffd348]"],
      emptyStamp: ["border-[#ffd348]/85"],
    },
    barber: {
      surface: ["from-[#253a66]", "via-[#1a2c50]", "to-[#101b34]"],
      text: ["text-white"],
      muted: ["text-[#c6d0e7]"],
      orb: ["bg-[#ffffff]/10"],
      mark: ["bg-[#e2b627]", "text-[#1a1b22]"],
      stamp: ["border-[#e2b627]", "bg-[#e2b627]"],
      emptyStamp: ["border-[#e2b627]/80"],
    },
    nails: {
      surface: ["from-[#e887a6]", "via-[#efa3bb]", "to-[#f4bfd0]"],
      text: ["text-[#42182d]"],
      muted: ["text-[#713c53]"],
      orb: ["bg-white/25"],
      mark: ["bg-white", "text-[#642c47]"],
      stamp: ["border-white", "bg-white"],
      emptyStamp: ["border-white/80"],
    },
    fitness: {
      surface: ["from-[#12513d]", "via-[#176448]", "to-[#0d422f]"],
      text: ["text-white"],
      muted: ["text-[#c1e0d1]"],
      orb: ["bg-[#85ff45]/15"],
      mark: ["bg-[#85ff45]", "text-[#143b2c]"],
      stamp: ["border-[#85ff45]", "bg-[#85ff45]"],
      emptyStamp: ["border-[#85ff45]/85"],
    },
  };

  const allThemeClasses = Object.values(themes).flatMap((theme) =>
    Object.values(theme).flat(),
  );
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  let activeTrigger;
  let liftTimer;
  let revealTimer;
  let closeTimer;

  const applyTheme = (themeName) => {
    const theme = themes[themeName] ?? themes.coffee;
    const themedElements = [
      { element: frontCard, classes: [...theme.surface, ...theme.text] },
      { element: backCard, classes: [...theme.surface, ...theme.text] },
      { element: frontCategory, classes: theme.muted },
      { element: frontMemberSince, classes: theme.muted },
      { element: frontOrb, classes: theme.orb },
      { element: backOrb, classes: theme.orb },
      { element: frontMark, classes: theme.mark },
      { element: backMark, classes: theme.mark },
    ];

    themedElements.forEach(({ element, classes }) => {
      if (!element) return;
      element.classList.remove(...allThemeClasses);
      element.classList.add(...classes);
    });

    return theme;
  };

  const fillOffers = (offers) => {
    if (!backOffers) return;
    backOffers.replaceChildren();

    if (offers.length === 0) {
      const emptyState = document.createElement("p");
      emptyState.className = "rounded-xl border border-white/20 bg-black/10 px-3 py-2 text-[10px] leading-relaxed opacity-85";
      emptyState.textContent = "Pronto habrá nuevas promociones para ti.";
      backOffers.append(emptyState);
      return;
    }

    offers.slice(0, 2).forEach((offer) => {
      const item = document.createElement("article");
      item.className = "rounded-xl border border-white/20 bg-black/10 px-2.5 py-1.5";

      const heading = document.createElement("div");
      heading.className = "flex items-center justify-between gap-2";

      const title = document.createElement("p");
      title.className = "truncate text-[10px] font-semibold leading-snug sm:text-xs";
      title.textContent = offer.title;

      const expiry = document.createElement("span");
      expiry.className = "shrink-0 text-[9px] opacity-80";
      expiry.textContent = offer.expires;

      const detail = document.createElement("p");
      detail.className = "mt-0.5 truncate text-[9px] leading-snug opacity-85";
      detail.textContent = offer.detail;

      heading.append(title, expiry);
      item.append(heading, detail);
      backOffers.append(item);
    });
  };

  const showMembership = (trigger) => {
    const data = trigger.dataset;
    const points = Number(data.membershipPoints ?? 0);
    const goal = Number(data.membershipGoal ?? 1);
    const remaining = Math.max(0, goal - points);
    const theme = applyTheme(data.membershipTheme ?? "coffee");
    let offers = [];

    try {
      offers = JSON.parse(data.membershipOffers ?? "[]");
    } catch {
      offers = [];
    }

    if (
      !flipCard ||
      !front ||
      !back ||
      !frontCategory ||
      !frontName ||
      !frontMark ||
      !frontStamps ||
      !frontPoints ||
      !frontMemberSince ||
      !backName ||
      !backMark ||
      !backReward ||
      !backProgress ||
      !(backProgressBar instanceof HTMLProgressElement)
    ) {
      return;
    }

    frontCategory.textContent = data.membershipCategory ?? "Membresía";
    frontName.textContent = data.membershipName ?? "Tu membresía";
    frontMark.textContent = data.membershipMark ?? "✦";
    frontPoints.textContent = `${points} / ${goal} visitas`;
    frontMemberSince.textContent = `Desde ${data.membershipMemberSince ?? "hoy"}`;

    frontStamps.replaceChildren();
    Array.from({ length: Math.min(goal, 20) }, (_, index) => {
      const stamp = document.createElement("span");
      stamp.className = [
        "size-2.5 rounded-full border",
        ...(index < points ? theme.stamp : theme.emptyStamp),
      ].join(" ");
      stamp.setAttribute("aria-hidden", "true");
      frontStamps.append(stamp);
    });

    backName.textContent = data.membershipName ?? "Tu membresía";
    backMark.textContent = data.membershipMark ?? "✦";
    backReward.textContent = data.membershipReward ?? "Tu próxima recompensa";
    backProgress.textContent = `${points}/${goal} · ${remaining === 0 ? "lista para canjear" : `${remaining} ${remaining === 1 ? "visita" : "visitas"} restantes`}`;
    backProgressBar.max = goal;
    backProgressBar.value = points;
    fillOffers(offers);

    flipCard.removeAttribute("data-lifted");
    flipCard.removeAttribute("data-flipped");
    flipCard.removeAttribute("data-closing");
    dialog.dataset.contentVisible = "false";
    front.removeAttribute("aria-hidden");
    back.setAttribute("aria-hidden", "true");
  };

  const clearTimers = () => {
    if (liftTimer) window.clearTimeout(liftTimer);
    if (revealTimer) window.clearTimeout(revealTimer);
    if (closeTimer) window.clearTimeout(closeTimer);
    liftTimer = undefined;
    revealTimer = undefined;
    closeTimer = undefined;
  };

  const restoreCard = () => {
    clearTimers();
    flipCard?.removeAttribute("data-lifted");
    flipCard?.removeAttribute("data-flipped");
    flipCard?.removeAttribute("data-closing");
    front?.removeAttribute("aria-hidden");
    back?.setAttribute("aria-hidden", "true");
    dialog.removeAttribute("data-content-visible");
    dialog.removeAttribute("data-closing");
    activeTrigger?.focus({ preventScroll: true });
    activeTrigger = undefined;
  };

  const closeDialog = () => {
    if (!dialog.open || dialog.dataset.closing === "true") return;

    clearTimers();
    dialog.dataset.contentVisible = "false";
    dialog.dataset.closing = "true";
    flipCard?.setAttribute("data-closing", "true");
    flipCard?.removeAttribute("data-flipped");
    flipCard?.removeAttribute("data-lifted");
    front?.removeAttribute("aria-hidden");
    back?.setAttribute("aria-hidden", "true");

    closeTimer = window.setTimeout(() => {
      dialog.close();
      restoreCard();
    }, prefersReducedMotion ? 0 : 300);
  };

  triggers.forEach((trigger) => {
    trigger.addEventListener("click", () => {
      clearTimers();
      activeTrigger = trigger;
      showMembership(trigger);
      dialog.showModal();

      if (prefersReducedMotion || !flipCard) {
        flipCard?.setAttribute("data-lifted", "true");
        flipCard?.setAttribute("data-flipped", "true");
        dialog.dataset.contentVisible = "true";
        front?.setAttribute("aria-hidden", "true");
        back?.removeAttribute("aria-hidden");
        return;
      }

      requestAnimationFrame(() => {
        flipCard.setAttribute("data-lifted", "true");
        liftTimer = window.setTimeout(() => {
          flipCard.setAttribute("data-flipped", "true");
          front?.setAttribute("aria-hidden", "true");
          back?.removeAttribute("aria-hidden");
          revealTimer = window.setTimeout(() => {
            dialog.dataset.contentVisible = "true";
        }, 740);
      }, 300);
      });
    });
  });

  dialog.querySelectorAll("[data-dialog-close]").forEach((button) => {
    button.addEventListener("click", closeDialog);
  });

  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    closeDialog();
  });

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) closeDialog();
  });

  dialog.addEventListener("close", restoreCard);
}

const qrDialog = document.querySelector("[data-qr-dialog]");
const qrTrigger = document.querySelector("[data-open-qr-dialog]");

if (qrDialog instanceof HTMLDialogElement && qrTrigger instanceof HTMLButtonElement) {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let qrCloseTimer;

  const closeQrDialog = () => {
    if (!qrDialog.open || qrDialog.dataset.closing === "true") return;

    if (reducedMotion) {
      qrDialog.close();
      return;
    }

    qrDialog.dataset.closing = "true";
    qrCloseTimer = window.setTimeout(() => {
      qrDialog.close();
      qrDialog.removeAttribute("data-closing");
      qrCloseTimer = undefined;
    }, 300);
  };

  qrTrigger.addEventListener("click", () => {
    if (qrCloseTimer) window.clearTimeout(qrCloseTimer);
    qrDialog.removeAttribute("data-closing");
    qrDialog.showModal();
  });

  qrDialog.querySelectorAll("[data-close-qr-dialog]").forEach((button) => {
    button.addEventListener("click", closeQrDialog);
  });

  qrDialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    closeQrDialog();
  });

  qrDialog.addEventListener("click", (event) => {
    if (event.target === qrDialog) closeQrDialog();
  });

  qrDialog.addEventListener("close", () => {
    if (qrCloseTimer) window.clearTimeout(qrCloseTimer);
    qrCloseTimer = undefined;
    qrDialog.removeAttribute("data-closing");
    qrTrigger.focus({ preventScroll: true });
  });
}
