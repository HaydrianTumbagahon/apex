import { useState } from 'react'
import { MeshReflectorMaterial } from '@react-three/drei'

function Floor() {
  const [isMobile] = useState(() => window.innerWidth < 768)

  return (
    <mesh rotation-x={-Math.PI / 2} receiveShadow>
      <planeGeometry args={[120, 120]} />
      <MeshReflectorMaterial
        blur={isMobile ? [200, 60] : [300, 100]}
        resolution={isMobile ? 512 : 1024}
        mixBlur={1}
        mixStrength={30}
        roughness={1}
        depthScale={1.2}
        minDepthThreshold={0.4}
        maxDepthThreshold={1.4}
        color="#050505"
        metalness={0.5}
      />
    </mesh>
  )
}

export default Floor