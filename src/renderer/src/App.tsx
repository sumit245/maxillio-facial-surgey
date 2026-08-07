import { useEffect } from "react";
import AppShell from "./layout/AppShell";
import PanelFrame from "./layout/PanelFrame";
import SurgicalWorkspaceWindow from "./components/workspace/SurgicalWorkspaceWindow";
import GestureCaptureWindow from "./components/gesture-capture/GestureCaptureWindow";
import ToolPaletteWindow from "./components/tool-palette/ToolPaletteWindow";
import ContextToolbar from "./components/context-toolbar/ContextToolbar";
import StatusBar from "./components/status-bar/StatusBar";
import NotificationStack from "./components/notifications/NotificationStack";
import { useHandLandmarker } from "./gesture/useHandLandmarker";

function App() {
  // TEMPORARY (N1 verification only) — remove once N2 wires useHandLandmarker
  // into the real tracking loop instead.
  const { landmarker, loading, error } = useHandLandmarker();
  useEffect(() => {
    if (landmarker) console.info("[N1] HandLandmarker loaded successfully", landmarker);
    if (error) console.error("[N1] HandLandmarker failed to load:", error);
  }, [landmarker, error]);
  void loading;

  return (
    <>
      <AppShell
        gestureCapture={<GestureCaptureWindow />}
        toolPalette={<ToolPaletteWindow />}
        contextToolbar={<ContextToolbar />}
        workspace={<SurgicalWorkspaceWindow />}
        statusBar={
          <PanelFrame>
            <StatusBar />
          </PanelFrame>
        }
      />
      <NotificationStack />
    </>
  );
}

export default App;
