import { contextBridge, ipcRenderer } from "electron";
import type { SessionState } from "../shared/session";
import type { RecommendationRequest, RecommendationResult } from "../shared/recommendation";

const api = {
  session: {
    save: (session: SessionState): Promise<void> => ipcRenderer.invoke("session:save", session),
    load: (): Promise<SessionState | null> => ipcRenderer.invoke("session:load"),
  },
  recommendation: {
    get: (request: RecommendationRequest): Promise<RecommendationResult> =>
      ipcRenderer.invoke("recommendation:get", request),
  },
};

contextBridge.exposeInMainWorld("api", api);

export type Api = typeof api;
