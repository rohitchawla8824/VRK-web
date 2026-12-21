import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';


gsap.registerPlugin(ScrollTrigger);

export function setupCinemaMotion(page: HTMLElement) {
  const media = gsap.matchMedia();
  media.add('(prefers-reduced-motion: no-preference)', () => {
    const figures = [...page.querySelectorAll<HTMLElement>('.brand-artwork')];
    const isMobile = () => window.matchMedia('(max-width: 760px)').matches;
    const animations = new Map<HTMLElement, gsap.core.Tween>();
    const imageEvents = new AbortController();
    for (const figure of figures) {
      const image = figure.querySelector('img');
      if (!image) continue;
      figure.dataset.cinemaReveal = '';
      const reveal = () => {
        if (!image.naturalWidth) return;
        const mobile = isMobile();
        const clipPath = mobile ? 'inset(17% 0 0 0)' : figure.dataset.artwork === 'controlRoom'
          ? 'inset(0 17% 0 0)' : 'inset(0 0 0 17%)';
        animations.get(figure)?.kill();
        animations.set(figure, gsap.fromTo(image, { clipPath, scale: mobile ? 1.02 : 1.04 }, {
          clipPath: 'inset(0 0 0 0)', scale: 1, duration: mobile ? .55 : .85,
          ease: 'power4.out', clearProps: 'clipPath,transform', overwrite: 'auto',
        }));
      };
      const entrance = ScrollTrigger.create({
        trigger: figure,
        start: 'top 88%',
        end: 'bottom 12%',
        onEnter: reveal,
        once: true,
      });
      image.addEventListener('load', () => {
        ScrollTrigger.refresh();
        if (entrance.isActive && !animations.has(figure)) reveal();
      }, { signal: imageEvents.signal });
    }

    return () => {
      imageEvents.abort();
      for (const [figure, animation] of animations) {
        animation.kill();
        gsap.set(figure.querySelector('img'), { clearProps: 'clipPath,transform' });
      }
      for (const figure of figures) delete figure.dataset.cinemaReveal;
    };
  });
  return () => media.revert();
}
