/**
 * A sphere set into the orbit (the recessed socket formed by the Frontal,
 * Zygomatic, and Lacrimal bones — patient-model-specification.md §5.1) —
 * positioned so it sits partially inside the Cranium sphere's silhouette
 * rather than perched on its outer surface, matching real orbital
 * geometry. Position/size tuned visually against a running render.
 */
function LeftEye() {
  return (
    <mesh position={[-0.15, 0.38, 0.36]} castShadow receiveShadow>
      <sphereGeometry args={[0.055, 16, 12]} />
      <meshStandardMaterial color="#c9c9c0" roughness={0.3} metalness={0.1} />
    </mesh>
  );
}

export default LeftEye;
