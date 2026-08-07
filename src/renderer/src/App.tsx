import AppShell from "./layout/AppShell";
import PanelFrame from "./layout/PanelFrame";
import SurgicalWorkspaceWindow from "./components/workspace/SurgicalWorkspaceWindow";
import GestureCaptureWindow from "./components/gesture-capture/GestureCaptureWindow";
import ToolPaletteWindow from "./components/tool-palette/ToolPaletteWindow";
import ContextToolbar from "./components/context-toolbar/ContextToolbar";

function App() {
  return (
    <AppShell
      gestureCapture={<GestureCaptureWindow />}
      toolPalette={<ToolPaletteWindow />}
      contextToolbar={<ContextToolbar />}
      workspace={<SurgicalWorkspaceWindow />}
      statusBar={
        <PanelFrame>
          <p style={{ padding: "0 var(--space-3)" }}>Status bar lands in M7.</p>
        </PanelFrame>
      }
    />
  );
}

export default App;
