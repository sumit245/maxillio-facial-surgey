export type AnatomicalRegionId = "cranium" | "mandible";

/**
 * simulation-engine.md §9 Scene Object shape — only fields this milestone
 * populates. Collision Model here is a bounding sphere in patient-local
 * (== world, since PatientRoot has no rotation/offset) space, the same
 * simplification HandToolProjector.tsx already used for the whole
 * placeholder before this milestone.
 */
export interface AnatomicalRegion {
  id: AnatomicalRegionId;
  name: string;
  boundingSphere: { center: [number, number, number]; radius: number };
  /** Reserved — no picker wired to it yet. */
  selectable: boolean;
}

/** data-model.md §8 Patient entity — UserID/ProcedureID omitted, no
 * user/procedure system exists yet. */
export interface Patient {
  patientId: string;
  name: string;
  /** Tags this placeholder geometry's revision. */
  anatomyVersion: string;
  regions: AnatomicalRegion[];
}

export interface ToolMark {
  id: string;
  regionId: AnatomicalRegionId;
  position: [number, number, number];
  toolId: string;
  timestamp: number;
}
