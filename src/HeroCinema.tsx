import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react';
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { useReducedMotion, useWebsiteLanguage } from './cinemaHooks';

gsap.registerPlugin(Flip);

const slides = [
  {
    src: '/hero-cinema/jodhpur-1672.webp',
    srcSet: '/hero-cinema/jodhpur-768.webp 768w, /hero-cinema/jodhpur-1200.webp 1200w, /hero-cinema/jodhpur-1672.webp 1672w',
    en: 'Jodhpur skyline', hi: 'जोधपुर का नज़ारा',
  },
  { src: '/brand-artwork/89462-1280.webp', srcSet: '/brand-artwork/89462-640.webp 640w, /brand-artwork/89462-1280.webp 1280w',
    en: 'Camera installation', hi: 'कैमरे लगाना' },
  { src: '/brand-artwork/89445-1152.webp', srcSet: '/brand-artwork/89445-768.webp 768w, /brand-artwork/89445-1152.webp 1152w',
    en: 'Monitoring illustration', hi: 'निगरानी कक्ष का चित्र' },
];

export function HeroCinema() {
  const images = useRef<HTMLDivElement>(null);
  const indicator = useRef<HTMLElement>(null);
  const flipState = useRef<ReturnType<typeof Flip.getState> | null>(null);
  const [active, setActive] = useState(0);
  const [previous, setPrevious] = useState(0);
  const [requested, setRequested] = useState(0);
  const [ready, setReady] = useState<number[]>([]);
  const [visible, setVisible] = useState(false);
  const [focused, setFocused] = useState(false);
  const [paused, setPaused] = useState(false);
  const [tabVisible, setTabVisible] = useState(!document.hidden);
  const reducedMotion = useReducedMotion();
  const language = useWebsiteLanguage();

  useEffect(() => {
    if (ready.includes(requested) && requested !== active) {
      flipState.current = !reducedMotion && indicator.current ? Flip.getState(indicator.current) : null;
      setPrevious(active);
      setActive(requested);
    }
  }, [ready, active, requested, reducedMotion]);

  useEffect(() => {
    const element = images.current?.closest('section');
    if (!element) return;
    if (!('IntersectionObserver' in window)) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: .2 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const update = () => setTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', update);
    return () => document.removeEventListener('visibilitychange', update);
  }, []);

  const playing = visible && tabVisible && !paused && !focused && !reducedMotion;
  useEffect(() => {
    if (!playing || !ready.includes(active)) return;
    const timer = window.setTimeout(() => setRequested((active + 1) % slides.length), 7200);
    return () => clearTimeout(timer);
  }, [active, playing, ready]);

  useLayoutEffect(() => {
    const frames = images.current?.querySelectorAll<HTMLImageElement>('img');
    if (!frames?.length || reducedMotion) return;
    const current = frames[active];
    const context = gsap.context(() => {
      if (active !== 0 || flipState.current) {
        gsap.fromTo(current, { opacity: 0, xPercent: 2, scale: 1.035 }, {
          opacity: 1, xPercent: 0, scale: 1, duration: .8, ease: 'power3.out',
        });
      }
      if (flipState.current) {
        Flip.from(flipState.current, { duration: .45, ease: 'power3.out' });
        flipState.current = null;
      }
    }, images);
    return () => context.revert();
  }, [active, reducedMotion]);

  const move = (delta: number) => setRequested((requested + delta + slides.length) % slides.length);
  const markReady = (index: number) => setReady((items) => items.includes(index) ? items : [...items, index]);

  return <>
    <div className="cinema-media" ref={images} aria-hidden="true">
      {slides.map((slide, index) => <img key={slide.src} className={index === active ? 'is-active' : index === previous ? 'is-outgoing' : ''}
        data-frame={index} src={index === 0 || ready.includes(0) ? slide.src : undefined}
        srcSet={index === 0 || ready.includes(0) ? slide.srcSet : undefined}
        sizes="(max-width: 760px) 145vw, 100vw" alt="" decoding="async" loading={index === 0 ? 'eager' : 'lazy'}
        fetchPriority={index === 0 ? 'high' : 'low'}
        onLoad={() => markReady(index)}
        ref={(element) => { if (element?.complete && element.naturalWidth) markReady(index); }}
      />)}
    </div>
    <div className="cinema-controls" role="group" aria-label="Homepage image slideshow"
      onFocus={(event) => setFocused((event.target as HTMLElement).matches(':focus-visible'))}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}>
      <div className="cinema-arrows">
        <button type="button" aria-label="Previous hero image" onClick={() => move(-1)}><ArrowLeft size={17} /></button>
        <button type="button" aria-label="Next hero image" onClick={() => move(1)}><ArrowRight size={17} /></button>
      </div>
      <span className="cinema-frame-label" aria-live={playing ? 'off' : 'polite'}>
        <span>{String(active + 1).padStart(2, '0')} / 03</span> <span>{slides[active][language]}</span>
        <span className="cinema-frame-track" aria-hidden="true"><i ref={indicator} style={{ left: `${active * 33.333}%` }} /></span>
      </span>
      {!reducedMotion && <button className="cinema-play" type="button" aria-label={paused ? 'Play hero slideshow' : 'Pause hero slideshow'}
        onClick={() => setPaused((current) => !current)}>{paused ? <Play size={16} /> : <Pause size={16} />}</button>}
    </div>
  </>;
}
