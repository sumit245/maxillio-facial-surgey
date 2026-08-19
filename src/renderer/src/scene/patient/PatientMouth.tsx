import { useEffect, useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import { Color, Mesh, MeshStandardMaterial } from "three";
import { MOUTH_MODEL_URL } from "../../gesture/assetPaths";
import { useAppStore } from "../../store/appStore";

const POSITION: [number, number, number] = [0, 0.09, 0.33];
const SCALE = 2.2;

// ui-guidelines.md §8's Warning color — same "something is actively
// happening here" convention the old Lips.tsx ring used for retraction.
const RETRACTED_COLOR = new Color("#ffc107");
const RETRACTED_INTENSITY = 0.4;

/**
 * Adds gum/oral-cavity soft-tissue detail (assets_maxila/human_mouth_
 * detailed.glb, optimized into public/models/patient/) that the primitive
 * scene never had. The source file separates mouth/teeth/wet as three
 * named nodes; all three now render — Dentition.tsx's 32 primitive
 * tooth boxes/cones are gone, so this "teeth_1" node is the only teeth
 * left. This source file isn't at the same real-world scale as the
 * skull's (a Sketchfab display asset, not a to-scale scan) so it gets its
 * own scale factor rather than PatientSkull.tsx's 4x — position/scale
 * here are tuned visually against a running render to sit inside the
 * skull's jaw opening.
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
