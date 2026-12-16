export function setupScrollReveals(page: ParentNode) {
  if (!('IntersectionObserver' in window)) return;

  const targets = page.querySelectorAll<HTMLElement>([
    '.reveal:not(.hero-copy)',
    '.artwork-copy',
    'main .section-heading',
    '.core-solutions h2',
    '.core-solutions-controls',
    '.industry-grid > div',
    '.benefit-list > article',
    '.plan-grid > article',
    '.faq-list > details',
    '.footer-grid > div',
  ].join(', '));

  const visible = new WeakSet<Element>();
  const artworkImages = new Map<HTMLElement, HTMLImageElement>();
  const imageEvents = new AbortController();
  const startReveal = (target: HTMLElement) => {
    const image = artworkImages.get(target);
    if (!image || (image.complete && image.naturalWidth > 0)) {
      target.classList.add('is-scroll-entering');
    }
  };

  const enter = new IntersectionObserver(entries => {
    entries.forEach(({ target, isIntersecting }) => {
      if (!(target instanceof HTMLElement)) return;
      if (isIntersecting) {
        visible.add(target);
        startReveal(target);
      } else {
        visible.delete(target);
      }
    });
  }, { rootMargin: '-40px 0px -12px' });

  // Keep the current reveal armed until the element has materially left the viewport.
  const exit = new IntersectionObserver(entries => {
    entries.forEach(({ target, isIntersecting }) => {
      if (isIntersecting) return;
      if (target.matches('.faq')) {
        target.querySelectorAll('.faq-list > details').forEach(row => row.classList.remove('is-scroll-entering'));
      } else {
        target.classList.remove('is-scroll-entering');
      }
    });
  }, { rootMargin: '28px 0px' });

  targets.forEach(target => {
    if (target.matches('.brand-artwork')) {
      const image = target.querySelector('img');
      if (image) {
        artworkImages.set(target, image);
        image.addEventListener('load', () => {
          if (visible.has(target)) startReveal(target);
        }, { signal: imageEvents.signal });
      }
    }
    enter.observe(target);
    if (!target.matches('.faq-list > details')) exit.observe(target);
  });
  const faq = page.querySelector('.faq');
  if (faq) exit.observe(faq);

  return () => {
    imageEvents.abort();
    enter.disconnect();
    exit.disconnect();
    targets.forEach(target => target.classList.remove('is-scroll-entering'));
  };
}
