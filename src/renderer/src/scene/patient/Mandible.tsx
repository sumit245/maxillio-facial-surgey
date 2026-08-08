const RAMUS_COLOR = "#8a8a8a";
const RAMUS_POSITIONS: Array<[number, number, number]> = [
  [-0.28, -0.03, 0.11],
  [0.28, -0.03, 0.11],
];
// Tilts the ramus cylinders' top end backward (toward -Z, where the TMJ
// sits, more central/posterior under the Cranium) rather than standing
// straight up — a small refinement over a plain vertical cylinder.
const RAMUS_TILT_X = -0.35;

/**
 * A half-torus jaw curve (rotated into a roughly horizontal U, the
 * classic viewed-from-above mandible silhouette) plus two tapered "ramus"
 * cylinders angling up and back from each jaw corner toward where the
 * Temporomandibular Joint would sit — a refinement over the original
 * plain half-torus for a more defined jaw silhouette. Still one region
 * (id: "mandible" in data/patient.ts) — the rami are a visual detail, not
 * a separate anatomical object. Positioned forward/below the Cranium so
 * it reads as a distinct jaw rather than being swallowed by it. Tuned
 * visually against a running render, not derived from real anatomy
 * measurements.
 */
function Mandible() {
  return (
    <group>
      <mesh position={[0, -0.15, 0.18]} rotation={[-Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <torusGeometry args={[0.3, 0.1, 12, 24, Math.PI]} />
        <meshStandardMaterial color={RAMUS_COLOR} roughness={0.6} metalness={0.05} />
      </mesh>
      {RAMUS_POSITIONS.map((position) => (
        <mesh key={position.join(",")} position={position} rotation={[RAMUS_TILT_X, 0, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.035, 0.05, 0.22, 10]} />
          <meshStandardMaterial color={RAMUS_COLOR} roughness={0.6} metalness={0.05} />
        </mesh>
      ))}
    </group>
  );
}

export default Mandible;
