import { Component, Suspense, lazy, useCallback, useState, type ReactNode } from 'react';
import { Box, RotateCw, X } from 'lucide-react';
import { useWebsiteLanguage } from './cinemaHooks';

const CameraModel = lazy(() => import('./CameraModel'));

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
  const [unavailable, setUnavailable] = useState(false);
  const fallback = useCallback(() => {
    setUnavailable(true);
    setOpen(false);
  }, []);
  const enable = () => {
    if (open) { setOpen(false); return; }
    let context: WebGL2RenderingContext | null = null;
    try { context = document.createElement('canvas').getContext('webgl2'); } catch { /* Keep the photo available. */ }
    if (!context) { fallback(); return; }
    context.getExtension('WEBGL_lose_context')?.loseContext();
    setOpen(true);
  };
  return (
    <div className="cinema-camera">
      <div className={open ? 'cinema-camera-stage is-interactive' : 'cinema-camera-stage'}>
        <img src="/security-solutions/security-camera.webp" alt="" width="640" height="420" loading="lazy" decoding="async" />
        {open && <CameraBoundary onUnavailable={fallback}>
          <Suspense fallback={<span className="cinema-camera-loading" role="status">
            {language === 'hi' ? '3D कैमरा खुल रहा है…' : 'Loading the 3D camera…'}
          </span>}>
            <CameraModel onUnavailable={fallback} angle={angle} />
          </Suspense>
        </CameraBoundary>}
      </div>
      <div className="cinema-camera-actions">
        {!unavailable && <button type="button" className="button button-red" aria-expanded={open} onClick={enable}>
          {open ? <X size={16} /> : <Box size={16} />} {open ? 'Close 3D preview' : 'Explore in 3D'}
        </button>}
        {open && <button type="button" className="button button-ghost" onClick={() => setAngle((current) => (current + Math.PI / 6) % (2 * Math.PI))}>
          <RotateCw size={16} /> Rotate camera
        </button>}
        {open && <p>{language === 'hi' ? 'कैमरा घुमाने के लिए खींचें। यह एक नमूना है।' : 'Drag to rotate the demonstration camera.'}</p>}
        {unavailable && <p role="status">{language === 'hi' ? 'इस ब्राउज़र में 3D कैमरा उपलब्ध नहीं है।' : '3D preview is unavailable in this browser.'}</p>}
      </div>
    </div>
  );
}
