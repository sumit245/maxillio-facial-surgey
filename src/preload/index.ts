import { contextBridge } from "electron";

// No IPC surface is exposed yet. This is a placeholder so future features
// (e.g. saving a snapshot to disk) can add a typed API here without
// restructuring the preload/main boundary.
const api = {};

contextBridge.exposeInMainWorld("api", api);
