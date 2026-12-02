import { Suspense, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, PerformanceMonitor } from '@react-three/drei'
import Car from './Car.jsx'
import Floor from './Floor.jsx'
import CameraRig from './CameraRig.jsx'
import Explore from './Explore.jsx'
import Measure from './Measure.jsx'
import { state } from '../state.js'

function Showroom() {
  const spotRef = useRef(null)
  const [shadowMapSize] = useState(() => window.innerWidth < 768 ? [1024, 1024] : [2048, 2048])
  const scene = useThree((store) => store.scene)

  useFrame(() => {
    if (spotRef.current) {
      spotRef.current.intensity = 1200 * state.lightLevel
    }
    scene.environmentIntensity = 0.5 * state.lightLevel
  })

  return (
    <>
      <color attach="background" args={['#000']} />
      <fog attach="fog" args={['#000', 22, 55]} />
      <Suspense fallback={null}>
        <Car />
        <Floor />
        <Measure />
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
  )
}

function Scene() {
  const [dpr, setDpr] = useState(window.innerWidth < 768 ? 1.25 : 1.75)

  return (
    <Canvas
      dpr={dpr}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      shadows
      camera={{ fov: 35, near: 0.1, far: 200 }}
    >
      <Showroom />
      <CameraRig />
      <Explore />
      <PerformanceMonitor
        onDecline={() => setDpr(1)}
        onIncline={() => setDpr(window.innerWidth < 768 ? 1.25 : 1.75)}
      />
    </Canvas>
  )
}

export default Scene