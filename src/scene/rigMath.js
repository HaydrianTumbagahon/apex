import { Vector3 } from 'three';
import { CAR_LENGTH } from '../config.js';

const radians = (degrees) => (degrees * Math.PI) / 180;
const degrees = (radiansValue) => (radiansValue * 180) / Math.PI;

export function fitFactor(dist, aspect) {
  const k = Math.max(1, 16 / 9 / aspect);
  const w = Math.min(1, Math.max(0, (dist - 0.4) / 0.6));
  return Math.sqrt(k) + (k - Math.sqrt(k)) * w;
}

export function unfitDist(distance, aspect) {
  let dist = distance;
  for (let iteration = 0; iteration < 3; iteration += 1) {
    dist = distance / fitFactor(dist, aspect);
  }
  return dist;
}

export function shotToWheelPose(shot, aspect, fov = 35) {
  const [tx, ty, tz = 0] = shot.target;
  let span = shot.span;
  if (window.innerWidth < 767) {
    if (span === 1.9) span = 1.2;
    if (span < 0.45) span = 0.45;
  }
  const vfov = radians(fov);
  const dist = Math.max(0.6, span / 2 / (Math.tan(vfov / 2) * aspect));

  return {
    theta: shot.theta,
    phi: shot.phi,
    span,
    dist,
    tx,
    ty,
    tz,
    offsetX: window.innerWidth < 767 ? 0 : shot.offsetX,
    offsetY: window.innerWidth < 767 ? 0.18 : (shot.offsetY ?? 0),
  };
}

export function shotToPose(shot) {
  const [tx, ty, tz] = shot.target;

  return {
    theta: shot.theta,
    phi: shot.phi,
    dist: shot.dist,
    tx,
    ty,
    tz,
    offsetX: shot.offsetX,
  };
}

export function poseToCamera(pose) {
  const target = new Vector3(pose.tx, pose.ty, pose.tz).multiplyScalar(
    CAR_LENGTH,
  );
  const theta = radians(pose.theta);
  const phi = radians(pose.phi);
  const distance = pose.dist * CAR_LENGTH;
  const position = target
    .clone()
    .add(
      new Vector3(
        distance * Math.cos(phi) * Math.cos(theta),
        distance * Math.sin(phi),
        distance * Math.cos(phi) * Math.sin(theta),
      ),
    );

  return { position, target };
}

export function cameraToPose(position, target) {
  const direction = position.clone().sub(target);
  const horizontalDistance = Math.hypot(direction.x, direction.z);
  const theta = (degrees(Math.atan2(direction.z, direction.x)) + 360) % 360;

  return {
    theta,
    phi: degrees(Math.atan2(direction.y, horizontalDistance)),
    dist: direction.length() / CAR_LENGTH,
    tx: target.x / CAR_LENGTH,
    ty: target.y / CAR_LENGTH,
    tz: target.z / CAR_LENGTH,
    offsetX: 0,
  };
}
