import { useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import { Mesh } from "three";
import { SKULL_MODEL_URL } from "../../gesture/assetPaths";

const POSITION: [number, number, number] = [0, -0.03, 0];
const SCALE = 4;
// This asset is modelled facing -Z; the mouth asset faces +Z. Determined by
// measuring each mesh's actual vertices, not by eye: the skull's underside
// narrows to a 21mm tooth arch at -Z and broadens to a 97mm cranial base at
// +Z, while the mouth's dental arch narrows toward +Z. Without this the two
// halves of the face point in opposite directions. Rotating the skull (not
// the mouth) is what puts the face toward +Z, where CameraRig's default
// camera sits — the surgeon looks into the mouth, as they should.
const ROTATION: [number, number, number] = [0, Math.PI, 0];
// The source ships the skull twice: an opaque mesh and a coincident
// "_Clearcoat" copy with alphaMode BLEND. Two surfaces at identical depth
// z-fight, which is the black speckling that made the bone look diseased.
// The clearcoat adds nothing here, so only the opaque copy is drawn.
const ZFIGHTING_MATERIAL_SUFFIX = "_Clearcoat";

/**
 * Replaces Cranium.tsx/Maxilla.tsx's primitive sphere/capsule (P8) with a
 * real segmented-skull mesh (assets_maxila/human_skull.glb, optimized into
 * public/models/patient/). data/patient.ts's cranium/maxilla bounding
 * spheres are untouched — collision (toolContactState.ts) reads those, not
 * this mesh, so swapping the visual doesn't touch interaction logic.
 * The source file measures 147.7 x 125.1 x 219.1 mm — a real adult skull
 * without a mandible, life-size in metres — so SCALE 4 is the scene's
 * stylised 4x, and every other constant here is derived from that known
 * real-world size rather than eyeballed (see ROTATION / PatientMouth.tsx).
 */
function PatientSkull() {
  const { scene } = useGLTF(SKULL_MODEL_URL);

  const model = useMemo(() => {
    const clone = scene.clone(true);
    clone.traverse((child) => {
      if (!(child instanceof Mesh)) return;
      const material = Array.isArray(child.material) ? child.material[0] : child.material;
      if (material?.name?.endsWith(ZFIGHTING_MATERIAL_SUFFIX)) {
        child.visible = false;
        return;
      }
      child.castShadow = true;
      child.receiveShadow = true;
    });
    return clone;
  }, [scene]);

  return <primitive object={model} position={POSITION} rotation={ROTATION} scale={SCALE} />;
}

useGLTF.preload(SKULL_MODEL_URL);

export default PatientSkull;
