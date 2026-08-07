# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository status

This repository currently contains **only planning/specification documents** — there is no source code, build system, package manifest, or test suite yet (Phase 0 — Research & Planning, per [roadmap.md](roadmap.md)). It is also not yet a git repository. Before assuming any tooling (npm, cmake, a specific game/rendering engine, etc.), check whether it has actually been introduced — do not invent build/lint/test commands that aren't backed by real config files.

When implementation begins, this file should be updated with real build/lint/test commands and any deviations from the architecture below.

## What this project is

A gesture-controlled maxillofacial surgery simulation MVP: a surgeon performs virtual oral/maxillofacial surgery using hand gestures (captured via camera) instead of mouse/keyboard, inside a 3D surgical workspace. It's a precision HCI research platform, not a game — determinism, low latency, and anatomical correctness matter more than visual flash. See [synposis.md](synposis.md) for full vision/goals.

## Document map

| Document | Content |
|---|---|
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
2. **Gesture ≠ direct action.** A recognized gesture becomes an *intent* first, then a command. This indirection is what prevents accidental instrument activation (architecture.md §7, gesture-specification.md §5, §22).
3. **UI, gesture recognition, simulation, and rendering are independent modules** communicating through well-defined interfaces — each must remain swappable without touching the others (architecture.md §23, simulation-engine.md §36).
4. **Tools and anatomy are data-driven, not hard-coded.** New surgical instruments/anatomy/procedures should be addable as configuration/plugins without modifying engine code (tool-specification.md §2, §31; architecture.md §19).
5. **Simulation never renders directly** — it updates a scene graph that a separate renderer consumes, keeping rendering technology swappable (simulation-engine.md §29).
6. **Only one primary tool/gesture state active at a time**; safety constraints (e.g. forbidden tool↔anatomy contact) always override user commands (tool-specification.md §25, gesture-specification.md §24, §28).
7. **Everything is event-driven** for traceability, undo/redo, and session replay (simulation-engine.md §24, §27).
8. **The current MVP scope should isolate the future robotics/AI layers** so hardware or AI modules can later replace/augment the virtual instrument controller without rearchitecting (architecture.md §21, roadmap.md Phase 5/7).

## UI layout reference

Four fixed workspaces, no floating windows/modals (see design.md, ui-guidelines.md §3–4):
- **Window 1**: Live gesture capture (camera feed, hand skeleton, gesture confidence)
- **Window 2**: Tool/instrument selection palette (nested in Window 1's toolbar area)
- **Window 3**: Context-sensitive bottom toolbar (undo/redo/zoom/rotate/record/etc., changes based on selected tool)
- **Window 4**: Primary 3D surgical workspace (patient anatomy, instruments, camera, measurements) — always the dominant visual focus

Dark theme is the default and only planned mode; palette and typography are pinned in ui-guidelines.md §8–9 (e.g. background `#1B1B1B`, selected `#4CAF50`, warning `#FFC107`, error `#F44336`, font: Inter).
