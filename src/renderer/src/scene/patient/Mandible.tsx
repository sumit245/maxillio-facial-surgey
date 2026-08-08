/**
 * A half-torus jaw curve, rotated into a roughly horizontal U (the
 * classic viewed-from-above mandible silhouette) and positioned forward/
 * below the cranium so it reads as a distinct jaw rather than being
 * swallowed by it. A first-pass approximation, tuned visually against a
 * running render — not derived from real anatomy measurements.
 */
function Mandible() {
  return (
    <mesh position={[0, -0.15, 0.18]} rotation={[-Math.PI / 2, 0, 0]} castShadow receiveShadow>
      <torusGeometry args={[0.3, 0.1, 12, 24, Math.PI]} />
      <meshStandardMaterial color="#8a8a8a" roughness={0.6} metalness={0.05} />
    </mesh>
  );
}

export default Mandible;
