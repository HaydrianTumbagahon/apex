import { useEffect, useRef } from 'react';
import { OrbitControls } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import gsap from 'gsap';
import { CAR_LENGTH } from '../config.js';
import { state } from '../state.js';
import { cameraToPose, poseToCamera, unfitDist } from './rigMath.js';
import { WHEEL_ORIGIN } from './Wheel.jsx';

const isDev = import.meta.env.DEV;

let controls = null;
let camera = null;
let canvasSize = { width: window.innerWidth, height: window.innerHeight };
let poseTween = null;
let wheelControls = null;
let wheelCamera = null;
let wheelPoseTween = null;
let wheelExploreHint = null;
let wheelExploreClose = null;

export function enterExplore() {
  if (state.mode !== 'scroll' || state.wheelActive > 0 || !controls || !camera)
    return;

  poseTween?.kill();
  state.setMode('entering');
  document.documentElement.style.overflow = 'hidden';
  if (controls?.domElement) controls.domElement.style.touchAction = 'none';
  document.body.style.cursor = 'auto';

  poseTween = gsap.to(state.pose, {
    tx: 0,
    ty: 0.06,
    tz: 0,
    offsetX: 0,
    dist: Math.max(state.pose.dist, 1.0),
    duration: 0.9,
    ease: 'power2.inOut',
    onComplete: () => {
      controls.target.copy(poseToCamera(state.pose).target);
      controls.enabled = true;
      controls.update();
      state.setMode('explore');
    },
  });
}

export function enterWheelExplore() {
  if (
    state.mode !== 'scroll' ||
    !state.wheelActive ||
    state.wheelIn < 0.995 ||
    !wheelControls ||
    !wheelCamera
  )
    return;
  wheelPoseTween?.kill();
  state.wheelExplorePose = { ...state.wheelPose };
  wheelControls.target.set(
    WHEEL_ORIGIN[0] + state.wheelPose.tx * state.wheelWorldWidth,
    WHEEL_ORIGIN[1] + state.wheelPose.ty * state.wheelWorldWidth,
    WHEEL_ORIGIN[2] + (state.wheelPose.tz ?? 0) * state.wheelWorldWidth,
  );
  wheelControls.enabled = true;
  wheelControls.update();
  document.documentElement.style.overflow = 'hidden';
  document.body.style.cursor = 'grab';
  if (wheelControls?.domElement)
    wheelControls.domElement.style.touchAction = 'none';
  document.querySelectorAll('.ap-wh-stop').forEach((panel) => {
    gsap.to(panel, { autoAlpha: 0, duration: 0.15 });
  });
  wheelExploreHint = document.createElement('div');
  wheelExploreHint.className = 'ap-wh-explore-hint';
  wheelExploreHint.textContent =
    'Drag to rotate · scroll to zoom · Esc to return';
  wheelExploreClose = document.createElement('button');
  wheelExploreClose.className = 'ap-wh-explore-close';
  wheelExploreClose.type = 'button';
  wheelExploreClose.setAttribute('aria-label', 'Close');
  wheelExploreClose.addEventListener('click', leaveWheelExplore);
  document.body.append(wheelExploreHint, wheelExploreClose);
  state.setMode('wheel-explore');
}

export function leaveWheelExplore() {
  if (state.mode !== 'wheel-explore') return;
  wheelControls.enabled = false;
  if (wheelControls?.domElement)
    wheelControls.domElement.style.touchAction = 'pan-y';
  wheelExploreClose?.remove();
  wheelExploreHint?.remove();
  wheelExploreClose = null;
  wheelExploreHint = null;
  const current = state.wheelExplorePose || { ...state.wheelPose };
  state.wheelExplorePose = { ...current };
  state.setMode('wheel-explore-returning');
  wheelPoseTween?.kill();
  wheelPoseTween = gsap.to(state.wheelExplorePose, {
    ...state.wheelPose,
    duration: 0.6,
    ease: 'power2.inOut',
    onComplete: () => {
      state.wheelExplorePose = null;
      document.documentElement.style.removeProperty('overflow');
      document.body.style.cursor = 'auto';
      document.querySelectorAll('.ap-wh-stop').forEach((panel) => {
        gsap.to(panel, { autoAlpha: 1, duration: 0.15 });
      });
      state.setMode('scroll');
    },
  });
}

export function leaveExplore() {
  if (state.mode !== 'explore' || !controls || !camera) return;

  controls.enabled = false;
  if (controls?.domElement) controls.domElement.style.touchAction = 'pan-y';
  state.setMode('returning');

  const returnPose = cameraToPose(camera.position, controls.target);
  returnPose.dist = unfitDist(
    returnPose.dist,
    canvasSize.width / canvasSize.height,
  );
  while (returnPose.theta - state.scrollPose.theta > 180)
    returnPose.theta -= 360;
  while (returnPose.theta - state.scrollPose.theta < -180)
    returnPose.theta += 360;
  Object.assign(state.pose, returnPose);

  poseTween?.kill();
  poseTween = gsap.to(state.pose, {
    ...state.scrollPose,
    duration: 1.2,
    ease: 'power2.inOut',
    onComplete: () => {
      document.documentElement.style.removeProperty('overflow');
      state.setMode('scroll');
    },
  });
}

export function WheelExploreControls() {
  const controlsRef = useRef(null);
  const activeCamera = useThree((store) => store.camera);
  const size = useThree((store) => store.size);

  useFrame(() => {
    if (state.mode === 'wheel-explore' && !state.wheelActive) {
      leaveWheelExplore();
    }
  });

  useEffect(() => {
    wheelControls = controlsRef.current;
    wheelCamera = activeCamera;
    if (wheelControls?.domElement)
      wheelControls.domElement.style.touchAction = 'pan-y';
    return () => {
      wheelPoseTween?.kill();
      wheelExploreClose?.remove();
      wheelExploreHint?.remove();
      wheelExploreClose = null;
      wheelExploreHint = null;
      wheelControls = null;
      wheelCamera = null;
    };
  }, [activeCamera]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') leaveWheelExplore();
    };
    const handleEnter = () => {
      if (state.mode === 'wheel-explore') leaveWheelExplore();
      else enterWheelExplore();
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('wheel-explore-enter', handleEnter);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('wheel-explore-enter', handleEnter);
    };
  }, []);

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enabled={false}
      enableDamping
      enablePan={false}
      minDistance={0.5}
      maxDistance={3 * state.wheelWorldWidth}
      minPolarAngle={Math.PI / 2 - (80 * Math.PI) / 180}
      maxPolarAngle={Math.PI / 2 + (80 * Math.PI) / 180}
      onChange={() => {
        if (state.mode !== 'wheel-explore' || !wheelControls || !wheelCamera)
          return;
        const target = wheelControls.target;
        const direction = wheelCamera.position.clone().sub(target);
        const horizontal = Math.hypot(direction.x, direction.z);
        const theta = (Math.atan2(direction.x, direction.z) * 180) / Math.PI;
        const phi = (Math.atan2(direction.y, horizontal) * 180) / Math.PI;
        const vfov = (wheelCamera.fov * Math.PI) / 180;
        const aspect = size.width / size.height;
        const span = Math.max(
          0.5,
          Math.min(
            3,
            (direction.length() / state.wheelWorldWidth) *
              2 *
              Math.tan(vfov / 2) *
              aspect,
          ),
        );
        state.wheelExplorePose = {
          theta,
          phi,
          span,
          tx: (target.x - WHEEL_ORIGIN[0]) / state.wheelWorldWidth,
          ty: (target.y - WHEEL_ORIGIN[1]) / state.wheelWorldWidth,
          tz: (target.z - WHEEL_ORIGIN[2]) / state.wheelWorldWidth,
          offsetX: 0,
          offsetY: 0,
        };
      }}
    />
  );
}

function Explore() {
  const controlsRef = useRef(null);
  const activeCamera = useThree((store) => store.camera);
  const size = useThree((store) => store.size);

  useEffect(() => {
    controls = controlsRef.current;
    camera = activeCamera;
    canvasSize = size;
    if (controls?.domElement) controls.domElement.style.touchAction = 'pan-y';

    return () => {
      poseTween?.kill();
      controls = null;
      camera = null;
    };
  }, [activeCamera, size]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') leaveExplore();
      if (
        isDev &&
        event.key.toLowerCase() === 'p' &&
        state.mode === 'explore'
      ) {
        const pose = cameraToPose(camera.position, controls.target);
        const round = (value) => Number(value.toFixed(2));
        console.log({
          theta: round(pose.theta),
          phi: round(pose.phi),
          dist: round(pose.dist),
          target: [pose.tx, pose.ty, pose.tz].map((value) =>
            round(value * CAR_LENGTH),
          ),
        });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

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
  );
}

export default Explore;
