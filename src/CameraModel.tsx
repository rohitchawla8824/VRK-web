import { useEffect } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls, RoundedBox } from '@react-three/drei';
import { Color } from 'three';
import { useReducedMotion } from './cinemaHooks';

const led = new Color('#ff233f');

function CameraHardware({ angle }: { angle: number }) {
  return (
    <group position={[0, -.12, 0]} rotation={[0, -.28 + angle, 0]}>
      <mesh position={[0, .03, -1.34]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[.52, .52, .13, 48]} />
        <meshStandardMaterial color="#9ba2ac" metalness={.65} roughness={.31} />
      </mesh>
      {[-1, 1].map((side) => <mesh key={side} position={[side * .34, .19, -1.25]}>
        <sphereGeometry args={[.055, 16, 12]} />
        <meshStandardMaterial color="#4d535d" metalness={.82} roughness={.29} />
      </mesh>)}
      <mesh position={[0, -.09, -.99]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[.19, .25, .58, 36]} />
        <meshStandardMaterial color="#646d78" metalness={.57} roughness={.35} />
      </mesh>
      <RoundedBox args={[1.46, 1.04, 1.86]} radius={.22} smoothness={4}>
        <meshStandardMaterial color="#dce1e9" metalness={.29} roughness={.34} />
      </RoundedBox>
      <RoundedBox args={[1.58, .27, 2.06]} radius={.12} smoothness={4} position={[0, .49, .13]}>
        <meshStandardMaterial color="#edf0f5" metalness={.24} roughness={.29} />
      </RoundedBox>
      <RoundedBox args={[1.25, .87, .16]} radius={.17} smoothness={4} position={[0, -.034, .91]}>
        <meshStandardMaterial color="#151922" metalness={.31} roughness={.29} />
      </RoundedBox>
      <group position={[0, .045, 1.025]}>
        {[.34, .275, .212].map((radius, index) => <mesh key={radius} position={[0, 0, index * .017]}>
          <torusGeometry args={[radius, index === 0 ? .028 : .019, 12, 48]} />
          <meshStandardMaterial color={index === 0 ? '#515b68' : '#252b3d'} metalness={.72} roughness={.23} />
        </mesh>)}
        <mesh scale={[1, 1, .25]}>
          <sphereGeometry args={[.215, 48, 24]} />
          <meshPhysicalMaterial color="#192837" metalness={.59} roughness={.12} clearcoat={.98} clearcoatRoughness={.14} />
        </mesh>
        <mesh position={[-.069, .065, .05]} scale={[1, .6, .2]}>
          <sphereGeometry args={[.039, 16, 12]} />
          <meshStandardMaterial color="#9eafdc" emissive="#5f76ab" emissiveIntensity={.45} />
        </mesh>
      </group>
      <mesh position={[.24, -.3, 1.003]}>
        <sphereGeometry args={[.027, 16, 12]} />
        <meshStandardMaterial color={led} emissive={led} emissiveIntensity={2.1} />
      </mesh>
    </group>
  );
}

function ContextGuard({ onUnavailable }: { onUnavailable: () => void }) {
  const canvas = useThree((state) => state.gl.domElement);
  useEffect(() => {
    canvas.addEventListener('webglcontextlost', onUnavailable, { once: true });
    return () => canvas.removeEventListener('webglcontextlost', onUnavailable);
  }, [canvas, onUnavailable]);
  return null;
}

export default function CameraModel({ onUnavailable, angle }: { onUnavailable: () => void; angle: number }) {
  const reduce = useReducedMotion();
  return (
    <Canvas camera={{ position: [3.2, 2.05, 4.1], fov: 35 }} dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }} frameloop="demand">
      <ContextGuard onUnavailable={onUnavailable} />
      <hemisphereLight args={['#e0e8ff', '#4d4654', 1.9]} />
      <directionalLight position={[2, 4, 5]} intensity={2.65} color="#edf0ff" />
      <directionalLight position={[-3, 1.5, -2.8]} intensity={2.4} color="#92aaff" />
      <pointLight position={[2, -.3, -2]} intensity={6} color="#ff2946" distance={6} />
      <CameraHardware angle={angle} />
      <OrbitControls makeDefault enableZoom={false} enablePan={false} enableDamping={!reduce}
        minPolarAngle={.55} maxPolarAngle={2.15} target={[0, 0, 0]} />
    </Canvas>
  );
}
