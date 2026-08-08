// Shared between main (fs read/write), preload (IPC bridge typing), and
// renderer (building/consuming the payload) — kept self-contained (no
// imports from src/renderer/src) since main/preload and renderer are two
// disjoint TS projects (tsconfig.node.json / tsconfig.web.json).

export type SessionPrecisionLevel = "standard" | "fine" | "microsurgical";

export interface SessionToolMark {
  id: string;
  regionId: string;
  position: [number, number, number];
  toolId: string;
  timestamp: number;
}

export interface SessionCameraTransform {
  position: [number, number, number];
  target: [number, number, number];
}

/** App-managed session snapshot — persisted to userData/session.json (main/session.ts). */
export interface SessionState {
  sessionId: string;
  createdAt: number;
  savedAt: number;
  selectedToolId: string | null;
  precisionMode: SessionPrecisionLevel;
  recording: boolean;
  camera: SessionCameraTransform;
  toolMarks: SessionToolMark[];
}
