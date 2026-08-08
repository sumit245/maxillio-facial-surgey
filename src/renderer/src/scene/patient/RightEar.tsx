/**
 * Mirror of LeftEar.tsx across X — see that file's comment for the
 * Temporal-Bone-height placement rationale.
 */
function RightEar() {
  return (
    <mesh position={[0.36, 0.28, -0.02]} scale={[0.4, 1, 1.2]} castShadow receiveShadow>
      <sphereGeometry args={[0.07, 16, 12]} />
      <meshStandardMaterial color="#9a8070" roughness={0.65} metalness={0.05} />
    </mesh>
  );
}

export default RightEar;
