import { useRef } from 'react'
import { Html, Line } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { HALF_WIDTH, FRONT_AXLE_X, REAR_AXLE_X } from '../config.js'
import { state } from '../state.js'

const wheelbaseLength = FRONT_AXLE_X - REAR_AXLE_X
const widthLength = HALF_WIDTH * 2
const tickHalfLength = 0.2
const lineStyle = { color: 'white', lineWidth: 1.5, toneMapped: false }
const labelStyle = {
  color: '#ffffff',
  fontFamily: 'Archivo Variable, Archivo, sans-serif',
  fontSize: '12px',
  fontWeight: 500,
  letterSpacing: '0.04em',
  transform: 'translateY(-18px)',
  whiteSpace: 'nowrap',
}

function Measure() {
  const wheelbaseRef = useRef(null)
  const widthRef = useRef(null)
  const wheelbaseLabelRef = useRef(null)
  const widthLabelRef = useRef(null)

  useFrame(() => {
    const hidden = state.measure < 0.001 || state.mode === 'entering' || state.mode === 'explore'
    const labelOpacity = hidden || state.measure < 0.9
      ? 0
      : Math.min(1, (state.measure - 0.9) / 0.1)

    if (wheelbaseRef.current) {
      wheelbaseRef.current.scale.x = state.measure
      wheelbaseRef.current.visible = !hidden
    }
    if (widthRef.current) {
      widthRef.current.scale.z = state.measure
      widthRef.current.visible = !hidden
    }
    if (wheelbaseLabelRef.current) {
      wheelbaseLabelRef.current.style.opacity = String(labelOpacity)
    }
    if (widthLabelRef.current) {
      widthLabelRef.current.style.opacity = String(labelOpacity)
    }
  })

  return (
    <group>
      <group
        ref={wheelbaseRef}
        position={[REAR_AXLE_X, 0.04, -(HALF_WIDTH + 0.9)]}
      >
        <Line points={[[0, 0, 0], [wheelbaseLength, 0, 0]]} {...lineStyle} />
        <Line points={[[0, 0, -tickHalfLength], [0, 0, tickHalfLength]]} {...lineStyle} />
        <Line points={[[wheelbaseLength, 0, -tickHalfLength], [wheelbaseLength, 0, tickHalfLength]]} {...lineStyle} />
      </group>
      <Html
        position={[REAR_AXLE_X + wheelbaseLength / 2, 0.34, -(HALF_WIDTH + 0.9)]}
        center
        pointerEvents="none"
      >
        <div ref={wheelbaseLabelRef} style={labelStyle}>MAX WHEELBASE 3,400 MM</div>
      </Html>

      <group ref={widthRef} position={[5.8, 0.04, -HALF_WIDTH]}>
        <Line points={[[0, 0, 0], [0, 0, widthLength]]} {...lineStyle} />
        <Line points={[[-tickHalfLength, 0, 0], [tickHalfLength, 0, 0]]} {...lineStyle} />
        <Line points={[[-tickHalfLength, 0, widthLength], [tickHalfLength, 0, widthLength]]} {...lineStyle} />
      </group>
      <Html position={[5.8, 0.34, 0]} center pointerEvents="none">
        <div ref={widthLabelRef} style={labelStyle}>MAX WIDTH 1,900 MM</div>
      </Html>
    </group>
  )
}

export default Measure