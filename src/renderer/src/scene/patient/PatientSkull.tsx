import { useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import { Mesh } from "three";
import { SKULL_MODEL_URL } from "../../gesture/assetPaths";

const POSITION: [number, number, number] = [0, -0.03, 0];
const SCALE = 4;

/**
 * Replaces Cranium.tsx/Maxilla.tsx's primitive sphere/capsule (P8) with a
 * real segmented-skull mesh (assets_maxila/human_skull.glb, optimized into
 * public/models/patient/). data/patient.ts's cranium/maxilla bounding
 * spheres are untouched — collision (toolContactState.ts) reads those, not
 * this mesh, so swapping the visual doesn't touch interaction logic.
 * Position/scale are tuned visually against a running render (the source
 * file is real-world-scale meters; this scene's stylized head runs ~4x
 * life-size), same "not derived from real measurements" honesty as the
 * primitives it replaces.
 */
function PatientSkull() {
  const { scene } = useGLTF(SKULL_MODEL_URL);

  const model = useMemo(() => {
    const clone = scene.clone(true);
    clone.traverse((child) => {
      if (child instanceof Mesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    return clone;
  }, [scene]);

  return <primitive object={model} position={POSITION} scale={SCALE} />;
}

useGLTF.preload(SKULL_MODEL_URL);

export default PatientSkull;
