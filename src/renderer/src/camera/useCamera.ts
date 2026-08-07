import { useCallback, useEffect, useRef, useState } from "react";
import { useAppStore } from "../store/appStore";
import type { CameraStatus } from "./types";

export interface UseCameraResult {
  stream: MediaStream | null;
  status: CameraStatus;
  error: string | null;
  requestCamera: () => void;
  stopCamera: () => void;
}

const DEFAULT_CONSTRAINTS: MediaStreamConstraints = { video: true, audio: false };

/**
 * Wraps getUserMedia and exposes the raw MediaStream (not a bound <video>
 * element) — a MediaStream can feed multiple consumers at once, so a future
 * gesture-recognition module can read frames from the same stream this
 * hook exposes without Window 1 needing to change.
 */
export function useCamera(constraints: MediaStreamConstraints = DEFAULT_CONSTRAINTS): UseCameraResult {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [status, setStatus] = useState<CameraStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const setGlobalStatus = useAppStore((state) => state.setCameraStatus);
  const setGlobalError = useAppStore((state) => state.setCameraError);

  const applyStatus = useCallback(
    (next: CameraStatus, message: string | null) => {
      setStatus(next);
      setError(message);
      setGlobalStatus(next);
      setGlobalError(message);
    },
    [setGlobalStatus, setGlobalError],
  );

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setStream(null);
    applyStatus("idle", null);
  }, [applyStatus]);

  const requestCamera = useCallback(() => {
    if (!navigator.mediaDevices?.getUserMedia) {
      applyStatus("unavailable", "Camera API not available in this environment.");
      return;
    }

    applyStatus("requesting", null);

    navigator.mediaDevices
      .getUserMedia(constraints)
      .then((mediaStream) => {
        streamRef.current = mediaStream;
        setStream(mediaStream);
        applyStatus("active", null);
      })
      .catch((err: DOMException) => {
        const next: CameraStatus =
          err.name === "NotAllowedError" || err.name === "PermissionDeniedError"
            ? "denied"
            : err.name === "NotFoundError" || err.name === "OverconstrainedError"
              ? "unavailable"
              : "error";
        applyStatus(next, err.message || "Unable to access camera.");
      });
  }, [constraints, applyStatus]);

  useEffect(() => {
    // Kicking off getUserMedia on mount and synchronously marking status as
    // "requesting" before the async permission prompt resolves is the
    // correct pattern here, not an effect smell.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    requestCamera();
    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
    // Intentionally mount-once: requestCamera is re-created when
    // `constraints` changes identity, but auto-requesting on every such
    // change isn't desired here — retries are user-triggered instead.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { stream, status, error, requestCamera, stopCamera };
}
