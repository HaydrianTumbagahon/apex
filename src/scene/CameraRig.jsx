import { useFrame, useThree } from '@react-three/fiber'
import { fitFactor, poseToCamera } from './rigMath.js'
import { CAR_LENGTH } from '../config.js'
import { state } from '../state.js'

function CameraRig() {
  const size = useThree((store) => store.size)

  useFrame(({ camera }) => {
    if (state.mode === 'explore') return

    if (state.mode === 'scroll') {
      Object.assign(state.pose, state.scrollPose)
    }

    const { position, target } = poseToCamera(state.pose)
    const aspect = size.width / size.height
    const factor = fitFactor(state.pose.dist, aspect)
    const direction = position.sub(target).setLength(state.pose.dist * CAR_LENGTH * factor)
    camera.position.copy(target).add(direction)
    camera.lookAt(target)

    if (size.width < 768) {
      const verticalOffset = Math.abs(state.pose.offsetX) > 0.01 ? 0.2 : 0.1
      camera.setViewOffset(
        size.width,
        size.height,
        0,
        verticalOffset * size.height,
        size.width,
        size.height,
      )
    } else if (state.pose.offsetX === 0) {
      camera.clearViewOffset()
    } else {
      camera.setViewOffset(
        size.width,
        size.height,
        -state.pose.offsetX * size.width,
        0,
        size.width,
        size.height,
      )
    }
  })

  return null
}

export default CameraRig