import { useState } from "react";
import { X, Stethoscope } from "lucide-react";
import { useAppStore } from "../../store/appStore";
import { PATIENT } from "../../data/patient";
import { PROCEDURES } from "../../data/procedures";
import { CONDITION_TREATMENT_FALLBACK } from "../../data/conditionTreatmentFallback";
import type { ConditionType, RecommendationResult } from "../../../../shared/recommendation";
import styles from "./treatment-recommendation.module.css";

const CONDITION_OPTIONS: { value: ConditionType; label: string }[] = [
  { value: "impacted-tooth", label: "Impacted Tooth" },
  { value: "bone-loss", label: "Bone Loss" },
  { value: "fracture", label: "Fracture" },
  { value: "tumor", label: "Tumor" },
  { value: "cyst", label: "Cyst" },
  { value: "infection", label: "Infection" },
  { value: "missing-tooth", label: "Missing Tooth" },
  { value: "implant-failure", label: "Implant Failure" },
];

/**
 * Treatment recommendation overlay on Window 4, toggled from Window 3 —
 * same pattern as AnatomyReferencePanel.tsx (opaque overlay, Scene stays
 * mounted underneath, closes back to the same panel).
 *
 * Pre-fills from PATIENT.conditions[0] if present. Fetching is explicit
 * (button click), not automatic on condition change — this hits a real,
 * billed Anthropic API call, so firing it on every dropdown selection
 * would be wasteful and surprising.
 */
function TreatmentRecommendationPanel() {
  const closeTreatmentPanel = useAppStore((state) => state.closeTreatmentPanel);
  const selectProcedure = useAppStore((state) => state.selectProcedure);
  const pushNotification = useAppStore((state) => state.pushNotification);

  const defaultCondition = PATIENT.conditions[0]?.type ?? CONDITION_OPTIONS[0].value;
  const [condition, setCondition] = useState<ConditionType>(defaultCondition);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<RecommendationResult | null>(null);

  const usedFallback = result !== null && result.status !== "ai";
  const matchedProcedure =
    result?.status === "ai"
      ? PROCEDURES.find((p) => p.id === result.procedureId)
      : usedFallback
        ? PROCEDURES.find((p) => p.id === CONDITION_TREATMENT_FALLBACK[condition].procedureId)
        : undefined;
  const rationale =
    result?.status === "ai" ? result.rationale : usedFallback ? CONDITION_TREATMENT_FALLBACK[condition].rationale : null;

  const handleGetRecommendation = async () => {
    setLoading(true);
    setResult(null);
    const matchingCondition = PATIENT.conditions.find((c) => c.type === condition);

    if (!window.api?.recommendation) {
      // Not running inside Electron (e.g. plain browser dev view) — same
      // guard precedent as useSessionPersistence.ts / GlobalActions.tsx's
      // onSaveSnapshot.
      setResult({ status: "no-api-key" });
      setLoading(false);
      return;
    }

    try {
      const response = await window.api.recommendation.get({
        condition,
        severity: matchingCondition?.severity,
        toothId: matchingCondition?.toothId,
        regionId: matchingCondition?.regionId,
        notes: matchingCondition?.notes,
        candidateProcedures: PROCEDURES.map((p) => ({ id: p.id, name: p.name, description: p.description })),
      });
      setResult(response);
    } catch {
      setResult({ status: "error", message: "Failed to reach the recommendation service" });
    } finally {
      setLoading(false);
    }
  };

  const handleUseProcedure = () => {
    if (!matchedProcedure) return;
    selectProcedure(matchedProcedure.id);
    pushNotification(`Procedure Selected: ${matchedProcedure.name}`, "success");
    closeTreatmentPanel();
  };

  return (
    <div className={styles.overlay} data-window="treatment-recommendation">
      <div className={styles.header}>
        <span className={styles.title}>
          <Stethoscope size={16} strokeWidth={1.75} />
          Treatment Recommendation
        </span>
        <button type="button" className={styles.close} title="Close" onClick={closeTreatmentPanel}>
          <X size={16} strokeWidth={1.75} />
        </button>
      </div>

      <div className={styles.body}>
        <label className={styles.fieldLabel} htmlFor="condition-select">
          Condition
        </label>
        <select
          id="condition-select"
          className={styles.select}
          value={condition}
          onChange={(e) => {
            setCondition(e.target.value as ConditionType);
            setResult(null);
          }}
        >
          {CONDITION_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        <button type="button" className={styles.fetchButton} onClick={handleGetRecommendation} disabled={loading}>
          {loading ? "Getting Recommendation…" : "Get Recommendation"}
        </button>

        {result?.status === "error" ? <p className={styles.errorNote}>{result.message}</p> : null}

        {matchedProcedure ? (
          <div className={styles.resultCard}>
            {usedFallback ? (
              <p className={styles.offlineNote}>
                Offline fallback — using a built-in recommendation, not a live AI response.
              </p>
            ) : null}
            <span className={styles.resultName}>{matchedProcedure.name}</span>
            <span className={styles.resultMeta}>
              {matchedProcedure.difficulty} · ~{matchedProcedure.estimatedDuration} min
            </span>
            <p className={styles.rationale}>{rationale}</p>
            <button type="button" className={styles.useButton} onClick={handleUseProcedure}>
              Use this Procedure
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default TreatmentRecommendationPanel;
