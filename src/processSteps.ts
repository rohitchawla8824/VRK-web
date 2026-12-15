const svgNamespace = 'http://www.w3.org/2000/svg';
const segmentDuration = 600;

export function setupProcessSteps(page: ParentNode) {
  const section = page.querySelector<HTMLElement>('#process');
  const grid = section?.querySelector<HTMLElement>('.process-grid');
  if (!section || !grid) return;

  const steps = Array.from(grid.querySelectorAll('article'));
  const markers = steps.map(step => step.querySelector('i'));
  const numbers = steps.map(step => step.querySelector('b'));
  const headings = steps.map(step => step.querySelector('h3'));
  const overlay = document.createElementNS(svgNamespace, 'svg');
  overlay.classList.add('process-connectors');
  overlay.setAttribute('aria-hidden', 'true');

  const segments = steps.slice(1).map((_, index) => {
    const line = document.createElementNS(svgNamespace, 'path');
    const glow = document.createElementNS(svgNamespace, 'path');
    line.classList.add('process-connector-line');
    glow.classList.add('process-connector-glow');
    for (const path of [line, glow]) {
      path.setAttribute('pathLength', '1');
      path.style.setProperty('--process-delay', `${index * segmentDuration}ms`);
      overlay.append(path);
    }
    return { line, glow };
  });

  const dots = steps.map((step, index) => {
    const delay = `${index * segmentDuration}ms`;
    step.style.setProperty('--process-delay', delay);
    const dot = document.createElementNS(svgNamespace, 'circle');
    const pulse = document.createElementNS(svgNamespace, 'circle');
    dot.classList.add('process-connector-dot');
    pulse.classList.add('process-connector-pulse');
    dot.setAttribute('r', '2.5');
    pulse.style.setProperty('--process-delay', delay);
    overlay.append(pulse, dot);
    return { dot, pulse };
  });
  grid.prepend(overlay);

  const measure = () => {
    const bounds = grid.getBoundingClientRect();
    const points = steps.map((step, index) => {
      const marker = markers[index]?.getBoundingClientRect();
      if (marker?.width) {
        return { x: marker.left - bounds.left + 2.5, y: marker.top - bounds.top + .5, pulseRadius: 4 };
      }

      const number = numbers[index]?.getBoundingClientRect();
      const heading = headings[index];
      const stepBounds = step.getBoundingClientRect();
      const headingBounds = heading?.getBoundingClientRect();
      const lineHeight = heading ? parseFloat(getComputedStyle(heading).lineHeight) : 0;
      return {
        x: ((number?.right ?? stepBounds.left) + (headingBounds?.left ?? stepBounds.left)) / 2 - bounds.left,
        y: (headingBounds?.top ?? stepBounds.top) - bounds.top + (lineHeight || 16) / 2,
        pulseRadius: 2,
      };
    });
    overlay.setAttribute('viewBox', `0 0 ${bounds.width} ${bounds.height}`);
    points.forEach(({ x, y, pulseRadius }, index) => {
      dots[index].pulse.setAttribute('r', String(pulseRadius));
      for (const dot of [dots[index].dot, dots[index].pulse]) {
        dot.setAttribute('cx', String(x));
        dot.setAttribute('cy', String(y));
      }
      const segment = segments[index];
      if (segment) {
        const next = points[index + 1];
        const path = `M ${x} ${y} L ${next.x} ${next.y}`;
        segment.line.setAttribute('d', path);
        segment.glow.setAttribute('d', path);
      }
    });
  };
  measure();
  const resize = new ResizeObserver(measure);
  resize.observe(grid);
  steps.forEach(step => resize.observe(step));

  let gridVisible = false;
  let sectionVisible = false;
  const intersection = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.target === grid) gridVisible = entry.isIntersecting;
      if (entry.target === section) sectionVisible = entry.isIntersecting;
    }
    if (!sectionVisible) grid.classList.remove('is-process-animated');
    else if (gridVisible) grid.classList.add('is-process-animated');
  });
  intersection.observe(grid);
  intersection.observe(section);

  return () => {
    resize.disconnect();
    intersection.disconnect();
    grid.classList.remove('is-process-animated');
    steps.forEach(step => step.style.removeProperty('--process-delay'));
    overlay.remove();
  };
}
