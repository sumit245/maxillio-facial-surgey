import type { ConditionType } from "../../../shared/recommendation";

export interface ConditionTreatmentFallback {
  procedureId: string;
  rationale: string;
}

/**
 * Static rule-based fallback for TreatmentRecommendationPanel — used when
 * window.api is absent, main reports "no-api-key", or the IPC call errors.
 * One entry per patient-model-specification.md §18 condition; every
 * procedureId references a real entry in data/procedures.ts (5 of the 8
 * were added alongside this table specifically to cover the gap — see
 * procedures.ts's comment block for the full mapping).
 *
 * Deliberately not shared with src/main/recommendation.ts: the AI call is
 * grounded solely by the full procedure catalog passed over IPC, not by a
 * hint that would anchor it toward reproducing this static answer.
 */
export const CONDITION_TREATMENT_FALLBACK: Record<ConditionType, ConditionTreatmentFallback> = {
  "impacted-tooth": {
    procedureId: "wisdom-tooth-extraction",
    rationale: "Impacted teeth are standardly managed with surgical extraction via flap elevation and sectioning.",
  },
  "bone-loss": {
    procedureId: "bone-grafting",
    rationale: "Alveolar bone loss is addressed with graft augmentation to restore ridge volume before further treatment.",
  },
  fracture: {
    procedureId: "fracture-repair",
    rationale: "Jaw fractures are treated with open reduction and internal fixation to restore occlusion and stability.",
  },
  tumor: {
    procedureId: "tumor-excision",
    rationale: "Oral tumors require surgical excision with margin control, followed by pathology review.",
  },
  cyst: {
    procedureId: "cyst-enucleation",
    rationale: "Cysts are treated by complete enucleation of the lesion and its lining to prevent recurrence.",
  },
  infection: {
    procedureId: "infection-drainage",
    rationale: "Active odontogenic infection is managed with incision, drainage, and irrigation to control spread.",
  },
  "missing-tooth": {
    procedureId: "dental-implant",
    rationale: "A missing tooth is restored with a titanium implant fixture to support a prosthetic crown.",
  },
  "implant-failure": {
    procedureId: "implant-revision",
    rationale: "A failed implant requires removal, peri-implant debridement, and replacement.",
  },
};
