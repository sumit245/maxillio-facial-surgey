import { contextBridge, ipcRenderer } from "electron";
import type { SessionState } from "../shared/session";

const api = {
  session: {
    save: (session: SessionState): Promise<void> => ipcRenderer.invoke("session:save", session),
    load: (): Promise<SessionState | null> => ipcRenderer.invoke("session:load"),
  },
};

contextBridge.exposeInMainWorld("api", api);

export type Api = typeof api;
