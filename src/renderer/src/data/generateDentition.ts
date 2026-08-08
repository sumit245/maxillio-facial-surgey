import type { Tooth, ToothType } from "../types/patient";

const FDI_TYPE_BY_POSITION: Record<number, ToothType> = {
  1: "Incisor",
  2: "Incisor",
  3: "Canine",
  4: "Premolar",
  5: "Premolar",
  6: "Molar",
  7: "Molar",
  8: "Third Molar",
};

const POSITION_LABEL: Record<number, string> = {
  1: "Central Incisor",
  2: "Lateral Incisor",
  3: "Canine",
  4: "First Premolar",
  5: "Second Premolar",
  6: "First Molar",
  7: "Second Molar",
  8: "Third Molar",
};

// Approximate relative proportions (world units, matching this project's
// scale where Cranium/Mandible span ~0.3-0.4 radius) — not to-scale real
// tooth measurements.
const CROWN_SIZE: Record<ToothType, { height: number; width: number }> = {
  Incisor: { height: 0.035, width: 0.02 },
  Canine: { height: 0.04, width: 0.022 },
  Premolar: { height: 0.032, width: 0.026 },
  Molar: { height: 0.03, width: 0.032 },
  "Third Molar": { height: 0.028, width: 0.03 },
};

const ROOT_COUNT: Record<ToothType, 1 | 2 | 3> = {
  Incisor: 1,
  Canine: 1,
  Premolar: 1,
  Molar: 2,
  "Third Molar": 3,
};

interface ArchConfig {
  frontZ: number;
  depth: number;
  radius: number;
  biteY: number;
}

// Independently-authored dental-arch curves (a simple parametric U-shape,
// not derived from Mandible.tsx's torus geometry — reusing that mesh's
// exact rotated-torus math would need replicating a rotation matrix by
// hand, a real error risk for 32 downstream positions; this curve is
// visually tuned against P8's rendered result instead) — tuned so lower
// teeth sit just above the Mandible torus and upper teeth just below the
// new Maxilla region (see data/patient.ts).
const LOWER_ARCH: ArchConfig = { frontZ: 0.35, depth: 0.28, radius: 0.28, biteY: -0.08 };
const UPPER_ARCH: ArchConfig = { frontZ: 0.33, depth: 0.26, radius: 0.26, biteY: 0.02 };

function archPosition(
  arch: ArchConfig,
  side: 1 | -1,
  positionIndex: number,
): { point: [number, number, number]; yaw: number } {
  // positionIndex 1 (central incisor, near midline) .. 8 (third molar, far
  // side) maps to a quarter-circle parameter t, signed by which side of
  // the midline this quadrant is on.
  const t = ((positionIndex - 0.5) / 8) * (Math.PI / 2) * side;
  const x = arch.radius * Math.sin(t);
  const z = arch.frontZ - arch.depth * (1 - Math.cos(t));
  return { point: [x, arch.biteY, z], yaw: t };
}

interface QuadrantConfig {
  quadrant: 1 | 2 | 3 | 4;
  side: 1 | -1;
  arch: ArchConfig;
  attachment: "maxilla" | "mandible";
  label: string;
}

// FDI notation: quadrant 1/4 = patient's right, 2/3 = patient's left;
// 1/2 = upper (Maxilla), 3/4 = lower (Mandible). Patient's right is
// mapped to negative world X here — a definite, self-consistent
// convention for this primitive model, not derived from a specific real
// measurement or camera-facing assumption.
const QUADRANTS: QuadrantConfig[] = [
  { quadrant: 1, side: -1, arch: UPPER_ARCH, attachment: "maxilla", label: "Upper Right" },
  { quadrant: 2, side: 1, arch: UPPER_ARCH, attachment: "maxilla", label: "Upper Left" },
  { quadrant: 3, side: 1, arch: LOWER_ARCH, attachment: "mandible", label: "Lower Left" },
  { quadrant: 4, side: -1, arch: LOWER_ARCH, attachment: "mandible", label: "Lower Right" },
];

/**
 * patient-model-specification.md §8 — 32 teeth, FDI-numbered. Procedural,
 * not a hand-authored literal (unlike data/tools.ts's 34-item literal —
 * the right precedent for 34 genuinely heterogeneous objects, the wrong
 * one for 32 objects following a regular mathematical arrangement along a
 * dental arch).
 */
export function generateDentition(): Tooth[] {
  const teeth: Tooth[] = [];

  for (const { quadrant, side, arch, attachment, label } of QUADRANTS) {
    for (let position = 1; position <= 8; position++) {
      const type = FDI_TYPE_BY_POSITION[position];
      const crown = CROWN_SIZE[type];
      const { point, yaw } = archPosition(arch, side, position);
      const boundingRadius = Math.max(crown.height, crown.width) * 0.6;

      teeth.push({
        id: `tooth-${quadrant}${position}`,
        fdiNumber: `${quadrant}${position}`,
        name: `${label} ${POSITION_LABEL[position]}`,
        type,
        position: point,
        orientation: [0, yaw, 0],
        boneAttachment: attachment,
        crownGeometry: {
          shape: type === "Canine" ? "cone" : "cusped-block",
          height: crown.height,
          width: crown.width,
        },
        rootGeometry: { count: ROOT_COUNT[type], length: crown.height * 1.5, width: crown.width * 0.6 },
        periodontalState: "healthy",
        mobility: "none",
        selectable: true,
        boundingSphere: { center: point, radius: boundingRadius },
      });
    }
  }

  return teeth;
}
