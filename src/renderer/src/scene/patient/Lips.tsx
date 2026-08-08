/**
 * A genuine ring around the mouth opening — torusGeometry with a real
 * hole, not squashed flat into a solid blob. Matches Orbicularis Oris's
 * real sphincter-muscle shape (patient-model-specification.md §5.1/§9),
 * positioned so the opening sits over the Maxilla/Mandible boundary. No
 * rotation needed — a torus's default orientation already lies in the
 * XY-plane, facing the camera. P9 wires this region's `retracted` state
 * (appStore.retractedRegions) into a material tint change; static here.
 */
function Lips() {
  return (
    <mesh position={[0, 0.02, 0.37]} castShadow receiveShadow>
      <torusGeometry args={[0.08, 0.025, 10, 20]} />
      <meshStandardMaterial color="#9a8070" roughness={0.5} metalness={0.05} />
    </mesh>
  );
}

export default Lips;
