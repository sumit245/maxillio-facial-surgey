import { useRef, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group } from "three";
import { useAppStore } from "../../store/appStore";

interface PatientTransformGroupProps {
  children: ReactNode;
}

/**
 * Applies appStore.patientTransform to everything that belongs to the
 * patient — the anatomy meshes AND the tool marks left on them, so marks
 * stay glued to the tissue they were cut into rather than hanging in world
 * space where the patient used to be.
 *
 * Driven imperatively from useFrame rather than by subscribing to
 * patientTransform as a prop: rotating the patient would otherwise re-render
 * this subtree on every frame of the gesture. Nothing in the app subscribes
 * to patientTransform reactively — HandToolProjector also reads it via
 * getState() — so hand-driven repositioning costs zero React renders.
 *
 * Deliberately rotation + translation only, never scale: HandToolProjector
 * inverts this transform with a quaternion conjugate to test the tool tip
 * against PATIENT's bounding spheres, which is only valid for a rigid
 * transform. Adding scale here would silently break every collision test.
 */
function PatientTransformGroup({ children }: PatientTransformGroupProps) {
  const groupRef = useRef<Group>(null);

  useFrame(() => {
    const group = groupRef.current;
    if (!group) return;
    const { rotationY, position } = useAppStore.getState().patientTransform;
    group.rotation.y = rotationY;
    group.position.set(position[0], position[1], position[2]);
  });

  return <group ref={groupRef}>{children}</group>;
}

export default PatientTransformGroup;
