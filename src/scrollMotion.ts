export function setupScrollReveals(page: ParentNode) {
  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const targets = page.querySelectorAll('.section-heading, .faq-list > details');
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-scroll-entering');
      observer.unobserve(entry.target);
    }
  });
  targets.forEach(target => observer.observe(target));
  return () => {
    observer.disconnect();
    targets.forEach(target => target.classList.remove('is-scroll-entering'));
  };
}
