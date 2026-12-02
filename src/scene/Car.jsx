import { useLayoutEffect, useRef } from 'react'
import { useGLTF } from '@react-three/drei'
import { Box3, Vector3 } from 'three'
import { CAR_LENGTH, MODEL_PATH, MODEL_YAW } from '../config.js'
import { enterExplore } from './Explore.jsx'
import { state } from '../state.js'

let partsLogged = false

function Car() {
  const outer = useRef(null)
  const { scene } = useGLTF(MODEL_PATH)

  useLayoutEffect(() => {
    const group = outer.current
    if (!group) return

    group.updateMatrixWorld(true)
    let box = new Box3().setFromObject(group)
    const size = box.getSize(new Vector3())
    group.scale.setScalar(CAR_LENGTH / Math.max(size.x, size.z))

    group.updateMatrixWorld(true)
    box = new Box3().setFromObject(group)
    const center = box.getCenter(new Vector3())
    group.position.x -= center.x
    group.position.z -= center.z
    group.position.y -= box.min.y

    const shouldLogParts = !partsLogged
    const partNames = []
    if (shouldLogParts) console.group('MODEL PARTS')
    scene.traverse((object) => {
      if (!object.isMesh) return

      object.castShadow = true
      const meshName = object.name || '(unnamed)'
      const materialName = Array.isArray(object.material)
        ? object.material.map((material) => material.name || '(unnamed)').join(', ')
        : object.material.name || '(unnamed)'
      partNames.push(`${meshName} · ${materialName}`)
      if (shouldLogParts) {
        console.log(`${meshName}: ${materialName}`)
      }
    })
    if (shouldLogParts) {
      console.groupEnd()
      partsLogged = true
    }
    state.partNames = partNames
    state.modelReady = true
  }, [scene])

  return (
    <group
      ref={outer}
      rotation-y={MODEL_YAW}
      onClick={(event) => {
        event.stopPropagation()
        enterExplore()
      }}
      onPointerOver={() => {
        if (state.mode === 'scroll') document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => {
        if (state.mode === 'scroll') document.body.style.cursor = 'auto'
      }}
    >
      <primitive object={scene} />
    </group>
  )
}

useGLTF.preload(MODEL_PATH)

export default Car