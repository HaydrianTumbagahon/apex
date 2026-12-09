import { useLayoutEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { Box3, Euler, Matrix4, Quaternion, Vector3 } from 'three';
import { state } from '../state.js';
import { CAR_LENGTH } from '../config.js';

export const WHEEL_MODEL_PATH = '/models/steering-wheel/f1-steering-wheel.glb';
export const WHEEL_WIDTH = 0.3 * CAR_LENGTH;
export const WHEEL_W = WHEEL_WIDTH;
export const WHEEL_ORIGIN = [0, 0.12, 0];
export const ORIENTATION = [0, 0, 0];
export const THETA_SIGN = 1;
export let WHEEL_HEIGHT = WHEEL_WIDTH;
export const wheelGroupRef = { current: null };

let wheelDebugLogged = false;

const axisIndex = (axis) => ({ x: 0, y: 1, z: 2 })[axis];
function readWheelParams() {
  if (!import.meta.env.DEV) return { wheelAxes: null, wheelRot: [0, 0, 0] };
  const params = new URLSearchParams(window.location.search);
  const axes = /^[xyz]{3}$/i.test(params.get('wheelAxes') || '')
    ? (params.get('wheelAxes') || '').toLower()
    : null;
  const rotParts = (params.get('wheelRot') || '').split(',').map(Number);
  const wheelRot =
    rotParts.length === 3 && rotParts.every(Number.isFinite)
      ? rotParts
      : [0, 0, 0];
  return { wheelAxes: axes, wheelRot };
}

function Wheel() {
  const outer = useRef(null);
  const modelRoot = useRef(null);
  const normalized = useRef(false);
  const retryCount = useRef(0);
  const { scene } = useGLTF(WHEEL_MODEL_PATH);

  useLayoutEffect(() => {
    const root = modelRoot.current;
    if (!root) return;
    const outerGroup = outer.current;
    if (outerGroup) wheelGroupRef.current = outerGroup;

    const normalize = () => {
      scene.updateMatrixWorld(true);
      root.updateMatrixWorld(true);
      const rawBounds = new Box3().setFromObject(scene, true);
      const rawSize = rawBounds.getSize(new Vector3());
      const valid =
        Number.isFinite(rawSize.x) &&
        rawSize.x > 0 &&
        rawSize.y > 0 &&
        rawSize.z > 0;
      if (!valid) return false;

      const extents = [rawSize.x, rawSize.y, rawSize.z];
      const ranked = extents
        .map((size, index) => ({ size, index }))
        .sort((a, b) => b.size - a.size);
      const params = readWheelParams();
      const detected = ranked.map((entry) => entry.index);
      const axes =
        params.wheelAxes ||
        detected.map((index) => ['x', 'y', 'z'][index]).join('');
      const sourceWidth = axisIndex(axes[0]);
      const sourceHeight = axisIndex(axes[1]);
      const sourceDepth = axisIndex(axes[2]);
      const widthAxis = new Vector3(
        sourceWidth === 0 ? 1 : 0,
        sourceWidth === 1 ? 1 : 0,
        sourceWidth === 2 ? 1 : 0,
      );
      const heightAxis = new Vector3(
        sourceHeight === 0 ? 1 : 0,
        sourceHeight === 1 ? 1 : 0,
        sourceHeight === 2 ? 1 : 0,
      );
      let depthAxis = new Vector3(
        sourceDepth === 0 ? 1 : 0,
        sourceDepth === 1 ? 1 : 0,
        sourceDepth === 2 ? 1 : 0,
      );
      const axisMatrix = new Matrix4().makeBasis(
        widthAxis,
        heightAxis,
        depthAxis,
      );
      if (axisMatrix.determinant() < 0) {
        depthAxis = depthAxis.clone().negate();
        axisMatrix.makeBasis(widthAxis, heightAxis, depthAxis);
      }

      const axisQuaternion = new Quaternion().setFromRotationMatrix(axisMatrix);
      const extraQuaternion = new Quaternion().setFromEuler(
        new Euler(
          (params.wheelRot[0] * Math.PI) / 180,
          (params.wheelRot[1] * Math.PI) / 180,
          (params.wheelRot[2] * Math.PI) / 180,
          'XYZ',
        ),
      );
      root.quaternion.copy(extraQuaternion).multiply(axisQuaternion);
      root.updateMatrixWorld(true);

      const orientedBounds = new Box3().setFromObject(root, true);
      const orientedSize = orientedBounds.getSize(new Vector3());
      const orientedCenter = orientedBounds.getCenter(new Vector3());
      if (!Number.isFinite(orientedSize.x) || orientedSize.x <= 0) return false;
      let scale = WHEEL_WIDTH / orientedSize.x;
      root.position.set(
        -orientedCenter.x * scale,
        -orientedCenter.y * scale,
        -orientedCenter.z * scale,
      );
      root.scale.setScalar(scale);
      root.updateMatrixWorld(true);

      outerGroup.scale.setScalar(1);
      outerGroup.rotation.set(0, 0, 0);
      outerGroup.updateMatrixWorld(true);
      const worldBounds = new Box3().setFromObject(outerGroup, true);
      const worldSize = worldBounds.getSize(new Vector3());
      if (!Number.isFinite(worldSize.x) || worldSize.x <= 0) return false;
      if (Math.abs(worldSize.x - WHEEL_WIDTH) / WHEEL_WIDTH > 0.02) {
        scale *= WHEEL_WIDTH / worldSize.x;
        root.scale.setScalar(scale);
        root.updateMatrixWorld(true);
        outerGroup.updateMatrixWorld(true);
      }

      outerGroup.updateMatrixWorld(true);
      const verifiedBounds = new Box3().setFromObject(outerGroup, true);
      const verifiedSize = verifiedBounds.getSize(new Vector3());
      state.wheelWorldWidth = verifiedSize.x;
      state.wheelAspect = verifiedSize.y / verifiedSize.x;
      WHEEL_HEIGHT = state.wheelWorldWidth * state.wheelAspect;

      scene.traverse((object) => {
        if (object.isMesh) {
          object.castShadow = true;
          object.frustumCulled = false;
        }
      });

      if (import.meta.env.DEV && !wheelDebugLogged) {
        wheelDebugLogged = true;
        console.group('STEERING WHEEL MODEL DEBUG');
        console.log('raw size', rawSize);
        console.log('detected axes', axes);
        console.log('applied scale', scale);
        console.log('world width', state.wheelWorldWidth);
        console.log('wheel aspect', state.wheelAspect);
        console.log('params', params);
        scene.traverse((object) =>
          console.log(object.name || '(unnamed node)', object.type),
        );
        console.log('final world bounds', verifiedBounds);
        console.groupEnd();
      }
      return true;
    };

    let frame = 0;
    const retryNormalize = () => {
      if (normalize()) {
        normalized.current = true;
        return;
      }
      retryCount.current += 1;
      if (retryCount.current < 60) {
        frame = window.requestAnimationFrame(retryNormalize);
      } else {
        console.error('Steering wheel Box3 remained invalid after 60 frames');
      }
    };
    retryNormalize();
    return () => window.cancelAnimationFrame(frame);
  }, [scene]);

  useFrame(() => {
    const group = outer.current;
    if (!group) return;
    const amount = Math.max(0, Math.min(1, state.wheelIn));
    group.visible = state.wheelActive > 0 && amount > 0.001;
    group.scale.setScalar(0.6 + amount * 0.4);
    group.position.y = WHEEL_ORIGIN[1] - (1 - amount) * 0.04 * WHEEL_WIDTH;
    group.rotation.set(0, 0, 0);
  });

  return (
    <group
      ref={outer}
      position={WHEEL_ORIGIN}
      visible={false}
      onClick={(event) => {
        event.stopPropagation();
        window.dispatchEvent(new CustomEvent('wheel-explore-enter'));
      }}
      onPointerOver={() => {
        if (state.mode === 'scroll') document.body.style.cursor = 'grab';
      }}
      onPointerOut={() => {
        if (state.mode === 'scroll') document.body.style.cursor = 'auto';
      }}
    >
      <group ref={modelRoot}>
        <primitive object={scene} dispose={null} />
      </group>
      <ambientLight intensity={0.45} />
      <directionalLight position={[0, 2.5, 3]} intensity={3} />
      <pointLight position={[-2, 0.5, 2]} intensity={28} distance={8} />
      <pointLight position={[0, 1, -2]} intensity={42} distance={8} />
    </group>
  );
}

export default Wheel;
