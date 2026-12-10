import { Suspense, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  Environment,
  Lightformer,
  PerformanceMonitor,
  useGLTF,
} from '@react-three/drei';
import { Color } from 'three';
import Car from './Car.jsx';
import Wheel, { WHEEL_MODEL_PATH } from './Wheel.jsx';
import Floor from './Floor.jsx';
import CameraRig from './CameraRig.jsx';
import Explore, { WheelExploreControls } from './Explore.jsx';
import Measure from './Measure.jsx';
import { state } from '../state.js';

const BLACK_BACKGROUND = new Color('#000000');
const WHEEL_BACKGROUND = new Color('#080909');

function Showroom() {
  const spotRef = useRef(null);
  const wheelRequestedRef = useRef(false);
  const wheelPreloadedRef = useRef(false);
  const [wheelRequested, setWheelRequested] = useState(false);
  const [shadowMapSize] = useState(() =>
    window.innerWidth < 768 ? [1024, 1024] : [2048, 2048],
  );
  const scene = useThree((store) => store.scene);
  const groundRef = useRef(null);
  const originalFogRef = useRef(null);
  const fogStoredRef = useRef(false);

  useFrame(() => {
    if (!fogStoredRef.current) {
      originalFogRef.current = scene.fog;
      fogStoredRef.current = true;
    }
    const wheelActive = state.wheelActive > 0;
    if (groundRef.current) groundRef.current.visible = !wheelActive;
    scene.fog = wheelActive ? null : originalFogRef.current;
    if (state.carDrive > 0.01 && !wheelPreloadedRef.current) {
      wheelPreloadedRef.current = true;
      useGLTF.preload(WHEEL_MODEL_PATH);
    }
    const wantsWheel = state.wheelActive > 0;
    if (wantsWheel !== wheelRequestedRef.current) {
      wheelRequestedRef.current = wantsWheel;
      setWheelRequested(wantsWheel);
    }
    if (scene.background instanceof Color)
      scene.background.lerpColors(
        BLACK_BACKGROUND,
        WHEEL_BACKGROUND,
        state.wheelBackdrop,
      );
    if (spotRef.current) {
      spotRef.current.intensity = 1200 * state.lightLevel;
    }
    scene.environmentIntensity = 0.5 * state.lightLevel;
  });

  return (
    <>
      <color attach="background" args={['#000']} />
      <fog attach="fog" args={['#000', 22, 55]} />
      <Suspense fallback={null}>
        <Car />
        {wheelRequested && (
          <Suspense fallback={null}>
            <Wheel />
          </Suspense>
        )}
        <group ref={groundRef}>
          <Floor />
          <Measure />
        </group>
        <spotLight
          ref={spotRef}
          position={[0, 16, 0]}
          angle={0.45}
          penumbra={1}
          intensity={1200}
          decay={2}
          castShadow
          shadow-mapSize={shadowMapSize}
        />
        <Environment resolution={256}>
          <Lightformer
            form="rect"
            intensity={4}
            position={[0, 10, 0]}
            rotation-x={Math.PI / 2}
            scale={[20, 20, 1]}
          />
          <Lightformer
            form="rect"
            intensity={2}
            position={[-12, 3, 0]}
            rotation-y={Math.PI / 2}
            scale={[10, 2, 1]}
          />
          <Lightformer
            form="rect"
            intensity={2}
            position={[12, 3, 0]}
            rotation-y={-Math.PI / 2}
            scale={[10, 2, 1]}
          />
        </Environment>
      </Suspense>
    </>
  );
}

function Scene() {
  const [dpr, setDpr] = useState(window.innerWidth < 768 ? 1.25 : 1.75);

  return (
    <Canvas
      dpr={dpr}
      style={{ touchAction: 'pan-y' }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      shadows
      camera={{ fov: 35, near: 0.1, far: 200 }}
    >
      <Showroom />
      <CameraRig />
      <Explore />
      <WheelExploreControls />
      <PerformanceMonitor
        onDecline={() => setDpr(1)}
        onIncline={() => setDpr(window.innerWidth < 768 ? 1.25 : 1.75)}
      />
    </Canvas>
  );
}

export default Scene;
