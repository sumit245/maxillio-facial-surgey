import AppShell from "./layout/AppShell";
import PanelFrame from "./layout/PanelFrame";

function App() {
  return (
    <AppShell
      gestureCapture={
        <PanelFrame title="Window 1 — Live Gesture Capture">
          <p style={{ padding: "var(--space-3)" }}>Camera feed lands in M4.</p>
        </PanelFrame>
      }
      toolPalette={
        <PanelFrame title="Window 2 — Tool Palette">
          <p style={{ padding: "var(--space-3)" }}>Tool cards land in M5.</p>
        </PanelFrame>
      }
      contextToolbar={
        <PanelFrame title="Window 3 — Context Toolbar">
          <p style={{ padding: "var(--space-3)" }}>Toolbar actions land in M6.</p>
        </PanelFrame>
      }
      workspace={
        <PanelFrame title="Window 4 — Surgery Simulation" variant="workspace">
          <p style={{ padding: "var(--space-3)" }}>3D scene lands in M3.</p>
        </PanelFrame>
      }
      statusBar={
        <PanelFrame>
          <p style={{ padding: "0 var(--space-3)" }}>Status bar lands in M7.</p>
        </PanelFrame>
      }
    />
  );
}

export default App;
