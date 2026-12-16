const timing = { duration: 380, easing: 'cubic-bezier(.22, 1, .36, 1)', fill: 'both' } as const;

export function setupFaq(page: ParentNode) {
  const list = page.querySelector('.faq-list');
  if (!list) return;

  const rows = Array.from(list.querySelectorAll<HTMLDetailsElement>(':scope > details'));
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const running = new Map<HTMLDetailsElement, Animation>();
  const events = new AbortController();
  let active = rows.find(row => row.open);

  const settle = (row: HTMLDetailsElement, open: boolean) => {
    row.open = open;
    row.classList.remove('is-faq-closing');
    running.get(row)?.cancel();
    running.delete(row);
  };

  const expand = (row: HTMLDetailsElement, open: boolean) => {
    const summary = row.querySelector('summary');
    const answer = row.querySelector<HTMLElement>('.faq-answer');
    summary?.setAttribute('aria-expanded', String(open));
    if (!answer || !answer.animate || reducedMotion.matches) {
      settle(row, open);
      return;
    }

    const startHeight = row.open ? answer.getBoundingClientRect().height : 0;
    const startOpacity = row.open ? getComputedStyle(answer).opacity : '0';
    running.get(row)?.cancel();
    row.open = true;
    row.classList.toggle('is-faq-closing', !open);

    const endHeight = open ? answer.getBoundingClientRect().height : 0;
    const animation = answer.animate(
      [{ height: `${startHeight}px`, opacity: startOpacity }, { height: `${endHeight}px`, opacity: open ? 1 : 0 }],
      timing,
    );
    running.set(row, animation);
    animation.onfinish = () => {
      if (running.get(row) === animation) settle(row, open);
    };
  };

  rows.forEach(row => {
    const summary = row.querySelector('summary');
    summary?.setAttribute('aria-expanded', String(row === active));
    summary?.addEventListener('click', event => {
      event.preventDefault();
      const previous = active;
      active = previous === row ? undefined : row;
      if (previous) expand(previous, false);
      if (active) expand(active, true);
    }, { signal: events.signal });
  });

  const finishReducedMotion = () => {
    if (reducedMotion.matches) running.forEach((_, row) => settle(row, row === active));
  };
  reducedMotion.addEventListener('change', finishReducedMotion);

  return () => {
    events.abort();
    reducedMotion.removeEventListener('change', finishReducedMotion);
    running.forEach((_, row) => settle(row, row === active));
    rows.forEach(row => row.querySelector('summary')?.removeAttribute('aria-expanded'));
  };
}
