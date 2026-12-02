import { useEffect, useRef } from 'react'
import { OrbitControls } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
import gsap from 'gsap'
import { CAR_LENGTH } from '../config.js'
import { state } from '../state.js'
import { cameraToPose, poseToCamera, unfitDist } from './rigMath.js'

const isDev = import.meta.env.DEV

let controls = null
let camera = null
let canvasSize = { width: window.innerWidth, height: window.innerHeight }
let poseTween = null

export function enterExplore() {
  if (state.mode !== 'scroll' || !controls || !camera) return

  poseTween?.kill()
  state.setMode('entering')
  document.documentElement.style.overflow = 'hidden'
  document.body.style.cursor = 'auto'

  poseTween = gsap.to(state.pose, {
    tx: 0,
    ty: 0.06,
    tz: 0,
    offsetX: 0,
    dist: Math.max(state.pose.dist, 1.0),
    duration: 0.9,
    ease: 'power2.inOut',
    onComplete: () => {
      controls.target.copy(poseToCamera(state.pose).target)
      controls.enabled = true
      controls.update()
      state.setMode('explore')
    },
  })
}

export function leaveExplore() {
  if (state.mode !== 'explore' || !controls || !camera) return

  controls.enabled = false
  state.setMode('returning')

  const returnPose = cameraToPose(camera.position, controls.target)
  returnPose.dist = unfitDist(returnPose.dist, canvasSize.width / canvasSize.height)
  while (returnPose.theta - state.scrollPose.theta > 180) returnPose.theta -= 360
  while (returnPose.theta - state.scrollPose.theta < -180) returnPose.theta += 360
  Object.assign(state.pose, returnPose)

  poseTween?.kill()
  poseTween = gsap.to(state.pose, {
    ...state.scrollPose,
    duration: 1.2,
    ease: 'power2.inOut',
    onComplete: () => {
      document.documentElement.style.removeProperty('overflow')
      state.setMode('scroll')
    },
  })
}

function Explore() {
  const controlsRef = useRef(null)
  const activeCamera = useThree((store) => store.camera)
  const size = useThree((store) => store.size)

  useEffect(() => {
    controls = controlsRef.current
    camera = activeCamera
    canvasSize = size

    return () => {
      poseTween?.kill()
      controls = null
      camera = null
    }
  }, [activeCamera, size])

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') leaveExplore()
      if (isDev && event.key.toLowerCase() === 'p' && state.mode === 'explore') {
        const pose = cameraToPose(camera.position, controls.target)
        const round = (value) => Number(value.toFixed(2))
        console.log({
          theta: round(pose.theta),
          phi: round(pose.phi),
          dist: round(pose.dist),
          target: [pose.tx, pose.ty, pose.tz].map((value) => round(value * CAR_LENGTH)),
        })
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enabled={false}
      enableDamping
      enablePan={isDev}
      minDistance={isDev ? 1.5 : 4}
      maxDistance={22}
      maxPolarAngle={Math.PI / 2 - 0.03}
    />
  )
}

export default Explore