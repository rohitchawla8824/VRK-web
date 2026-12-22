import { useLayoutEffect, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CameraPreview } from './CameraPreview';
import '../cinema-camera.css';
import { siteMarkup } from './siteMarkup';
import { startBrandIntro } from './BrandIntro';
import { setupPublicWebsite } from './publicWebsite';
import { applyLanguage, getLanguage } from './i18n';
import '../cinema.css';
import '../brand-intro.css';
import '../cctv-demo.css';
import '../faq-motion.css';
import '../process-steps.css';
import './EnquirySection.css';
import { EnquirySection } from './EnquirySection';

export default function App() {
  const page = useRef<HTMLDivElement>(null);
  const [cameraSlot, setCameraSlot] = useState<HTMLElement | null>(null);
  const [enquirySlot, setEnquirySlot] = useState<HTMLElement | null>(null);

  useLayoutEffect(() => {
    applyLanguage(page.current, getLanguage());
    setCameraSlot(page.current?.querySelector<HTMLElement>('[data-cinema-camera]') ?? null);
    setEnquirySlot(page.current?.querySelector<HTMLElement>('[data-enquiry-slot]') ?? null);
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
    <div className="vrk-site" ref={page} dangerouslySetInnerHTML={{ __html: siteMarkup }} />
    {cameraSlot && createPortal(<CameraPreview />, cameraSlot)}
    {enquirySlot && createPortal(<EnquirySection />, enquirySlot)}
  </>;
}
