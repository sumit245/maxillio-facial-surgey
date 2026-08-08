/**
 * patient-model-specification.md §5 — the upper jaw, bridging the
 * Cranium's front-lower surface and the Mandible's upper edge, forming
 * the floor of the nasal cavity / roof of the mouth and the attachment
 * point for the upper teeth arch (data/generateDentition.ts). A capsule
 * rotated to run front-to-back (its long axis along Z) rather than
 * Cranium's up-down default, so it reads as a bridging structure rather
 * than a second free-floating ball. Position/size tuned visually against
 * a running render, not derived from real anatomy measurements.
 */
function Maxilla() {
  return (
    <mesh position={[0, 0.06, 0.28]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
      <capsuleGeometry args={[0.13, 0.14, 6, 12]} />
      <meshStandardMaterial color="#8a8a8a" roughness={0.6} metalness={0.05} />
    </mesh>
  );
}

export default Maxilla;
