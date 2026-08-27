/// <reference types="vite/client" />

import type { SessionState } from "../../shared/session";
import type { RecommendationRequest, RecommendationResult } from "../../shared/recommendation";

declare global {
  interface Window {
    api: {
      session: {
        save: (session: SessionState) => Promise<void>;
        load: () => Promise<SessionState | null>;
      };
      recommendation: {
        get: (request: RecommendationRequest) => Promise<RecommendationResult>;
      };
    };
  }
}
