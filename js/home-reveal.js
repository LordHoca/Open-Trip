(() => {
  if (!window.IntersectionObserver || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const content = document.querySelectorAll([
    ".hero__content > *", ".hero__dots",
    ".mission__collage", ".mission__text > :not(.feature-grid)", ".feature-grid > li",
    ".destination .container > :not(.dest-grid)", ".dest-card",
    ".gallery__head > *", ".gallery-row",
    ".private-trip__inner > :not(.faq-list, .contact-row)", ".faq-item", ".contact-card",
    ".cta-banner", ".footer__grid > *", ".footer__bottom"
  ].join(", "));

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      if (!entry.target.matches(":focus-within")) entry.target.classList.add("home-revealed");
    }
  });

  // Keep the initial viewport in place, including visits from a section link.
  for (const element of content) {
    if (element.getBoundingClientRect().top >= window.innerHeight) observer.observe(element);
  }
})();
