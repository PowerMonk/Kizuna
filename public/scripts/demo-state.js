const storageKey = "kizuna:demo:data-state:v1";
const states = new Set(["ready", "loading", "empty", "error"]);
const controls = Array.from(document.querySelectorAll("[data-demo-state-control]"));

const getStoredState = () => {
  try {
    const stored = window.localStorage.getItem(storageKey);
    return states.has(stored) ? stored : "ready";
  } catch {
    return "ready";
  }
};

const renderGroupState = (group, state) => {
  const groupState = group.dataset.demoStateOverride ?? state;
  group.querySelectorAll("[data-state-view]").forEach((view) => {
    view.hidden = view.dataset.stateView !== groupState;
  });
};

const applyState = (requestedState, persist = true) => {
  const state = states.has(requestedState) ? requestedState : "ready";
  document.documentElement.dataset.demoState = state;

  if (persist) {
    try {
      window.localStorage.setItem(storageKey, state);
    } catch {
      // The preview switcher remains usable for the current page without storage.
    }
  }

  document.querySelectorAll("[data-demo-state-group]").forEach((group) => {
    delete group.dataset.demoStateOverride;
    renderGroupState(group, state);
  });

  const labels = {
    ready: "Con datos",
    loading: "Cargando",
    empty: "Sin datos",
    error: "Error",
  };

  controls.forEach((control) => {
    const label = control.querySelector("[data-demo-state-label]");
    if (label) label.textContent = labels[state];

    control.querySelectorAll("[data-demo-state-choice]").forEach((button) => {
      const active = button.dataset.demoStateChoice === state;
      button.setAttribute("aria-pressed", String(active));
      button.querySelectorAll("[data-state-check]").forEach((check) => {
        check.classList.toggle("hidden", !active || check.dataset.stateCheck !== state);
      });
    });
  });
};

controls.forEach((control) => {
  control.querySelectorAll("[data-demo-state-choice]").forEach((button) => {
    button.addEventListener("click", () => {
      applyState(button.dataset.demoStateChoice);
      control.open = false;
    });
  });
});

document.querySelectorAll("[data-demo-retry]").forEach((button) => {
  button.addEventListener("click", () => {
    const group = button.closest("[data-demo-state-group]");
    if (!group) return applyState("ready");
    group.dataset.demoStateOverride = "ready";
    renderGroupState(group, document.documentElement.dataset.demoState ?? "ready");
  });
});

applyState(getStoredState(), false);
