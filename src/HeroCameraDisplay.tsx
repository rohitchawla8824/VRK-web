import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
const HeroCamera = lazy(() => import('./HeroCamera'));
class Boundary extends Component<{ children: ReactNode; fail: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.fail(); }
  render() { return this.state.failed ? null : this.props.children; }
}
export function HeroCameraDisplay() {
  const host = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [tabActive, setTabActive] = useState(!document.hidden);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const fail = useCallback(() => setFailed(true), []);
  const onReady = useCallback(() => setReady(true), []);
  useEffect(() => {
    const element = host.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: '80px' });
    observer.observe(element);
    const update = () => setTabActive(!document.hidden);
    document.addEventListener('visibilitychange', update);
    return () => { observer.disconnect(); document.removeEventListener('visibilitychange', update); };
  }, []);
  return <div className="hero-camera" ref={host} aria-hidden="true">
    <img className={ready && !failed ? 'hero-camera-fallback is-hidden' : 'hero-camera-fallback'}
      src="/images/VRK-camera.png" alt="" width="640" height="540" fetchPriority="low" />
    {visible && !failed && <div className="hero-camera-canvas">
      <Boundary fail={fail}><Suspense fallback={null}>
        <HeroCamera active={tabActive} fail={fail} onReady={onReady} />
      </Suspense></Boundary>
    </div>}
  </div>;
}
