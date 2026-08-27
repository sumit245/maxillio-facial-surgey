import type { ConditionType, ConditionSeverity } from "../../../shared/recommendation";

/**
 * patient-model-specification.md §5.1 "Facial Features" (added this round
 * after reviewing real anatomical reference models — see that section's
 * provenance note): maxilla and lips were already spec-named and missing;
 * eyes/ears/nose are a visual-completeness extrapolation, not literally
 * named anywhere else in the spec.
 */
export type AnatomicalRegionId =
  | "cranium"
  | "maxilla"
  | "mandible"
  | "left-eye"
  | "right-eye"
  | "left-ear"
  | "right-ear"
  | "nose"
  | "lips"
  | ToothId;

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
  /** interaction-model.md §29's "tissue retraction with one hand while
   * operating with the other" (P9) — true only for "lips" this round. No
   * soft-tissue mesh exists to deform, so retraction is a visual/material
   * flag (appStore.retractedRegions), not geometry movement. */
  retractable?: boolean;
}

/** patient-model-specification.md §8 Dentition — "Each tooth is an
 * independent object," deliberately its own type rather than shoehorned
 * onto AnatomicalRegion: 32 small, densely-packed, richly-fielded objects
 * don't fit a type built for a handful of large regions. */
export type ToothType = "Incisor" | "Canine" | "Premolar" | "Molar" | "Third Molar";

/** Loose alias, matching types/tool.ts's existing `ToolId = string`
 * precedent — teeth are always accessed via `PATIENT.teeth.find(...)`,
 * not typed directly at call sites, so an exhaustive 32-member literal
 * union would be a large, low-value type-safety surface. */
export type ToothId = string;

export interface Tooth {
  id: ToothId;
  /** §8's "Tooth Number" — FDI two-digit notation, "11".."48". */
  fdiNumber: string;
  name: string;
  type: ToothType;
  position: [number, number, number];
  /** Euler radians, matching Mandible.tsx's `rotation` prop convention —
   * yaw only (the arch curve's tangent angle at this tooth's position). */
  orientation: [number, number, number];
  boneAttachment: "maxilla" | "mandible";
  crownGeometry: { shape: "cone" | "cusped-block"; height: number; width: number };
  /** Data only, not rendered — roots are subgingival, invisible in any
   * normal closed-mouth view; rendering them adds real complexity for no
   * visible payoff this round. */
  rootGeometry: { count: 1 | 2 | 3; length: number; width: number };
  /** Populated as a real uniform default ("healthy"/"none") rather than
   * left optional — cheap and honest for a baseline training patient. */
  periodontalState: "healthy";
  mobility: "none";
  selectable: boolean;
  /** Mirrors `position`, not separately authored — exists purely so
   * HandToolProjector's nearest-region loop can iterate regions and teeth
   * uniformly, reading id/name/boundingSphere/selectable off either. */
  boundingSphere: { center: [number, number, number]; radius: number };
  /** Reserved for §19's Implant Module, which doesn't exist yet — matches
   * types/tool.ts's existing precedent for not-yet-load-bearing fields. */
  metadata?: { implantStatus?: "natural" | "implant" | "missing" };
}

/** patient-model-specification.md §18 "Pathology Module" — a flagged
 * condition on this patient, optionally linked to a specific tooth or
 * anatomical region. Drives TreatmentRecommendationPanel's pre-fill and
 * the request context sent to the recommendation IPC call. */
export interface PatientCondition {
  id: string;
  type: ConditionType;
  toothId?: ToothId;
  regionId?: AnatomicalRegionId;
  severity?: ConditionSeverity;
  notes?: string;
}

/** data-model.md §8 Patient entity — UserID/ProcedureID omitted, no
 * user/procedure system exists yet. */
export interface Patient {
  patientId: string;
  name: string;
  /** Tags this placeholder geometry's revision. */
  anatomyVersion: string;
  regions: AnatomicalRegion[];
  teeth: Tooth[];
  conditions: PatientCondition[];
}

export interface ToolMark {
  id: string;
  regionId: AnatomicalRegionId;
  position: [number, number, number];
  toolId: string;
  timestamp: number;
}
