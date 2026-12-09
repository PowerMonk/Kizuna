const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;
const isMobileViewport = window.matchMedia("(max-width: 767px)").matches;
const supportsIntersectionObserver = "IntersectionObserver" in window;

const revealOnce = (elements, movementFor) => {
  if (elements.length === 0 || prefersReducedMotion || !supportsIntersectionObserver) return;

  const staggerDelays = ["delay-0", "delay-100", "delay-200", "delay-300"];
  const observer = new IntersectionObserver(
    (entries, activeObserver) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        const element = entry.target;
        const movement = element.dataset.revealMovement?.split(" ") ?? [];
        element.classList.remove(...movement, "opacity-0");
        element.classList.add("translate-x-0", "translate-y-0", "opacity-100");
        activeObserver.unobserve(element);
      });
    },
    {
      root: null,
      rootMargin: "0px 0px -8% 0px",
      threshold: 0.15,
    },
  );

  elements.forEach((element, index) => {
    const movement = movementFor(element);
    element.dataset.revealMovement = movement.join(" ");
    element.classList.add(
      ...movement,
      "opacity-0",
      "transition-all",
      "duration-700",
      "ease-out",
      staggerDelays[index] ?? "delay-300",
    );
    observer.observe(element);
  });
};

const heroCards = Array.from(document.querySelectorAll("[data-landing-card]"));
const bentoCards = Array.from(document.querySelectorAll("[data-bento-reveal]"));

if (isMobileViewport) {
  revealOnce(heroCards, () => ["-translate-y-5"]);
}

revealOnce(bentoCards, (card) => {
  const direction = isMobileViewport
    ? card.dataset.revealMobile
    : card.dataset.revealDesktop;

  switch (direction) {
    case "left":
      return ["-translate-x-8"];
    case "right":
      return ["translate-x-8"];
    case "bottom-right":
      return ["translate-x-8", "translate-y-8"];
    default:
      return ["translate-y-8"];
  }
});
