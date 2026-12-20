import { useLayoutEffect, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { HeroCinema } from './HeroCinema';
import { CameraPreview } from './CameraPreview';
import { siteMarkup } from './siteMarkup';
import { startBrandIntro } from './BrandIntro';
import { setupPublicWebsite } from './publicWebsite';
import { applyLanguage, getLanguage } from './i18n';
import '../styles.css?import';
import '../site-extra.css?import';
import '../theme.css?import';
import '../brand-intro.css?import';
import '../typography.css?import';
import '../core-solutions.css?import';
import '../hero-radar.css?import';
import '../cctv-demo.css?import';
import '../brand-artwork.css?import';
import '../process-steps.css?import';import '../scroll-motion.css?import';
import '../faq-motion.css?import';
import '../cinema.css?import';

export default function App() {
  const page = useRef<HTMLDivElement>(null);
  const [slots, setSlots] = useState<{ hero: HTMLElement | null; camera: HTMLElement | null }>();

  useLayoutEffect(() => {
    applyLanguage(page.current, getLanguage());
    setSlots({
      hero: page.current?.querySelector<HTMLElement>('[data-cinema-hero]') ?? null,
      camera: page.current?.querySelector<HTMLElement>('[data-cinema-camera]') ?? null,
    });
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let hasSeenIntro = false;
    try {
      hasSeenIntro = sessionStorage.getItem('vrk-brand-intro-seen') === '1';
    } catch {
      // Storage can be unavailable in private browsing; the intro still fails open.
    }
    document.documentElement.classList.add(hasSeenIntro || reducedMotion ? 'vrk-intro-skipped' : 'vrk-intro-pending');
    return startBrandIntro();
  }, []);

  useEffect(() => setupPublicWebsite(page.current), []);
  useEffect(() => {
    let disposed = false;
    let stop: (() => void) | undefined;
    const root = page.current;
    if (root) void import('./cinemaMotion').then(({ setupCinemaMotion }) => {
      if (!disposed) stop = setupCinemaMotion(root);
    }).catch(() => { /* Existing scroll effects remain available. */ });
    return () => { disposed = true; stop?.(); };
  }, []);

  return <>
    <div ref={page} dangerouslySetInnerHTML={{ __html: siteMarkup }} />
    {slots?.hero && createPortal(<HeroCinema />, slots.hero)}
    {slots?.camera && createPortal(<CameraPreview />, slots.camera)}
  </>;
}
