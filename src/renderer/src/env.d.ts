/// <reference types="vite/client" />

import type { SessionState } from "../../shared/session";

declare global {
  interface Window {
    api: {
      session: {
        save: (session: SessionState) => Promise<void>;
        load: () => Promise<SessionState | null>;
      };
    };
  }
}
