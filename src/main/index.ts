import { app, BrowserWindow, ipcMain } from "electron";
import { createMainWindow } from "./window";
import { loadSession, saveSession } from "./session";
import type { SessionState } from "../shared/session";

app.whenReady().then(() => {
  ipcMain.handle("session:save", (_event, session: SessionState) => saveSession(session));
  ipcMain.handle("session:load", () => loadSession());

  createMainWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
