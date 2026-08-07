import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./theme/global.css";

if (import.meta.env.DEV) {
  // Dev-only: lets the gesture pipeline's store state be inspected/driven
  // from devtools without a real camera (e.g. `window.__appStore.getState()`).
  import("./store/appStore").then(({ useAppStore }) => {
    (window as unknown as { __appStore: typeof useAppStore }).__appStore = useAppStore;
  });
}

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
