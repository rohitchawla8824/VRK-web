import { useLayoutEffect, useEffect, useRef } from 'react';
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
import '../process-steps.css?import';
import '../scroll-motion.css?import';
import '../faq-motion.css?import';

export default function App() {
  const page = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    applyLanguage(page.current, getLanguage());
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

  return <div ref={page} dangerouslySetInnerHTML={{ __html: siteMarkup }} />;
}
