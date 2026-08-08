import { PATIENT } from "../../data/patient";

const ENAMEL_COLOR = "#e8e4d8";

/**
 * Renders all 32 teeth (data/generateDentition.ts) as small primitive
 * shapes — one mapped component over PATIENT.teeth, matching ToolMarks.tsx's
 * existing "many procedurally-generated instances, one component" pattern,
 * not 32 individually-authored files (unlike Cranium.tsx/Mandible.tsx,
 * which are for individually-named singular regions). Canine crowns use a
 * cone (pointed), everything else a small box — flipped to point crown-
 * downward for upper (maxilla) teeth vs. crown-upward for lower (mandible)
 * teeth, matching a real bite.
 */
function Dentition() {
  return (
    <group>
      {PATIENT.teeth.map((tooth) => {
        const flip = tooth.boneAttachment === "maxilla" ? Math.PI : 0;
        return (
          <mesh
            key={tooth.id}
            position={tooth.position}
            rotation={[flip, tooth.orientation[1], tooth.orientation[2]]}
            castShadow
            receiveShadow
          >
            {tooth.crownGeometry.shape === "cone" ? (
              <coneGeometry args={[tooth.crownGeometry.width / 2, tooth.crownGeometry.height, 8]} />
            ) : (
              <boxGeometry
                args={[tooth.crownGeometry.width, tooth.crownGeometry.height, tooth.crownGeometry.width]}
              />
            )}
            <meshStandardMaterial color={ENAMEL_COLOR} roughness={0.35} metalness={0.05} />
          </mesh>
        );
      })}
    </group>
  );
}

export default Dentition;
