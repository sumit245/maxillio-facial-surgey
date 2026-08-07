import { create } from "zustand";
import type { CameraStatus } from "../camera/types";
import type { AppNotification, PrecisionLevel } from "../types/status";

export interface CameraApi {
  reset: () => void;
  zoomStep: () => void;
  rotateStep: () => void;
}

interface AppState {
  // Tool selection (tool-specification.md §5/§25: only one active tool)
  selectedToolId: string | null;
  selectTool: (id: string) => void;
  deselectTool: () => void;

  // Precision mode — real, locally-toggleable even without a gesture module
  precisionMode: PrecisionLevel;
  setPrecisionMode: (mode: PrecisionLevel) => void;

  // Recording toggle (Window 3 "Record Session" / status bar "Recording Status")
  recording: boolean;
  toggleRecording: () => void;

  // Live from the Window 4 render loop
  fps: number;
  setFps: (fps: number) => void;

  // Imperative bridge so Window 3 (Context Toolbar) can drive the Window 4
  // camera (zoom/rotate/reset) without either component holding a direct
  // reference to the other. CameraRig registers itself here on mount.
  cameraApi: CameraApi | null;
  setCameraApi: (api: CameraApi | null) => void;

  // Mirrors useCamera()'s state so the status bar can read it without the hook
  cameraStatus: CameraStatus;
  cameraError: string | null;
  setCameraStatus: (status: CameraStatus) => void;
  setCameraError: (error: string | null) => void;

  // Notifications (ui-guidelines.md §20)
  notifications: AppNotification[];
  pushNotification: (message: string, severity?: AppNotification["severity"]) => void;
  dismissNotification: (id: string) => void;

  // Placeholder status-bar values — no gesture/simulation module exists yet.
  // Kept together and clearly named so wiring in real values later is a
  // targeted diff rather than a layout change.
  placeholderStatus: {
    tracking: string;
    gestureLabel: string;
    gestureConfidence: number | null;
    procedureProgress: string;
    latencyMs: number | null;
  };
}

export const useAppStore = create<AppState>((set) => ({
  selectedToolId: null,
  selectTool: (id) => set({ selectedToolId: id }),
  deselectTool: () => set({ selectedToolId: null }),

  precisionMode: "standard",
  setPrecisionMode: (mode) => set({ precisionMode: mode }),

  recording: false,
  toggleRecording: () => set((state) => ({ recording: !state.recording })),

  fps: 0,
  setFps: (fps) => set({ fps }),

  cameraApi: null,
  setCameraApi: (api) => set({ cameraApi: api }),

  cameraStatus: "idle",
  cameraError: null,
  setCameraStatus: (status) => set({ cameraStatus: status }),
  setCameraError: (error) => set({ cameraError: error }),

  notifications: [],
  pushNotification: (message, severity = "info") =>
    set((state) => ({
      notifications: [
        ...state.notifications,
        { id: crypto.randomUUID(), message, severity, createdAt: Date.now() },
      ],
    })),
  dismissNotification: (id) =>
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    })),

  placeholderStatus: {
    tracking: "No gesture module loaded",
    gestureLabel: "—",
    gestureConfidence: null,
    procedureProgress: "No procedure loaded",
    latencyMs: null,
  },
}));
