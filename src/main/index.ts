import "dotenv/config";
import { app, BrowserWindow, ipcMain } from "electron";
import { createMainWindow } from "./window";
import { loadSession, saveSession } from "./session";
import { getRecommendation } from "./recommendation";
import type { SessionState } from "../shared/session";
import type { RecommendationRequest } from "../shared/recommendation";

app.whenReady().then(() => {
  ipcMain.handle("session:save", (_event, session: SessionState) => saveSession(session));
  ipcMain.handle("session:load", () => loadSession());
  ipcMain.handle("recommendation:get", (_event, request: RecommendationRequest) => getRecommendation(request));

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
