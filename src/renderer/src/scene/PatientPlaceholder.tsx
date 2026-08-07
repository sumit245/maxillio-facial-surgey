/**
 * Stand-in for the future Patient scene-graph node
 * (simulation-engine.md §7 / patient-model-specification.md §3). A single
 * primitive roughly at head scale/position — no real anatomy asset exists
 * yet. Named and positioned so it can be swapped for the real Patient
 * subtree later without touching the rest of Scene.tsx.
 */
function PatientPlaceholder() {
  return (
    <group position={[0, 0, 0]}>
      <mesh castShadow receiveShadow>
        <capsuleGeometry args={[0.55, 0.7, 8, 16]} />
        <meshStandardMaterial color="#8a8a8a" roughness={0.6} metalness={0.05} />
      </mesh>
    </group>
  );
}

export default PatientPlaceholder;
