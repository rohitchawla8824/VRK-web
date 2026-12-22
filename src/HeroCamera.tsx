import { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { Box3, Group, MathUtils, Quaternion, Vector3, Euler } from 'three';
import { useReducedMotion } from './cinemaHooks';

const modelUrl = `${import.meta.env.BASE_URL}models/VRK-camera.glb`;
const radians = Math.PI / 180;
const smooth = (x: number) => x * x * (3 - 2 * x);
function scan(t: number): [number, number] {
  const p = t % 14;
  if (p < 2) return [-60 * smooth(p / 2), 10];
  if (p < 3.5) return [-60, 10];
  if (p < 8) return [-60 + 120 * smooth((p - 3.5) / 4.5), 10 + 7 * Math.sin((p - 3.5) / 4.5 * Math.PI)];
  if (p < 9.5) return [60, 10];
  if (p < 12.5) return [60 * (1 - smooth((p - 9.5) / 3)), 10];
  return [0, 10];
}

function Model({ active, offset, onReady, pointer }: {
  active: boolean; offset: number; onReady: () => void;
  pointer: React.RefObject<{ x: number; y: number; at: number }>;
}) {
  const { scene } = useGLTF(modelUrl);
  const reduced = useReducedMotion();
  const model = useMemo(() => {
    const object = scene.clone(true);
    const pan = object.getObjectByName('Pan') as Group | undefined;
    const tilt = object.getObjectByName('Tilt') as Group | undefined;
    const box = new Box3().setFromObject(object);
    const center = box.getCenter(new Vector3());
    const size = box.getSize(new Vector3()).length();
    return { object, pan, tilt, center, scale: size > 0 ? 3.35 / size : 1,
      panBase: pan?.quaternion.clone(), tiltBase: tilt?.quaternion.clone() };
  }, [scene]);
  const elapsed = useRef(0);
  const angles = useRef({ pan: 0, tilt: 0 });
  const rotation = useMemo(() => ({ q: new Quaternion(), e: new Euler() }), []);
  const invalidate = useThree(s => s.invalidate);
  useEffect(() => { onReady(); }, [onReady]);
  useEffect(() => { invalidate(); }, [active, offset, invalidate]);
  useFrame((_, delta) => {
    if (!active) return;
    if (!reduced) elapsed.current += Math.min(delta, .05);
    const [p, v] = scan(elapsed.current);
    const input = pointer.current;
    const following = !reduced && performance.now() - input.at < 3000;
    const targetPan = reduced ? 0 : MathUtils.clamp((following ? input.x * 60 : p) + offset, -60, 60);
    const targetTilt = reduced ? 0 : following ? 10 + input.y * 10 : v;
    angles.current.pan = MathUtils.damp(angles.current.pan, targetPan * radians, 3, delta);
    angles.current.tilt = MathUtils.damp(angles.current.tilt, targetTilt * radians, 3, delta);
    if (model.pan && model.panBase) {
      rotation.q.setFromEuler(rotation.e.set(0, angles.current.pan, 0));
      model.pan.quaternion.copy(model.panBase).multiply(rotation.q);
    }
    if (model.tilt && model.tiltBase) {
      rotation.q.setFromEuler(rotation.e.set(angles.current.tilt, 0, 0));
      model.tilt.quaternion.copy(model.tiltBase).multiply(rotation.q);
    }
    if (!reduced) invalidate();
  });
  return <group scale={model.scale}><primitive object={model.object} position={model.center.clone().negate()} dispose={null} /></group>;
}

function ContextGuard({ fail }: { fail: () => void }) {
  const canvas = useThree(s => s.gl.domElement);
  useEffect(() => {
    canvas.addEventListener('webglcontextlost', fail);
    return () => canvas.removeEventListener('webglcontextlost', fail);
  }, [canvas, fail]);
  return null;
}

export default function CameraModel({ active, fail, onReady, offset = 0 }: {
  active: boolean; fail: () => void; onReady: () => void; offset?: number;
}) {
  const container = useRef<HTMLDivElement>(null);
  const pointer = useRef({ x: 0, y: 0, at: 0 });
  const reduced = useReducedMotion();
  useEffect(() => {
    const area = container.current;
    if (!area || reduced) return;
    const move = (event: PointerEvent) => {
      const rect = area.getBoundingClientRect();
      pointer.current = {
        x: MathUtils.clamp((event.clientX - rect.left) / rect.width * 2 - 1, -1, 1),
        y: MathUtils.clamp((event.clientY - rect.top) / rect.height * 2 - 1, -1, 1),
        at: performance.now()
      };
    };
    const leave = () => { pointer.current.at = 0; };
    area.addEventListener('pointermove', move, { passive: true });
    area.addEventListener('pointerleave', leave);
    return () => { area.removeEventListener('pointermove', move); area.removeEventListener('pointerleave', leave); };
  }, [reduced]);
  return <div ref={container} className="ptz-canvas">
    <Canvas camera={{ position: [3.1, 1.6, 6.4], fov: 35 }} dpr={[1, 1.5]} frameloop="demand"
      gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}>
      <ContextGuard fail={fail} />
      <ambientLight intensity={1.1} color="#e2e8f3" />
      <directionalLight position={[3, 5, 4]} intensity={2.3} color="#fff5e8" />
      <directionalLight position={[-3, 2, -3]} intensity={1.5} color="#a9c9ff" />
      <Suspense fallback={null}><Model active={active} offset={offset} onReady={onReady} pointer={pointer} /></Suspense>
    </Canvas>
  </div>;
}

