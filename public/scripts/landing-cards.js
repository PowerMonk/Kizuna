const cards = Array.from(document.querySelectorAll("[data-landing-card]"));

const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;
const isMobileViewport = window.matchMedia("(max-width: 767px)").matches;

if (
  cards.length > 0 &&
  isMobileViewport &&
  !prefersReducedMotion &&
  "IntersectionObserver" in window
) {
  const staggerDelays = ["delay-0", "delay-150", "delay-300"];

  cards.forEach((card, index) => {
    card.classList.add(
      "-translate-y-5",
      "opacity-0",
      "transition-all",
      "duration-700",
      "ease-out",
      staggerDelays[index] ?? "delay-0",
    );
  });

  const observer = new IntersectionObserver(
    (entries, currentObserver) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        entry.target.classList.remove("-translate-y-5", "opacity-0");
        entry.target.classList.add("translate-y-0", "opacity-100");
        currentObserver.unobserve(entry.target);
      });
    },
    {
      root: null,
      rootMargin: "0px 0px -8% 0px",
      threshold: 0.15,
    },
  );

  cards.forEach((card) => observer.observe(card));
}
