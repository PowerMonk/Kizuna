const triggers = Array.from(
  document.querySelectorAll("[data-membership-trigger]"),
);
const dialog = document.querySelector("[data-membership-dialog]");

if (triggers.length > 0 && dialog instanceof HTMLDialogElement) {
  const dialogCard = dialog.querySelector("[data-dialog-card]");
  const dialogOrb = dialog.querySelector("[data-dialog-orb]");
  const dialogMark = dialog.querySelector("[data-dialog-mark]");
  const category = dialog.querySelector("[data-dialog-category]");
  const cardCategory = dialog.querySelector("[data-dialog-card-category]");
  const name = dialog.querySelector("[data-dialog-name]");
  const memberSince = dialog.querySelector("[data-dialog-member-since]");
  const reward = dialog.querySelector("[data-dialog-reward]");
  const pointsLabel = dialog.querySelector("[data-dialog-points]");
  const progress = dialog.querySelector("[data-dialog-progress]");
  const remainingLabel = dialog.querySelector("[data-dialog-remaining]");

  const themes = {
    coffee: {
      surface: ["from-[#80583c]", "via-[#65442c]", "to-[#372317]"],
      text: ["text-[#fff4e8]"],
      muted: ["text-[#f0cba9]"],
      orb: ["bg-[#f3c58f]/20"],
      mark: ["bg-[#efbb83]", "text-[#51321e]"],
    },
    fire: {
      surface: ["from-[#b82f26]", "via-[#d94228]", "to-[#ef602e]"],
      text: ["text-white"],
      muted: ["text-[#ffe1cb]"],
      orb: ["bg-[#ff9a45]/25"],
      mark: ["bg-[#ffd348]", "text-[#722411]"],
    },
    barber: {
      surface: ["from-[#253a66]", "via-[#1a2c50]", "to-[#101b34]"],
      text: ["text-white"],
      muted: ["text-[#c6d0e7]"],
      orb: ["bg-[#ffffff]/10"],
      mark: ["bg-[#e2b627]", "text-[#1a1b22]"],
    },
    nails: {
      surface: ["from-[#e887a6]", "via-[#efa3bb]", "to-[#f4bfd0]"],
      text: ["text-[#42182d]"],
      muted: ["text-[#713c53]"],
      orb: ["bg-white/25"],
      mark: ["bg-white", "text-[#642c47]"],
    },
    fitness: {
      surface: ["from-[#12513d]", "via-[#176448]", "to-[#0d422f]"],
      text: ["text-white"],
      muted: ["text-[#c1e0d1]"],
      orb: ["bg-[#85ff45]/15"],
      mark: ["bg-[#85ff45]", "text-[#143b2c]"],
    },
  };

  const allThemeClasses = Object.values(themes).flatMap((theme) =>
    Object.values(theme).flat(),
  );
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  let activeTrigger;
  let openTimer;

  const applyTheme = (themeName) => {
    const theme = themes[themeName] ?? themes.coffee;
    const themedElements = [
      { element: dialogCard, classes: [...theme.surface, ...theme.text] },
      { element: category, classes: theme.muted },
      { element: cardCategory, classes: theme.muted },
      { element: memberSince, classes: theme.muted },
      { element: dialogOrb, classes: theme.orb },
      { element: dialogMark, classes: theme.mark },
    ];

    themedElements.forEach(({ element, classes }) => {
      if (!element) return;
      element.classList.remove(...allThemeClasses);
      element.classList.add(...classes);
    });
  };

  const showMembership = (trigger) => {
    const data = trigger.dataset;
    const points = Number(data.membershipPoints ?? 0);
    const goal = Number(data.membershipGoal ?? 1);
    const remaining = Math.max(0, goal - points);

    if (
      !dialogCard ||
      !dialogOrb ||
      !dialogMark ||
      !category ||
      !cardCategory ||
      !name ||
      !memberSince ||
      !reward ||
      !pointsLabel ||
      !(progress instanceof HTMLProgressElement) ||
      !remainingLabel
    ) {
      return;
    }

    applyTheme(data.membershipTheme ?? "coffee");
    category.textContent = data.membershipCategory ?? "Membresía";
    cardCategory.textContent = data.membershipCategory ?? "Membresía";
    name.textContent = data.membershipName ?? "Tu membresía";
    memberSince.textContent = `Desde ${data.membershipMemberSince ?? "hoy"}`;
    reward.textContent = data.membershipReward ?? "Tu próxima recompensa";
    pointsLabel.textContent = `${points} / ${goal} visitas`;
    progress.max = goal;
    progress.value = points;
    remainingLabel.textContent = remaining === 0
      ? "¡Ya puedes disfrutar esta recompensa!"
      : `Te ${remaining === 1 ? "falta 1 visita" : `faltan ${remaining} visitas`} para desbloquear ${data.membershipReward ?? "tu recompensa"}.`;
    dialogMark.textContent = data.membershipMark ?? "✦";
  };

  const restoreActiveCard = () => {
    if (openTimer) {
      window.clearTimeout(openTimer);
      openTimer = undefined;
    }

    activeTrigger?.classList.remove("-translate-y-5", "z-30");
    activeTrigger?.focus({ preventScroll: true });
    activeTrigger = undefined;
  };

  triggers.forEach((trigger) => {
    trigger.addEventListener("click", () => {
      if (activeTrigger && activeTrigger !== trigger) {
        activeTrigger.classList.remove("-translate-y-5", "z-30");
      }

      if (openTimer) window.clearTimeout(openTimer);
      activeTrigger = trigger;
      showMembership(trigger);

      if (prefersReducedMotion) {
        dialog.showModal();
        return;
      }

      trigger.classList.add("-translate-y-5", "z-30");
      openTimer = window.setTimeout(() => {
        dialog.showModal();
        openTimer = undefined;
      }, 160);
    });
  });

  dialog.querySelectorAll("[data-dialog-close]").forEach((button) => {
    button.addEventListener("click", () => dialog.close());
  });

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });

  dialog.addEventListener("close", restoreActiveCard);
}
