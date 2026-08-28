import { useEffect, useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import { Color, Mesh, MeshStandardMaterial } from "three";
import { MOUTH_MODEL_URL } from "../../gesture/assetPaths";
import { useAppStore } from "../../store/appStore";

// The 0.4247x down-scale, -5.17 deg pitch and seating that used to live
// here are now baked into human_mouth_detailed_aligned.glb, which shares
// the skull's frame (see assetPaths.ts). Nothing is left to correct at
// runtime; SCALE is only the scene's stylised 4x and MUST match
// PatientSkull.tsx's, or the two halves desynchronise again.
const POSITION: [number, number, number] = [0, 0, 0];
const SCALE = 4;

// ui-guidelines.md §8's Warning color — same "something is actively
// happening here" convention the old Lips.tsx ring used for retraction.
const RETRACTED_COLOR = new Color("#ffc107");
const RETRACTED_INTENSITY = 0.4;

/**
 * Adds gum/oral-cavity soft-tissue detail that the primitive scene never
 * had, and — since PatientSkull.tsx's asset had its own mandible removed —
 * supplies the patient's lower jaw. The source file separates mouth/teeth/
 * wet as three named nodes; all three now render, so this "teeth" node is
 * the only dentition left.
 *
 * The source is a Sketchfab display asset, ~2.35x life size, so it was
 * co-registered to the skull in Blender rather than eyeballed: its
 * maxillary occlusal plane was fitted (PCA) and pitched -5.17 deg to match
 * the skull's, scaled 0.4247 so its 151.5mm upper arch matches the skull's
 * real 64.3mm one, and seated so both occlusal planes coincide. Residual
 * median gap between the two occlusal surfaces is 0.2mm over 322 arch
 * cells. Its jaw is modelled open, which is what makes the oral cavity
 * reachable for intraoral work.
 *
 * Also takes over Lips.tsx's retraction color feedback (P9's off-hand
 * retraction — appStore.retractedRegions.lips, set by HandToolProjector.
 * tsx) now that Lips.tsx's ring is gone: tints the "mouth" material's
 * emissive instead of a separate ring mesh. Materials are cloned per
 * instance (useGLTF caches and shares its GLTF result) so tinting here
 * can't leak into a would-be second PatientMouth instance. The tint runs
 * in an effect over the already-built `model`, rather than caching the
 * material in a ref during useMemo — mutating refs during render isn't
 * allowed (react-hooks/refs).
 */
function PatientMouth() {
  const { scene } = useGLTF(MOUTH_MODEL_URL);
  const retracted = useAppStore((state) => state.retractedRegions.lips ?? false);

  const model = useMemo(() => {
    const clone = scene.clone(true);
    clone.traverse((child) => {
      if (!(child instanceof Mesh)) return;
      child.castShadow = true;
      child.receiveShadow = true;
      const material = Array.isArray(child.material) ? child.material[0] : child.material;
      if (material instanceof MeshStandardMaterial) child.material = material.clone();
    });
    return clone;
  }, [scene]);

  useEffect(() => {
    model.traverse((child) => {
      if (!(child instanceof Mesh)) return;
      const material = Array.isArray(child.material) ? child.material[0] : child.material;
      if (!(material instanceof MeshStandardMaterial) || material.name !== "mouth") return;
      material.emissive = retracted ? RETRACTED_COLOR : new Color(0x000000);
      material.emissiveIntensity = retracted ? RETRACTED_INTENSITY : 0;
    });
  }, [model, retracted]);

  return <primitive object={model} position={POSITION} scale={SCALE} />;
}

useGLTF.preload(MOUTH_MODEL_URL);

export default PatientMouth;
