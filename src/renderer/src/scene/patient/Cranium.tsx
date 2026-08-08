/**
 * A scaled sphere rather than a perfect ball, for an ovoid skull
 * silhouette. Position/scale match data/patient.ts's cranium bounding
 * sphere (loosely — the mesh's true extent varies slightly with the
 * non-uniform scale, the bounding sphere is a deliberate simplification).
 */
function Cranium() {
  return (
    <mesh position={[0, 0.32, -0.02]} scale={[1, 0.92, 1.15]} castShadow receiveShadow>
      <sphereGeometry args={[0.38, 24, 16]} />
      <meshStandardMaterial color="#8a8a8a" roughness={0.6} metalness={0.05} />
    </mesh>
  );
}

export default Cranium;
