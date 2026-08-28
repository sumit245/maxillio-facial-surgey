import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { Color, Group, Mesh, MeshStandardMaterial, Object3D, Quaternion, Vector3 } from "three";
import { useAppStore } from "../store/appStore";
import { INSTRUMENTS_MODEL_URL } from "../gesture/assetPaths";
import { getToolModelSpec } from "./toolModel";
import { deriveToolQuaternion } from "./toolOrientation";
import { animateInstrument } from "./toolAnimation";
import { getToolActionType } from "./toolAction";
import { TOOLS } from "../data/tools";
import type { ToolContactState } from "./toolContactState";

// ui-guidelines.md §8 palette — Active Gesture cyan through to Error red, used
// as a severity ramp across the contact lifecycle. Applied as an EMISSIVE tint
// over the steel rather than as the base colour, so the instrument still reads
// as a metal instrument while signalling state.
const CONTACT_STATE_STYLE: Record<ToolContactState, { color: string; emissiveIntensity: number }> = {
  idle: { color: "#00bcd4", emissiveIntensity: 0.05 },
  approaching: { color: "#00bcd4", emissiveIntensity: 0.12 },
  hovering: { color: "#4caf50", emissiveIntensity: 0.25 },
  contact: { color: "#ffc107", emissiveIntensity: 0.45 },
  operating: { color: "#f44336", emissiveIntensity: 0.7 },
  leaving: { color: "#ffc107", emissiveIntensity: 0.3 },
};

// How fast the action eases in/out, per second. Without this the drill would
// jump to full speed on the exact frame the gesture is recognised.
const ENGAGEMENT_RATE = 6;

const scratchQuaternion = new Quaternion();
const shaftOffset = new Vector3();

/**
 * The instrument the surgeon is holding, rendered from
 * public/models/tools/instruments.glb.
 *
 * Replaces a single capsule that stood in for all 46 tools. Three things
 * changed with it:
 *
 * 1. POSITION IS THE TIP, NOT THE CENTRE. The archetypes are authored
 *    tip-at-origin (tools/generate-instruments.py), so the point
 *    HandToolProjector collision-tests and marks is exactly the point you see
 *    touching tissue. The capsule was centred on that point, leaving half of
 *    it buried inside the anatomy during contact.
 * 2. IT HAS AN ORIENTATION AT ALL. The capsule had no rotation prop, so it
 *    stood perfectly vertical in world space regardless of camera or hand.
 * 3. IT IS DRIVEN IMPERATIVELY. The capsule subscribed to toolProxyPosition
 *    and re-rendered ~60x/sec; this reads the store inside useFrame and writes
 *    to refs, the pattern PatientTransformGroup.tsx documents. React renders
 *    here only when the equipped tool changes.
 */
function SurgicalTools() {
  // The only reactive subscription: which archetype to show. Everything that
  // changes per frame is read via getState() below.
  const selectedToolId = useAppStore((state) => state.selectedToolId);

  const { scene } = useGLTF(INSTRUMENTS_MODEL_URL);
  const { camera } = useThree();

  const groupRef = useRef<Group>(null);
  const engagement = useRef(0);
  const elapsed = useRef(0);

  const spec = useMemo(() => getToolModelSpec(selectedToolId), [selectedToolId]);

  const actionType = useMemo(
    () => getToolActionType(TOOLS.find((t) => t.id === selectedToolId)),
    [selectedToolId],
  );

  // Clone the archetype's node out of the shared GLTF, with its own material
  // instance so tinting this instrument can't bleed into the cached asset —
  // the same precaution PatientMouth.tsx takes.
  const model = useMemo(() => {
    const source = scene.getObjectByName(spec.archetype);
    if (!source) return null;
    const clone = source.clone(true) as Object3D;
    clone.position.set(0, 0, 0);
    clone.traverse((child) => {
      if (!(child instanceof Mesh)) return;
      child.castShadow = true;
      const material = Array.isArray(child.material) ? child.material[0] : child.material;
      if (material instanceof MeshStandardMaterial) child.material = material.clone();
    });
    return clone;
  }, [scene, spec.archetype]);

  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group || !model) return;

    const state = useAppStore.getState();
    const { toolProxyActive, toolProxyPosition, toolContactState, toolProxyOwnerHand } = state;

    group.visible = toolProxyActive && toolProxyPosition !== null;
    if (!group.visible || !toolProxyPosition) {
      engagement.current = 0;
      return;
    }

    elapsed.current += delta;

    // Ease toward/away from the action rather than snapping.
    const target = toolContactState === "operating" ? 1 : 0;
    engagement.current += (target - engagement.current) * Math.min(1, delta * ENGAGEMENT_RATE);

    const landmarks = toolProxyOwnerHand ? state.hands[toolProxyOwnerHand].landmarks : null;
    deriveToolQuaternion(landmarks, camera.quaternion, scratchQuaternion);
    group.quaternion.copy(scratchQuaternion);

    const sink = animateInstrument(model, actionType, engagement.current, elapsed.current);

    // The plunge is along the instrument's own shaft, so it has to be rotated
    // into world space — otherwise the blade would sink along world Y and
    // slide out of the incision whenever the camera was orbited.
    shaftOffset.set(0, sink * spec.scale, 0).applyQuaternion(scratchQuaternion);
    group.position.set(
      toolProxyPosition[0] + shaftOffset.x,
      toolProxyPosition[1] + shaftOffset.y,
      toolProxyPosition[2] + shaftOffset.z,
    );

    const style = CONTACT_STATE_STYLE[toolContactState];
    model.traverse((child) => {
      if (!(child instanceof Mesh)) return;
      const material = Array.isArray(child.material) ? child.material[0] : child.material;
      if (!(material instanceof MeshStandardMaterial)) return;
      material.emissive.set(style.color as unknown as Color);
      material.emissiveIntensity = style.emissiveIntensity;
    });
  });

  if (!model) return null;

  return (
    <group ref={groupRef} visible={false}>
      {/* Uniform — see ToolModelSpec.scale for why lateral must NOT be scaled
          by the tool's width on top of the model's own proportions. */}
      <primitive object={model} scale={spec.scale} />
    </group>
  );
}

useGLTF.preload(INSTRUMENTS_MODEL_URL);

export default SurgicalTools;
