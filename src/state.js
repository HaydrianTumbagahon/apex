import { useSyncExternalStore } from 'react';
import { shots } from './data/shots.js';
import { shotToPose } from './scene/rigMath.js';

const storeKey = Symbol.for('apex.mode-store');
const store =
  globalThis[storeKey] ??
  (globalThis[storeKey] = {
    state: null,
    subscribers: new Set(),
  });

if (!store.state) {
  const heroShot = shots.find((shot) => shot.id === 'hero');
  store.state = {
    lightLevel: 0,
    measure: 0,
    carModelId: 'red-bull-racing',
    carDrive: 0,
    wheelIn: 0,
    wheelActive: 0,
    wheelBackdrop: 0,
    wheelPose: {
      theta: 0,
      phi: 0,
      span: 1.9,
      tx: 0,
      ty: 0,
      tz: 0,
      offsetX: 0.17,
      offsetY: 0,
    },
    wheelExplorePose: null,
    showroom: 0,
    showroomPose: {
      theta: 270,
      phi: 3,
      dist: 0.97,
      tx: 0,
      ty: -0.1,
      tz: 0,
      offsetX: 0,
      offsetY: 0.22,
    },
    wheelWorldWidth: 3,
    wheelAspect: 0.57,
    wheelStopId: 'overview',
    modelReady: false,
    partNames: [],
    pose: { theta: 270, phi: 6, dist: 1.0, tx: 0, ty: 0.06, tz: 0, offsetX: 0 },
    scrollPose: shotToPose(heroShot),
    mode: 'intro',
    setMode(mode) {
      store.state.mode = mode;
      store.subscribers.forEach((subscriber) => subscriber());
    },
    setCarModelId(id) {
      store.state.carModelId = id;
      store.subscribers.forEach((subscriber) => subscriber());
    },
  };
}

export const state = store.state;

export function subscribe(subscriber) {
  store.subscribers.add(subscriber);
  return () => store.subscribers.delete(subscriber);
}

export function useMode() {
  return useSyncExternalStore(
    subscribe,
    () => state.mode,
    () => state.mode,
  );
}

export function useCarModelId() {
  return useSyncExternalStore(
    subscribe,
    () => state.carModelId,
    () => state.carModelId,
  );
}
