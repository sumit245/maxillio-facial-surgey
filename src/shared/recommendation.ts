// Shared between main (Anthropic call), preload (IPC bridge typing), and
// renderer (request building / result rendering) — kept self-contained (no
// imports from src/renderer/src), same reasoning as shared/session.ts.

/** patient-model-specification.md §18 "Pathology Module" — the 8 supported
 * conditions, verbatim. */
export type ConditionType =
  | "impacted-tooth"
  | "bone-loss"
  | "fracture"
  | "tumor"
  | "cyst"
  | "infection"
  | "missing-tooth"
  | "implant-failure";

export type ConditionSeverity = "mild" | "moderate" | "severe";

/** The candidate-procedure catalog the renderer already owns (PROCEDURES) —
 * sent on every request so main never needs its own hardcoded copy and
 * stays fully data-driven (CLAUDE.md principle #4). */
export interface RecommendationCandidateProcedure {
  id: string;
  name: string;
  description: string;
}

export interface RecommendationRequest {
  condition: ConditionType;
  severity?: ConditionSeverity;
  toothId?: string;
  regionId?: string;
  notes?: string;
  candidateProcedures: RecommendationCandidateProcedure[];
}

/** Discriminant lets the renderer distinguish a real AI answer from every
 * flavor of "the AI path didn't happen" so it can show an offline-fallback
 * note per the feature's fallback requirement. */
export type RecommendationResult =
  | { status: "ai"; procedureId: string; rationale: string }
  | { status: "no-api-key" }
  | { status: "error"; message: string };
