import { app } from "electron";
import { join } from "node:path";
import { readFile, writeFile } from "node:fs/promises";
import type { SessionState } from "../shared/session";

function sessionFilePath(): string {
  return join(app.getPath("userData"), "session.json");
}

export async function saveSession(session: SessionState): Promise<void> {
  await writeFile(sessionFilePath(), JSON.stringify(session), "utf-8");
}

export async function loadSession(): Promise<SessionState | null> {
  try {
    const raw = await readFile(sessionFilePath(), "utf-8");
    return JSON.parse(raw) as SessionState;
  } catch {
    return null;
  }
}
