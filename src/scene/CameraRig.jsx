import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { fitFactor, poseToCamera } from './rigMath.js';
import { CAR_LENGTH } from '../config.js';
import { state } from '../state.js';
import { Vector3 } from 'three';
import { THETA_SIGN, WHEEL_ORIGIN } from './Wheel.jsx';

const radians = (degrees) => (degrees * Math.PI) / 180;
// Raising this moves the mobile wheel picture higher above the bottom sheet.
const WHEEL_MOBILE_SHIFT_Y = 0;

function wheelCameraPose(camera, aspect, size) {
  const pose =
    state.mode === 'wheel-explore-returning'
      ? state.wheelExplorePose
      : state.wheelPose;
  if (!pose) return;

  let span = pose.span;
  if (size.width < 767) {
    if (span === 1.9) span = 1.2;
    if (span < 0.45) span = 0.45;
  }

  const worldWidth = state.wheelWorldWidth;
  const worldSpan = span * worldWidth;
  const vfov = radians(camera.fov);
  const dist = Math.max(
    0.6 * worldWidth,
    worldSpan / 2 / (Math.tan(vfov / 2) * aspect),
  );
  const target = new Vector3(
    WHEEL_ORIGIN[0] + pose.tx * worldWidth,
    WHEEL_ORIGIN[1] + pose.ty * worldWidth,
    WHEEL_ORIGIN[2] + (pose.tz ?? 0) * worldWidth,
  );
  const theta = radians(THETA_SIGN * pose.theta);
  const phi = radians(pose.phi);
  const position = target
    .clone()
    .add(
      new Vector3(
        dist * Math.sin(theta) * Math.cos(phi),
        dist * Math.sin(phi),
        dist * Math.cos(theta) * Math.cos(phi),
      ),
    );

  camera.position.copy(position);
  camera.lookAt(target);

  camera.near = Math.min(camera.near, dist * 0.05);
  camera.far = Math.max(camera.far, 50 * worldWidth);
  camera.updateProjectionMatrix();

  const mobile = size.width < 767;
  const offsetX = mobile ? 0 : pose.offsetX;
  const isWheelExplore =
    state.mode === 'wheel-explore' ||
    state.mode === 'wheel-explore-returning';
  const mobileShiftY =
    mobile && !isWheelExplore
      ? WHEEL_MOBILE_SHIFT_Y * Math.max(0, Math.min(1, state.wheelIn))
      : 0;
  const offsetY = mobile
    ? 0.18 + mobileShiftY
    : (pose.offsetY ?? 0);
  if (mobile) {
    camera.setViewOffset(
      size.width,
      size.height,
      0,
      -offsetY * size.height,
      size.width,
      size.height,
    );
  } else if (offsetX === 0 && offsetY === 0) {
    camera.clearViewOffset();
  } else {
    camera.setViewOffset(
      size.width,
      size.height,
      -offsetX * size.width,
      -offsetY * size.height,
      size.width,
      size.height,
    );
  }
}

function CameraRig() {
  const size = useThree((store) => store.size);
  const originalNear = useRef(0);
  const originalFar = useRef(0);
  const restored = useRef(false);
  const lastStopId = useRef('');

  useFrame(({ camera }) => {
    if (state.mode === 'explore' || state.mode === 'wheel-explore') return;

    if (state.mode === 'scroll' && !state.wheelActive) {
      Object.assign(state.pose, state.scrollPose);
    }

    const aspect = size.width / size.height;

    if (state.wheelActive || state.mode === 'wheel-explore-returning') {
      if (!restored.current) {
        originalNear.current = camera.near;
        originalFar.current = camera.far;
        restored.current = true;
      }
      camera.clearViewOffset();
      wheelCameraPose(camera, aspect, size);
      if (import.meta.env.DEV && state.wheelStopId !== lastStopId.current) {
        lastStopId.current = state.wheelStopId;
        const span = state.wheelPose.span;
        const worldSpan = span * state.wheelWorldWidth;
        const dist = Math.max(
          0.6 * state.wheelWorldWidth,
          worldSpan / 2 / (Math.tan(radians(camera.fov) / 2) * aspect),
        );
        const projectedShare = 1 / span;
        console.log('WHEEL STOP', state.wheelStopId, {
          span,
          dist,
          projectedShare,
        });
        if (
          state.wheelStopId === 'overview' &&
          (projectedShare < 0.35 || projectedShare > 0.7)
        ) {
          console.error('Wheel overview projection outside expected range', {
            span,
            dist,
            projectedShare,
          });
        }
      }
      return;
    }

    if (state.showroom && state.mode === 'scroll' && !state.wheelActive) {
      if (!restored.current) {
        originalNear.current = camera.near;
        originalFar.current = camera.far;
        restored.current = true;
      }
      const pose = state.showroomPose;
      const { position, target } = poseToCamera(pose);
      const factor = fitFactor(pose.dist, aspect);
      const direction = position
        .sub(target)
        .setLength(pose.dist * CAR_LENGTH * factor);
      camera.position.copy(target).add(direction);
      camera.lookAt(target);
      camera.near = Math.min(camera.near, pose.dist * CAR_LENGTH * 0.05);
      camera.far = Math.max(camera.far, 50 * CAR_LENGTH);
      camera.updateProjectionMatrix();
      camera.clearViewOffset();
      if (pose.offsetY) {
        camera.setViewOffset(
          size.width,
          size.height,
          -(pose.offsetX || 0) * size.width,
          -pose.offsetY * size.height,
          size.width,
          size.height,
        );
      }
      return;
    }

    if (restored.current) {
      camera.near = originalNear.current;
      camera.far = originalFar.current;
      camera.clearViewOffset();
      camera.updateProjectionMatrix();
      restored.current = false;
    }

    const pose = state.pose;
    const { position, target } = poseToCamera(pose);
    const factor = fitFactor(pose.dist, aspect);
    const direction = position
      .sub(target)
      .setLength(pose.dist * CAR_LENGTH * factor);
    camera.position.copy(target).add(direction);
    camera.lookAt(target);

    if (pose.offsetX === 0) {
      camera.clearViewOffset();
    } else {
      camera.setViewOffset(
        size.width,
        size.height,
        -pose.offsetX * size.width,
        0,
        size.width,
        size.height,
      );
    }
  });

  return null;
}

export default CameraRig;
