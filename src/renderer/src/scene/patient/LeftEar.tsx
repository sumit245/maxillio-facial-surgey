/**
 * A flattened sphere on the Cranium's lateral surface, at the Temporal
 * Bone's real attachment height (roughly midway between eye height and
 * mouth height — patient-model-specification.md §5.1). Scaled thin along
 * the outward axis so it reads as a shell rather than a ball. Position/
 * size tuned visually against a running render.
 */
function LeftEar() {
  return (
    <mesh position={[-0.36, 0.28, -0.02]} scale={[0.4, 1, 1.2]} castShadow receiveShadow>
      <sphereGeometry args={[0.07, 16, 12]} />
      <meshStandardMaterial color="#9a8070" roughness={0.65} metalness={0.05} />
    </mesh>
  );
}

export default LeftEar;
