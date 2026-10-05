import { useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import { Mesh } from "three";
import { SKULL_MODEL_URL } from "../../gesture/assetPaths";

// human_skull_aligned.glb is already in the shared patient frame (+Y up,
// face +Z, origin on the maxillary occlusal plane — see assetPaths.ts), so
// no position or rotation correction is left to make here. The earlier
// [0, Math.PI, 0] was compensating for the raw asset lying on its back;
// a yaw cannot fix a pitch, which is why the two halves never met.
// SCALE is the scene's stylised 4x and MUST match PatientMouth.tsx's.
const POSITION: [number, number, number] = [0, 0, 0];
const ROTATION: [number, number, number] = [0, 0, 0];
const SCALE = 4;

/**
 * Replaces Cranium.tsx/Maxilla.tsx's primitive sphere/capsule (P8) with a
 * real segmented-skull mesh. The source measures 147.7 x 219.1 x 125.1 mm
 * vertex-to-chin — a real, life-size adult skull that DOES include a
 * mandible in occlusion. The aligned asset drops that mandible (kept as a
 * separate object in patient_head_aligned.blend) so PatientMouth.tsx's open
 * jaw is the only lower jaw in the scene; what remains here is cranium +
 * maxilla, 183 mm from vertex to the maxillary occlusal plane.
 *
 * The z-fighting "_Clearcoat" duplicate the raw asset shipped is gone too —
 * the aligned file carries a single opaque surface — so the runtime filter
 * that used to hide it has been removed.
 *
 * data/patient.ts's bounding spheres were recalibrated against this mesh in
 * its new frame; collision (toolContactState.ts) reads those, not this mesh.
 */
function PatientSkull() {
  const { scene } = useGLTF(SKULL_MODEL_URL);

  const model = useMemo(() => {
    const clone = scene.clone(true);
    clone.traverse((child) => {
      if (!(child instanceof Mesh)) return;
      child.castShadow = true;
      child.receiveShadow = true;
    });
    return clone;
  }, [scene]);

  return <primitive object={model} position={POSITION} rotation={ROTATION} scale={SCALE} />;
}

useGLTF.preload(SKULL_MODEL_URL);

export default PatientSkull;
