/**
 * A cone projecting forward from the Nasal Bone position (patient-model-
 * specification.md §5.1) — front-center, below eye level, above the
 * Maxilla/lip line. A cone's directional taper reads as "nose-shaped" in
 * a way a sphere doesn't. Position/size tuned visually against a running
 * render.
 */
function Nose() {
  return (
    <mesh position={[0, 0.18, 0.45]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
      <coneGeometry args={[0.045, 0.1, 12]} />
      <meshStandardMaterial color="#9a8070" roughness={0.65} metalness={0.05} />
    </mesh>
  );
}

export default Nose;
