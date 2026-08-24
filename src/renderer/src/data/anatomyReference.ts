/**
 * External anatomy reference models shown in Window 4's reference overlay
 * (AnatomyReferencePanel.tsx).
 *
 * These are *reference only* — a Sketchfab embed is a sealed cross-origin
 * viewer, so its geometry is unreachable from our code: no raycasting, no
 * tool collision, no cutting. Anything the simulation must actually
 * interact with has to be a real .glb under public/models/patient/ loaded
 * through PatientRoot.tsx.
 *
 * `attribution` is not decorative — the Sketchfab embed terms require the
 * model title, author, and source to stay visible alongside the viewer, so
 * AnatomyReferencePanel.tsx always renders it.
 */
export interface AnatomyReferenceModel {
  id: string;
  /** Model title as published. */
  title: string;
  /** Tab label — the header strip is too narrow for full published titles. */
  shortLabel: string;
  attribution: {
    authorName: string;
    authorUrl: string;
    modelUrl: string;
  };
  /** Sketchfab /embed URL, query params included. */
  embedUrl: string;
}

const EMBED_PARAMS = new URLSearchParams({
  ui_theme: "dark",
  autostart: "0",
  autospin: "0",
  // Preload is off so an unopened overlay costs nothing; the viewer only
  // fetches geometry once the surgeon actually opens the panel.
  preload: "0",
}).toString();

export const ANATOMY_REFERENCE_MODELS: AnatomyReferenceModel[] = [
  {
    id: "oro-facial-anatomy",
    title: "Oro-facial anatomy (animated)",
    shortLabel: "Oro-facial",
    attribution: {
      authorName: "Ebers",
      authorUrl: "https://sketchfab.com/Ebers",
      modelUrl:
        "https://sketchfab.com/3d-models/oro-facial-anatomy-animated-11d687b08cd94937831430cccb9a6870",
    },
    embedUrl: `https://sketchfab.com/models/11d687b08cd94937831430cccb9a6870/embed?${EMBED_PARAMS}`,
  },
  {
    id: "tooth-cross-section",
    title: "Tooth cross-section",
    shortLabel: "Tooth",
    attribution: {
      authorName: "Ebers",
      authorUrl: "https://sketchfab.com/Ebers",
      modelUrl: "https://sketchfab.com/3d-models/tooth-cross-section-9cc281349c314cc4859e26af238f9cd5",
    },
    embedUrl: `https://sketchfab.com/models/9cc281349c314cc4859e26af238f9cd5/embed?${EMBED_PARAMS}`,
  },
];

export function findAnatomyReference(id: string): AnatomyReferenceModel {
  return ANATOMY_REFERENCE_MODELS.find((model) => model.id === id) ?? DEFAULT_ANATOMY_REFERENCE;
}

export const DEFAULT_ANATOMY_REFERENCE = ANATOMY_REFERENCE_MODELS[0];
