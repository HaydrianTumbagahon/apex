import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { Box3, Vector3 } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import gsap from 'gsap';
import { CAR_LENGTH, MODEL_PATH, MODEL_YAW } from '../config.js';
import { carModels } from '../data/carModels.js';
import { enterExplore } from './Explore.jsx';
import { state, useCarModelId } from '../state.js';

let partsLogged = false;
let referenceBounds = null;

function traverseAndPrepare(scene) {
  const shouldLogParts = !partsLogged;
  const partNames = [];
  if (shouldLogParts) console.group('MODEL PARTS');
  scene.traverse((object) => {
    if (!object.isMesh) return;

    object.castShadow = true;
    const meshName = object.name || '(unnamed)';
    const materialName = Array.isArray(object.material)
      ? object.material
          .map((material) => material.name || '(unnamed)')
          .join(', ')
      : object.material?.name || '(unnamed)';
    partNames.push(`${meshName} · ${materialName}`);
    if (shouldLogParts) console.log(`${meshName}: ${materialName}`);
  });
  if (shouldLogParts) {
    console.groupEnd();
    partsLogged = true;
  }
  state.partNames = partNames;
  state.modelReady = true;
}

function Car() {
  const outer = useRef(null);
  const modelRoot = useRef(null);
  const homePosition = useRef({ x: 0, y: 0, z: 0 });
  const previousModelId = useRef(state.carModelId);
  const swapTimeline = useRef(null);
  const swapPending = useRef(false);
  const carModelId = useCarModelId();
  const { scene: defaultScene } = useGLTF(MODEL_PATH);
  const [activeScene, setActiveScene] = useState(defaultScene);

  useEffect(() => {
    if (previousModelId.current !== carModelId) {
      previousModelId.current = carModelId;
      swapPending.current = true;

      if (outer.current) {
        swapTimeline.current?.kill();
        swapTimeline.current = gsap.timeline({
          onComplete: () => {
            if (outer.current) outer.current.visible = true;
          },
        });
        swapTimeline.current
          .set(outer.current, { visible: false })
          .set(outer.current, { visible: true }, 0.04)
          .set(outer.current, { visible: false }, 0.10)
          .set(outer.current, { visible: true }, 0.14)
          .set(outer.current, { visible: false }, 0.26)
          .set(outer.current, { visible: true }, 0.31)
          .set(outer.current, { visible: false }, 0.36)
          .set(outer.current, { visible: true }, 0.41)
          .to(outer.current.rotation, {
            y: MODEL_YAW - 0.18,
            duration: 0.12,
            ease: 'power3.inOut',
          }, 0)
          .to(outer.current.rotation, {
            y: MODEL_YAW,
            duration: 0.38,
            ease: 'power2.out',
          }, 0.20);
      }
    }

    if (carModelId === 'red-bull-racing') {
      setActiveScene(defaultScene);
      return undefined;
    }

    const selected = carModels.find((car) => car.id === carModelId);
    if (!selected) return undefined;

    let cancelled = false;
    const loader = new GLTFLoader();
    loader.loadAsync(selected.model).then((gltf) => {
      if (!cancelled) setActiveScene(gltf.scene);
    }).catch((error) => {
      console.error(`Could not load car model ${selected.model}`, error);
    });

    return () => {
      cancelled = true;
    };
  }, [carModelId, defaultScene]);

  useLayoutEffect(() => {
    const group = outer.current;
    const root = modelRoot.current;
    if (!group || !root) return;

    const selected = carModels.find((car) => car.id === carModelId);
    const isDefault = carModelId === 'red-bull-racing';

    if (isDefault) {
      root.scale.setScalar(1);
      root.position.set(0, 0, 0);
      root.rotation.set(0, 0, 0);
      group.scale.setScalar(1);

      group.updateMatrixWorld(true);
      let box = new Box3().setFromObject(group);
      const size = box.getSize(new Vector3());
      group.scale.setScalar(CAR_LENGTH / Math.max(size.x, size.z));

      group.updateMatrixWorld(true);
      box = new Box3().setFromObject(group);
      const center = box.getCenter(new Vector3());
      group.position.x -= center.x;
      group.position.z -= center.z;
      group.position.y -= box.min.y;
      homePosition.current = {
        x: group.position.x,
        y: group.position.y,
        z: group.position.z,
      };

      box = new Box3().setFromObject(group);
      referenceBounds = {
        horizontal: CAR_LENGTH,
        centerX: 0,
        centerZ: 0,
        minY: 0,
        box,
      };
    } else if (selected && referenceBounds) {
      const fit = selected.fit ?? {
        scale: 1,
        rotationY: 0,
        offsetX: 0,
        offsetY: 0,
        offsetZ: 0,
      };

      group.scale.setScalar(1);
      group.position.set(
        homePosition.current.x,
        homePosition.current.y,
        homePosition.current.z,
      );
      root.scale.setScalar(1);
      root.position.set(0, 0, 0);
      root.rotation.set(0, fit.rotationY, 0);
      root.updateMatrixWorld(true);

      let box = new Box3().setFromObject(root);
      const size = box.getSize(new Vector3());
      const longestHorizontal = Math.max(size.x, size.z);
      if (Number.isFinite(longestHorizontal) && longestHorizontal > 0) {
        root.scale.setScalar((referenceBounds.horizontal / longestHorizontal) * fit.scale);
        root.updateMatrixWorld(true);

        box = new Box3().setFromObject(root);
        const center = box.getCenter(new Vector3());
        root.position.x -= center.x - referenceBounds.centerX;
        root.position.z -= center.z - referenceBounds.centerZ;
        root.updateMatrixWorld(true);

        box = new Box3().setFromObject(root);
        root.position.y += referenceBounds.minY - box.min.y;
        root.position.x += fit.offsetX;
        root.position.y += fit.offsetY;
        root.position.z += fit.offsetZ;
      }
    }

    traverseAndPrepare(activeScene);

    if (swapPending.current) {
      swapPending.current = false;
      swapTimeline.current?.kill();
      swapTimeline.current = gsap.timeline({
        onComplete: () => {
          if (outer.current) outer.current.visible = true;
        },
      });
      swapTimeline.current
        .set(outer.current, { visible: false })
        .set(outer.current.rotation, { y: MODEL_YAW + 0.18 })
        .set(outer.current, { visible: true }, 0.04)
        .set(outer.current, { visible: false }, 0.10)
        .set(outer.current, { visible: true }, 0.14)
        .set(outer.current, { visible: false }, 0.26)
        .set(outer.current, { visible: true }, 0.31)
        .set(outer.current, { visible: false }, 0.36)
        .set(outer.current, { visible: true }, 0.41)
        .to(outer.current.rotation, {
          y: MODEL_YAW,
          duration: 0.38,
          ease: 'power2.out',
        }, 0.20);
    }
  }, [activeScene, carModelId]);

  useEffect(() => () => swapTimeline.current?.kill(), []);

  useFrame(() => {
    const group = outer.current;
    if (!group) return;

    const inExplore = state.mode === 'explore';
    const drive = inExplore ? 0 : state.carDrive;
    const distance = drive * CAR_LENGTH * 6;
    group.position.x = homePosition.current.x + Math.cos(MODEL_YAW) * distance;
    group.position.z = homePosition.current.z - Math.sin(MODEL_YAW) * distance;
    group.position.y = homePosition.current.y;
    group.visible = inExplore || drive < 1;
  });

  return (
    <group
      ref={outer}
      rotation-y={MODEL_YAW}
      onClick={(event) => {
        event.stopPropagation();
        enterExplore();
      }}
      onPointerOver={() => {
        if (state.mode === 'scroll') document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        if (state.mode === 'scroll') document.body.style.cursor = 'auto';
      }}
    >
      <group ref={modelRoot}>
        <primitive object={activeScene} />
      </group>
    </group>
  );
}

useGLTF.preload(MODEL_PATH);

export default Car;
