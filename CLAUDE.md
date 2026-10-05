# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository status

A working application exists — Phase 1 (MVP Foundation) is complete and Phase 2 is partial, per [roadmap.md](roadmap.md). The 14 specification documents below describe the *full* product vision; much of it is still aspiration. Check what is actually implemented before assuming a described feature exists. [PRD.md](PRD.md) has a per-requirement status table and an explicit limitations list.

### Commands

```bash
npm run dev        # electron-vite dev — launches the Electron app
npm run build      # production build
npm run typecheck  # tsc --noEmit, both tsconfig projects
npm run lint       # eslint
```

**There is no test suite and no test framework** (no `test` script, no vitest/jest). Do not invent a test command. Verification today is `typecheck` + `lint` + manual checking in the running app; for pure modules, a throwaway `npx tsx` script is the established pattern. Note that such a script must live inside the repo to resolve `three` and other deps.

### Stack

Electron 43 · React 19 · TypeScript · three.js 0.185 via @react-three/fiber + drei · zustand 5 · MediaPipe Tasks Vision 0.10.17 · Anthropic SDK (main process only)

### Codebase map

```
src/main/        Electron main — window, session file I/O, AI recommendation
src/preload/     contextBridge (window.api)
src/shared/      types shared across main/preload/renderer (separate tsconfig projects)
src/renderer/src/
  camera/        getUserMedia lifecycle
  gesture/       landmarks → mirror → bucket → classify → lifecycle → screen points
  interaction/   context hit-testing, intent resolution, dwell, dispatch
  scene/         three.js — camera rig, lights, instruments, projection, patient/
  components/    the four windows + cursor overlay, notifications, status bar
  data/          tools, procedures, patient anatomy, anatomy reference (data-driven)
  store/         single zustand store
tools/           generate-instruments.py (Blender, headless)
```

## What this project is

A gesture-controlled maxillofacial surgery simulation MVP: a surgeon performs virtual oral/maxillofacial surgery using hand gestures (captured via camera) instead of mouse/keyboard, inside a 3D surgical workspace. It's a precision HCI research platform, not a game — determinism, low latency, and anatomical correctness matter more than visual flash. See [synposis.md](synposis.md) for full vision/goals.

## Conventions that are load-bearing

Breaking any of these causes bugs that are hard to trace back to their cause.

**Per-frame work is imperative, never React state.** Anything that updates every frame (tool position, patient transform, instrument animation) is read inside `useFrame` via `useAppStore.getState()` and written to refs — not subscribed to and re-rendered. Subscribing to a per-frame store field re-renders that subtree 60×/sec. `PatientTransformGroup.tsx` and `SurgicalTools.tsx` document the pattern.

**eslint-plugin-react-hooks v7 is strict.** It forbids mutating refs during render (a `useMemo` body counts as render) and mutating values returned from a hook. Both will fail lint. Derive inside an effect instead.

**`gesture/mirrorDetections.ts` is atomic.** It flips landmark `x` *and* swaps the Left/Right handedness label together. MediaPipe determines handedness assuming mirrored input, and `classifyGesture`'s `thumbSideScore` is a signed cross product. Applying one flip without the other inverts palm detection. Never mirror pixels upstream as well.

**Collision size and render size are different things.** `scene/toolGeometry.ts` is the collision radius (read by `HandToolProjector`). `scene/toolModel.ts` is the render scale. Changing the former retunes interaction behaviour.

**Instrument models are generated, not authored.** Edit `tools/generate-instruments.py` and re-run it; do not hand-edit `public/models/tools/instruments.glb`. Archetypes are authored tip-at-origin, shaft along +Y, normalised to 1.0 long, with animated sub-nodes named `bit` / `plunger` / `jaw_upper` / `jaw_lower`. The script asserts all of this before export.

**`gesture/assetPaths.ts` is the only place that knows `public/`-relative paths.** `BASE_URL` differs between dev server and packaged build.

**No environment map, deliberately.** drei's `<Environment preset>` fetches an HDRI the app's CSP blocks, and the `<Lightformer>` variant assigns `scene.environment` globally, which would alter the patient's appearance. Instrument materials are tuned for the existing three-light rig instead.

**`public/` is copied verbatim into the build.** Anything parked there ships in the app. Source files (`.blend`, raw scans) belong in `assets_maxila/`.

**The CSP in `src/renderer/index.html` is restrictive** (`default-src 'self'`). It needs `blob:` for `img-src`/`connect-src` because GLTFLoader loads embedded textures through blob URLs. Anything fetching from a CDN will be blocked.

## Testing gestures

The camera is blocked in sandboxed browser previews — gesture work must be verified in the real Electron window that `npm run dev` opens. In dev, `window.__appStore` is exposed, so store state can be driven directly from devtools to exercise downstream behaviour without a camera. Be aware that writing landmarks cascades through the hooks and will clear a manually-set screen point.

## Document map

| Document | Content |
|---|---|
| [PRD.md](PRD.md) | Product requirements: scope, users, FR status table, architecture, limitations, metrics |
| [synposis.md](synposis.md) | Vision, objectives, intended users, MVP scope, high-level workflow |
| [requirement.md](requirement.md) | Functional requirements (FR-001…FR-017) and non-functional requirements |
| [architecture.md](architecture.md) | Layered architecture, module breakdown, data/event flow, plugin architecture |
| [design.md](design.md) | Screen layout (Windows 1–4), interaction flow, color guidelines |
| [ui-guidelines.md](ui-guidelines.md) | Full UI/UX spec: layout, color palette (hex values), typography, iconography, status indicators |
| [gesture-specification.md](gesture-specification.md) | Every recognized hand gesture, gesture lifecycle/state machine, priority ordering |
| [tool-specification.md](tool-specification.md) | Per-instrument behavior (scalpel, drill, forceps, etc.), tool lifecycle, interaction matrices |
| [simulation-engine.md](simulation-engine.md) | Simulation engine internals: scene graph, update loop, physics/collision/tissue/bone engines |
| [specs.md](specs.md) | Condensed product spec: platforms, input/output devices, component list |
| [roadmap.md](roadmap.md) | Phase 0–8 development roadmap and success criteria |
| [interaction-model.md](interaction-model.md) | How gestures become intents become commands; interaction states/contexts, priority, safety locking |
| [data-model.md](data-model.md) | Canonical entity model (User, Session, Procedure, Patient, Tool, Gesture, Intent, Interaction, Simulation, Event, etc.), relationships, enumerations |
| [api-specification.md](api-specification.md) | Internal (non-HTTP) API contracts between modules — Gesture/Intent/Tool/Patient/Simulation/Camera/Workspace/Event APIs, naming convention, error codes |
| [patient-model-specification.md](patient-model-specification.md) | Digital patient anatomy: layers, skeleton, dentition, soft tissue, nerves/vessels, pathology, LOD, surgical state tracking |

When asked to design or implement a feature, check the relevant doc(s) above first — the interaction model, gesture vocabulary, tool behavior, color palette, and layout are already specified in detail and should be followed rather than re-invented.

## Core architectural principles (apply to any code written here)

These principles recur across every design doc and should guide implementation decisions:

1. **Layered, unidirectional data flow**: `Camera → Hand Detection → Landmark Detection → Gesture Recognition → Gesture Validation → Intent Interpretation → Command → Simulation → Physics → Rendering → Display`. Each layer only talks to adjacent layers (architecture.md §3, §16).
2. **Gesture ≠ direct action.** A recognized gesture becomes an *intent* first, then a command. This indirection is what prevents accidental instrument activation (architecture.md §7, gesture-specification.md §5, §22). Dwell activation is therefore restricted to UI chrome and must never reach anatomy.
3. **UI, gesture recognition, simulation, and rendering are independent modules** communicating through well-defined interfaces — each must remain swappable without touching the others (architecture.md §23, simulation-engine.md §36).
4. **Tools and anatomy are data-driven, not hard-coded.** New surgical instruments/anatomy/procedures should be addable as configuration/plugins without modifying engine code (tool-specification.md §2, §31; architecture.md §19).
5. **Simulation never renders directly** — it updates a scene graph that a separate renderer consumes, keeping rendering technology swappable (simulation-engine.md §29).
6. **Only one primary tool/gesture state active at a time**; safety constraints (e.g. forbidden tool↔anatomy contact) always override user commands (tool-specification.md §25, gesture-specification.md §24, §28). Navigation and tool operation are mutually exclusive.
7. **Everything is event-driven** for traceability, undo/redo, and session replay (simulation-engine.md §24, §27). Note: events are currently written but never read — undo/redo are still inert.
8. **The current MVP scope should isolate the future robotics/AI layers** so hardware or AI modules can later replace/augment the virtual instrument controller without rearchitecting (architecture.md §21, roadmap.md Phase 5/7).

## UI layout reference

Four fixed workspaces, no floating windows/modals (see design.md, ui-guidelines.md §3–4):
- **Window 1**: Live gesture capture (camera feed, hand skeleton, gesture confidence)
- **Window 2**: Tool/instrument selection palette (nested in Window 1's toolbar area)
- **Window 3**: Context-sensitive bottom toolbar (undo/redo/zoom/rotate/record/etc., changes based on selected tool)
- **Window 4**: Primary 3D surgical workspace (patient anatomy, instruments, camera, measurements) — always the dominant visual focus

Dark theme is the default and only planned mode; palette and typography are pinned in ui-guidelines.md §8–9 (e.g. background `#1B1B1B`, selected `#4CAF50`, warning `#FFC107`, error `#F44336`, font: Inter).

Hit-testable regions carry `data-window` markers (`tool-palette`, `tool-categories`, `context-toolbar`, `workspace`) and per-item `data-tool-card-id` / `data-tool-category-id` / `data-toolbar-action-id`. A new gesture-reachable control needs these, plus a branch in `interactionContextsEqual` if its context carries a payload — omitting that branch fails silently by sticking the hover on the first item touched.
