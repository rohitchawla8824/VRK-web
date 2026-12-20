import { useEffect, useState } from 'react';
import { getLanguage, type Language } from './i18n';

export function useReducedMotion() {
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return reduced;
}

export function useWebsiteLanguage() {
  const [language, setLanguage] = useState<Language>(getLanguage);
  useEffect(() => {
    const sync = () => setLanguage(document.documentElement.lang === 'hi' ? 'hi' : 'en');
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    sync();
    return () => observer.disconnect();
  }, []);
  return language;
}
