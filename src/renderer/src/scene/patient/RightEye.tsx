/**
 * Mirror of LeftEye.tsx across X — see that file's comment for the
 * orbital-socket placement rationale.
 */
function RightEye() {
  return (
    <mesh position={[0.15, 0.38, 0.36]} castShadow receiveShadow>
      <sphereGeometry args={[0.055, 16, 12]} />
      <meshStandardMaterial color="#c9c9c0" roughness={0.3} metalness={0.1} />
    </mesh>
  );
}

export default RightEye;
