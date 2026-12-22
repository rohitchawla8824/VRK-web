import { Component, Suspense, lazy, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Box, RotateCw, X } from 'lucide-react';
import { useWebsiteLanguage } from './cinemaHooks';

const CameraModel = lazy(() => import('./HeroCamera'));

class CameraBoundary extends Component<{ children: ReactNode; onUnavailable: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onUnavailable(); }
  render() { return this.state.failed ? null : this.props.children; }
}

export function CameraPreview() {
  const language = useWebsiteLanguage();
  const [open, setOpen] = useState(false);
  const [angle, setAngle] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(true);
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  useEffect(() => {
    if (!open || !stage.current) return;
    let visible = true;
    const update = () => setActive(visible && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); });
    observer.observe(stage.current);
    document.addEventListener('visibilitychange', update);
    return () => { observer.disconnect(); document.removeEventListener('visibilitychange', update); };
  }, [open]);
  const [unavailable, setUnavailable] = useState(false);
  const fallback = useCallback(() => {
    setUnavailable(true);
    setReady(false);
  }, []);
  const enable = () => {
    if (open) { setOpen(false); setReady(false); return; }
    let context: WebGL2RenderingContext | null = null;
    try { context = document.createElement('canvas').getContext('webgl2'); } catch { /* Keep the photo available. */ }
    if (!context) { fallback(); setOpen(true); return; }
    setUnavailable(false);
    context.getExtension('WEBGL_lose_context')?.loseContext();
    setOpen(true);
  };
  return (
    <div className="cinema-camera">
      {open && <div className="cinema-camera-stage" ref={stage}>
        <img className={ready ? "ptz-fallback is-hidden" : "ptz-fallback"} src="/images/VRK-camera.png" alt="" />
        {!unavailable && <CameraBoundary onUnavailable={fallback}>
          <Suspense fallback={<span className="cinema-camera-loading" role="status">
            {language === 'hi' ? '3D कैमरा खुल रहा है…' : 'Loading the 3D camera…'}
          </span>}>
            <CameraModel fail={fallback} onReady={onReady} active={active} offset={angle} />
          </Suspense>
        </CameraBoundary>}
      </div>}
      <div className="cinema-camera-actions">
        {<button type="button" className="button button-red" aria-expanded={open} onClick={enable}>
          {open ? <X size={16} /> : <Box size={16} />} {open ? (language === 'hi' ? '3D प्रीव्यू बंद करें' : 'Close 3D preview') : (language === 'hi' ? '3D में देखें' : 'Explore in 3D')}
        </button>}
        {open && !unavailable && <button type="button" className="button button-ghost" onClick={() => setAngle((current) => current >= 30 ? -30 : current + 15)}>
          <RotateCw size={16} /> Rotate camera
        </button>}
        {open && !unavailable && <p>{language === 'hi' ? 'कैमरा घुमाने के लिए खींचें। यह एक नमूना है।' : 'Move your pointer over the camera to track it.'}</p>}
        {open && unavailable && <p role="status">{language === 'hi' ? 'इस ब्राउज़र में 3D कैमरा उपलब्ध नहीं है।' : '3D preview is unavailable in this browser.'}</p>}
      </div>
    </div>
  );
}
