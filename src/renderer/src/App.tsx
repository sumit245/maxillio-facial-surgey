import AppShell from "./layout/AppShell";
import PanelFrame from "./layout/PanelFrame";
import SurgicalWorkspaceWindow from "./components/workspace/SurgicalWorkspaceWindow";
import GestureCaptureWindow from "./components/gesture-capture/GestureCaptureWindow";
import ToolPaletteWindow from "./components/tool-palette/ToolPaletteWindow";
import ContextToolbar from "./components/context-toolbar/ContextToolbar";
import StatusBar from "./components/status-bar/StatusBar";
import NotificationStack from "./components/notifications/NotificationStack";
import HandCursorOverlay from "./components/cursor-overlay/HandCursorOverlay";
import { useSessionPersistence } from "./session/useSessionPersistence";

function App() {
  useSessionPersistence();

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
      <HandCursorOverlay />
    </>
  );
}

export default App;
