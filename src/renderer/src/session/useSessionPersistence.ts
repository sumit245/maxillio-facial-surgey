import { useEffect, useRef } from "react";
import { useAppStore } from "../store/appStore";
import type { SessionCameraTransform } from "../../../shared/session";
import type { AnatomicalRegionId } from "../types/patient";

/**
 * Mounted unconditionally in App.tsx (not gated on camera permission, since
 * saved tool/precision/recording state should restore even before a camera
 * is ever granted). Loads any saved session once on mount and restores
 * tool/precision/recording/marks immediately; the camera transform is
 * applied once cameraApi first becomes non-null (it registers async from
 * inside <Canvas>), guarded so it never overwrites later live camera
 * movement.
 */
export function useSessionPersistence(): void {
  const cameraApi = useAppStore((state) => state.cameraApi);
  const restoredCamera = useRef(false);
  const pendingCameraTransform = useRef<SessionCameraTransform | null>(null);

  useEffect(() => {
    // window.api only exists inside a real Electron renderer (exposed by
    // preload's contextBridge) — absent when this page loads directly in a
    // plain browser (e.g. the Vite dev server URL outside Electron).
    if (!window.api?.session) return;

    let cancelled = false;
    window.api.session.load().then((saved) => {
      if (cancelled || !saved) return;
      const store = useAppStore.getState();
      store.setSessionMeta(saved.sessionId, saved.createdAt);
      if (saved.selectedToolId) store.selectTool(saved.selectedToolId);
      store.setPrecisionMode(saved.precisionMode);
      if (saved.recording) store.toggleRecording();
      for (const mark of saved.toolMarks) {
        store.pushToolMark({
          regionId: mark.regionId as AnatomicalRegionId,
          position: mark.position,
          toolId: mark.toolId,
        });
      }
      // Restored before the marks would be looked at, so mark positions
      // (patient-local) land back on the anatomy in the pose they were made
      // in. Sessions saved before the patient could move omit this and
      // correctly stay at identity.
      if (saved.patientTransform) {
        store.rotatePatientBy(saved.patientTransform.rotationY);
        store.translatePatientBy(saved.patientTransform.position);
      }
      pendingCameraTransform.current = saved.camera;
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!cameraApi || restoredCamera.current || !pendingCameraTransform.current) return;
    cameraApi.setTransform(pendingCameraTransform.current.position, pendingCameraTransform.current.target);
    restoredCamera.current = true;
  }, [cameraApi]);
}
