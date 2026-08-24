import { useAppStore } from "../../store/appStore";
import { ANATOMY_REFERENCE_MODELS, findAnatomyReference } from "../../data/anatomyReference";
import styles from "./anatomy-reference.module.css";
import { X } from "lucide-react";

/**
 * Read-only anatomy atlas overlaying Window 4, toggled from Window 3's
 * "Anatomy Reference" button. Not a floating window or modal (design.md's
 * fixed-4-window rule) — it's a layer inside Window 4's own panel body and
 * closes back to the same panel.
 *
 * The Scene underneath stays mounted while this is open: unmounting it
 * would drop the WebGL context and CameraRig's transform, so the surgeon
 * would lose their view every time they glanced at the atlas. The overlay
 * is opaque, so the covered canvas isn't visible either way.
 *
 * The iframe is cross-origin and sandboxed: allow-scripts + allow-same-
 * origin are what the Sketchfab WebGL viewer needs to run at all, and the
 * popup permissions let its own links open — which the main process turns
 * into external-browser opens (window.ts's setWindowOpenHandler), never a
 * navigation of our renderer.
 *
 * Switching models remounts the iframe (keyed on the model id) instead of
 * repointing its src, so the previous viewer doesn't leave a history entry
 * behind in the frame that a stray Back would surface.
 *
 * The offline note sits *behind* the iframe rather than in an error
 * handler: a cross-origin iframe that fails to load renders blank without
 * firing a usable error event, so the message simply shows through.
 */
function AnatomyReferencePanel() {
  const closeReferencePanel = useAppStore((state) => state.closeReferencePanel);
  const referenceModelId = useAppStore((state) => state.referenceModelId);
  const selectReferenceModel = useAppStore((state) => state.selectReferenceModel);
  const model = findAnatomyReference(referenceModelId);

  return (
    <div className={styles.overlay} data-window="anatomy-reference">
      <div className={styles.header}>
        <span className={styles.title}>Anatomy Reference</span>
        <div className={styles.tabs}>
          {ANATOMY_REFERENCE_MODELS.map((entry) => (
            <button
              key={entry.id}
              type="button"
              className={`${styles.tab} ${entry.id === model.id ? styles.tabActive : ""}`}
              title={entry.title}
              onClick={() => selectReferenceModel(entry.id)}
            >
              {entry.shortLabel}
            </button>
          ))}
        </div>
        <button
          type="button"
          className={styles.close}
          title="Close anatomy reference"
          onClick={closeReferencePanel}
        >
          <X size={16} strokeWidth={1.75} />
        </button>
      </div>

      <div className={styles.viewerHost}>
        <p className={styles.offlineNote}>
          Loading the reference viewer. This model streams from Sketchfab and needs an internet
          connection — the surgical workspace itself keeps working offline.
        </p>
        <iframe
          key={model.id}
          className={styles.viewer}
          title={model.title}
          src={model.embedUrl}
          allow="autoplay; fullscreen; xr-spatial-tracking"
          sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
        />
      </div>

      <p className={styles.attribution}>
        <a href={model.attribution.modelUrl} target="_blank" rel="noreferrer nofollow">
          {model.title}
        </a>{" "}
        by{" "}
        <a href={model.attribution.authorUrl} target="_blank" rel="noreferrer nofollow">
          {model.attribution.authorName}
        </a>{" "}
        on{" "}
        <a href="https://sketchfab.com" target="_blank" rel="noreferrer nofollow">
          Sketchfab
        </a>
        . Reference only — this model is not part of the simulation and cannot be operated on.
      </p>
    </div>
  );
}

export default AnatomyReferencePanel;
