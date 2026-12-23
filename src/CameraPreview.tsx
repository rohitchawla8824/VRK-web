import { lazy, Suspense, useState } from 'react';
import { Box, X } from 'lucide-react';
import { useWebsiteLanguage } from './cinemaHooks';

const Camera3D = lazy(() => import('./components/VRKCamera/Camera3D'));
const poster = `${import.meta.env.BASE_URL}vrk/VRK-camera.png`;

export function CameraPreview() {
  const language = useWebsiteLanguage();
  const [open, setOpen] = useState(false);
  return <div className={'vrk-camera-preview' + (open ? ' is-open' : '')} data-vrk-hero>
    {open && <div className="vrk-camera-preview-stage" id="vrk-camera-preview-stage">
      <Suspense fallback={<span role="status">{language === 'hi' ? '3D कैमरा खुल रहा है…' : 'Loading 3D camera…'}</span>}>
        <Camera3D poster={poster} />
      </Suspense>
    </div>}
    <div className="vrk-camera-preview-actions">
      <button type="button" className="button button-red" aria-expanded={open}
        aria-controls={open ? 'vrk-camera-preview-stage' : undefined} onClick={() => setOpen(value => !value)}>
        {open ? <X size={18} aria-hidden="true" /> : <Box size={18} aria-hidden="true" />}
        {open ? (language === 'hi' ? '3D प्रीव्यू बंद करें' : 'Close 3D preview') : (language === 'hi' ? '3D में देखें' : 'Explore in 3D')}
      </button>
      {open && <p>{language === 'hi' ? 'कैमरा घुमाने के लिए पॉइंटर चलाएँ या टच करें।' : 'Move your pointer or touch to aim the camera.'}</p>}
    </div>
  </div>;
}
