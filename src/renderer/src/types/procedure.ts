export type ProcedureId = string;

/** data-model.md §7 Procedure Entity. */
export type ProcedureDifficulty = "beginner" | "intermediate" | "advanced";

export type ProcedureStatus = "available" | "unavailable";

export interface Procedure {
  id: ProcedureId;
  name: string;
  description: string;
  category: string;
  difficulty: ProcedureDifficulty;
  estimatedDuration: number; // minutes
  version: string;
  status: ProcedureStatus;

  // Not part of data-model.md's Procedure entity directly — links this
  // Procedure to the existing data-driven Tool list (tool-specification.md
  // §29 "Procedure Compatibility": each tool specifies which procedures
  // it's valid for; this is the inverse view, driven from the procedure
  // side for the Procedure tab's recommendation list).
  recommendedToolIds: string[];
}
