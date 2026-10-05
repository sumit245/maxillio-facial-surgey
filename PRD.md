# Product Requirements Document

**Product:** Gesture-Controlled Maxillofacial Surgery Simulation Platform
**Status:** MVP implemented (Phase 1 complete, Phase 2 partial)
**Document version:** 1.0 — 2026-10-05
**Owner:** Sumit Ranjan

---

## 1. Summary

A desktop application in which a surgeon performs virtual oral and maxillofacial
surgery using hand gestures captured by an ordinary webcam, instead of a mouse
or keyboard. The surgeon sees their own hands tracked live, picks an instrument
by pointing at it, and operates on a 3D patient model built from real anatomical
scan data.

This is a **precision human-computer-interaction research platform, not a game**.
Determinism, low latency, and anatomical correctness matter more than visual
spectacle. Every design decision in this document follows from that.

### Why this exists

Surgical training today depends on cadavers, physical phantoms, or expensive
haptic rigs. Each is scarce, costly, or non-repeatable. Screen-based simulators
exist but are driven by mouse and keyboard, which trains the wrong motor
pathway: a surgeon's skill lives in their hands, not in a cursor.

This product removes that mismatch. The input device is the surgeon's hand, the
cost is a webcam, and every session is recordable and repeatable.

### What makes it different

| Existing approach | Limitation | This product |
|---|---|---|
| Cadaver / phantom | Scarce, single-use, costly | Unlimited repetition, zero consumables |
| Haptic surgical rig | $100k+, fixed location | Commodity webcam, any desk |
| Mouse-driven simulator | Trains the wrong motor skill | Hands are the input device |
| VR headset simulator | Headset cost, isolation, motion sickness | Screen-based, no headset, observable by others |

---

## 2. Goals and non-goals

### Goals

1. **Hands replace the mouse entirely.** A full procedure — select instrument,
   position patient, operate — completable without touching a pointing device.
2. **Anatomical credibility.** The patient is real scan-derived geometry at
   life-size proportions, not stylised primitives.
3. **Safety by construction.** A recognised gesture must never directly actuate
   an instrument; accidental hand motion must not cut a patient.
4. **Extensibility without engine changes.** New instruments, anatomy, and
   procedures are added as data, not code.
5. **Traceability.** Every interaction is an event, enabling undo, replay, and
   post-session assessment.

### Non-goals (explicitly out of scope for MVP)

- Photorealistic rendering. Clarity beats beauty.
- True soft-tissue physics / finite-element deformation. Deferred to Phase 2.
- Haptic force feedback. No hardware dependency permitted in MVP.
- Multi-user / networked operating theatre. Phase 8.
- Clinical certification or diagnostic use. This is a training and research
  tool, and must not be represented as a medical device.

---

## 3. Users

| User | Need | Success looks like |
|---|---|---|
| **Dental / maxillofacial resident** | Repeat a procedure many times without consuming materials | Completes a wisdom-tooth extraction unaided, repeatedly |
| **Surgical instructor** | Observe and assess technique objectively | Replays a trainee's session and sees every instrument contact |
| **HCI / robotics researcher** | A testbed for gesture-driven precision control | Swaps the gesture recogniser without touching the simulation |
| **Medical student** | Learn anatomy and instrument purpose | Identifies regions and picks the correct instrument for a task |

**Primary user for MVP:** the resident. Every other need is secondary where
they conflict.

---

## 4. Product principles

These are binding on implementation. They recur across all specification
documents and are reproduced here as the single authoritative list.

1. **Layered, unidirectional data flow.**
   `Camera → Hand Detection → Landmarks → Gesture Recognition → Validation →
   Intent → Command → Simulation → Rendering → Display`.
   Each layer talks only to its neighbours.
2. **Gesture ≠ direct action.** A gesture produces an *intent*, which produces a
   *command*. This indirection is the primary safety mechanism.
3. **Modules are swappable.** UI, gesture recognition, simulation, and rendering
   communicate through defined interfaces and can each be replaced independently.
4. **Tools and anatomy are data-driven.** Adding an instrument must not require
   editing engine code.
5. **Simulation never renders.** It mutates a scene graph; a separate renderer
   consumes it.
6. **One active tool, one active gesture state.** Safety constraints override
   user commands, always.
7. **Everything is an event** — for undo, replay, and assessment.
8. **Isolate future robotics/AI layers** so hardware can later replace the
   virtual instrument controller without rearchitecting.

---

## 5. Scope — what the product does

### 5.1 Workspace layout

Four fixed regions. No floating windows, no modals.

| Region | Contents |
|---|---|
| **Window 1** — Live Gesture Capture | Camera feed (mirrored), hand skeleton overlay, per-hand tracking state, gesture, confidence, frame rate |
| **Window 2** — Tool Palette | 12 category tabs, instrument cards, procedure cards |
| **Window 3** — Context Toolbar | 10 global actions: undo, redo, zoom, rotate, reset, snapshot, record, anatomy reference, treatment recommendation, help |
| **Window 4** — Surgical Workspace | Patient anatomy, active instrument, tool marks, reference grid — always the dominant visual focus |

Plus a persistent status bar (tracking, gesture, camera, selected tool, tool
state, precision mode, procedure progress, recording, frame rate, latency).

Dark theme only. Palette and typography are pinned in `ui-guidelines.md`.

### 5.2 Gesture vocabulary

**Single-hand:** `open_hand`, `closed_fist`, `pinch`, `index_point`,
`palm_toward_camera`.
**Two-hand:** spread, pinch, translation.

Each gesture runs a lifecycle — `detected → validated → confirmed → held →
released` — gated on confidence, hold duration, and positional stability, so a
momentary flicker can never fire an action.

### 5.3 Interaction model

The hand cursor addresses the **entire screen**, not just the camera panel. Its
position is hit-tested each frame against four regions to derive one
**interaction context** per hand:

`idle`, `tool-selection`, `tool-category-selection`, `toolbar-interaction`,
`camera-navigation`, `anatomy-interaction`, `two-hand-navigation`.

Context plus gesture resolves to one of four **intents**: `select-tool`,
`select-tool-category`, `activate-toolbar-action`, `reset-camera`.

**Activation is dual:** pinch for deliberate selection, or dwell (rest on a
target ~700 ms) as a forgiving fallback. Dwell is hard-restricted to UI chrome
and can never actuate an instrument.

**Navigation and operation are mutually exclusive.** Camera and patient
manipulation only engage when no instrument is equipped, removing any chance of
cutting while repositioning.

### 5.4 Instruments

46 instruments across 12 categories. 23 perform a surgical action; the rest are
navigation, lighting, camera, annotation, and utility entries.

Six action types, mapped by category:

| Action | Category | Leaves a mark |
|---|---|---|
| `incise` | Cutting | Yes |
| `drill` | Bone | Yes |
| `grasp` | Holding | No |
| `place` | Implants | Yes |
| `inject` | Medicines | Yes |
| `measure` | Measurements | No |

Each equipped instrument renders as real 3D geometry drawn from eight
parametric archetypes (blade, rotary, forceps, syringe, driver, probe,
retractor, generic), scaled from the instrument's real millimetre dimensions and
oriented by the surgeon's hand. Operating an instrument animates it — the drill
bit spins, the plunger depresses, the jaws close, the blade sinks.

### 5.5 Patient model

Real scan-derived geometry: a life-size adult skull (147.7 × 219.1 × 125.1 mm)
co-registered with a detailed oral cavity in a single world frame. The surgeon
can rotate and reposition the patient by hand, as if turning a head on a table.

Interaction targets are data-driven bounding volumes over named anatomical
regions and individual FDI-numbered teeth, so contact can be attributed to a
specific structure.

### 5.6 Procedures and clinical guidance

Nine procedures are catalogued (wisdom-tooth extraction, mandible fracture,
orthognathic surgery, bone grafting, tumour removal, implant placement, TMJ
surgery, and others).

An **AI treatment recommendation** panel maps a described patient condition to
candidate procedures, backed by a deterministic fallback table so the feature
degrades gracefully without an API key or network.

### 5.7 Session lifecycle

Sessions save and restore instrument, precision mode, recording state, camera
transform, patient placement, and all tool marks.

---

## 6. Functional requirements

Carried forward from `requirement.md`, with implementation status.

| ID | Requirement | Status |
|---|---|---|
| FR-001 | Display primary workspaces | Done — four regions |
| FR-002 | Live gesture window shows feed, landmarks, confidence, tracking, frame rate, active gesture | Done |
| FR-003 | Simulation workspace shows anatomy, instruments, lighting, camera | Done |
| FR-004 | Left toolbar provides tool categories | Done — 12 categories |
| FR-005 | Bottom toolbar shows context actions | Done — 10 actions |
| FR-006 | Select an instrument by gesture | Done — pinch and dwell |
| FR-007 | Only one active instrument | Done — enforced by ownership arbitration |
| FR-008 | Multiple gesture categories | Done — navigation, selection, manipulation, confirmation, camera |
| FR-009 | Simulation updates continuously with hand movement | Done |
| FR-010 | Per-instrument interaction behaviour | Partial — six action types by category, not per-instrument |
| FR-011 | Camera navigation: pan, zoom, rotate, focus, reset | Done |
| FR-012 | Patient model loading | Done |
| FR-013 | Multiple surgical procedures | Partial — catalogued and selectable; no procedure state machine |
| FR-014 | Procedure progress | Not started |
| FR-015 | Interaction history | Partial — events recorded, no consumer |
| FR-016 | Session saving | Done |
| FR-017 | Session restore | Done |

### Non-functional requirements

| Requirement | Target | Status |
|---|---|---|
| Precision | Sub-millimetre interaction | Not met — see §9 depth limitation |
| Latency | Gesture response feels instantaneous | Met — measured per action, surfaced in status bar |
| Reliability | Hours of continuous operation | Unverified — no soak test |
| Scalability | New tools added easily | Met — tools are data |
| Extensibility | New procedures need minimal change | Partial |
| Accuracy | High gesture recognition accuracy | Unverified — no labelled test set |
| Usability | Minimal learning curve | Partial — dwell added for forgiveness |
| Safety | No unintended actions from accidental gestures | Met — intent indirection, dwell allowlist, navigation/tool exclusivity |
| Maintainability | Modular architecture | Met |
| Performance | Smooth, stable frame rate | Met at current geometry budget |

---

## 7. Architecture

**Stack:** Electron 43, React 19, TypeScript, three.js 0.185 via
@react-three/fiber + drei, zustand 5, MediaPipe Tasks Vision 0.10.17,
Anthropic SDK (main process only).

**Process split:** the renderer owns capture, gesture, interaction, simulation,
and rendering. The main process owns session file I/O and the AI
recommendation call — so no API key is ever exposed to the renderer.

**Pipeline, per camera frame:**

```
getUserMedia
  → MediaPipe hand landmarks (21 points/hand)
  → mirror (x-flip + handedness swap, atomically)
  → bucket into left/right
  → classify gesture  → lifecycle state machine
  → map to viewport + smooth (One Euro filter)
  → hit-test → interaction context
  → resolve intent → apply
  → project to 3D → collision → contact state → marks
```

**Performance discipline:** per-frame work is read imperatively inside the
render loop and written to refs, never through React state. Only genuine state
changes trigger a render. This is a deliberate, enforced pattern.

**Asset strategy:** patient anatomy is optimised scan data; instruments are
generated by a committed, re-runnable Blender script
(`tools/generate-instruments.py`) rather than hand-modelled binaries, so the
geometry is reviewable and reproducible.

---

## 8. Current state

**Implemented:** 89 TypeScript/TSX source files. Full gesture pipeline, mirrored
full-screen hand cursor with smoothing, dual activation, 46 data-driven
instruments with 3D geometry and per-action animation, real patient anatomy with
hand-driven placement, region and per-tooth collision, persistent tool marks with
continuous incision strokes, session save/restore, anatomy reference, AI
treatment recommendation with offline fallback.

**Specification corpus:** 14 documents, ~8,800 lines, covering architecture,
gesture vocabulary, tool behaviour, interaction model, data model, internal API
contracts, patient anatomy, UI guidelines, and roadmap.

**Roadmap position:** Phase 1 (MVP Foundation) complete. Phase 2 (Surgical
Simulation) partial — instrument interaction and marking exist; tissue and bone
deformation do not.

---

## 9. Known limitations

Stated plainly, because they bound what the product can currently claim.

1. **No true depth.** A single RGB camera yields no Z. The instrument is
   projected onto a camera-facing plane at the patient's working depth, and its
   depth tilt is assumed rather than measured. Hand motion toward or away from
   the camera does not move the instrument in depth. This is the main barrier to
   the sub-millimetre precision target and would need a depth or stereo camera.
2. **Contact is volumetric, not geometric.** Collision uses bounding spheres over
   anatomical regions, not the mesh surface.
3. **No deformation.** Operating leaves surface marks; it does not cut, drill
   through, or deform tissue. The Tissue and Bone engines are specified but not
   built.
4. **Half the catalogue is inert.** 23 of 46 instruments have no surgical action.
5. **No procedure state machine.** Procedures are selectable but do not track
   steps or completion, so FR-014 is unmet.
6. **Events are write-only.** Recorded but unread — undo, redo, and replay are
   not yet wired, so FR-015 is only partially met.
7. **No automated test suite.** No test framework is installed. Verification is
   manual plus ad-hoc scripts.
8. **Not a medical device.** Unvalidated clinically; must not be presented as
   diagnostic or certified.

---

## 10. Success metrics

| Dimension | Metric | Target |
|---|---|---|
| Task completion | Resident completes a procedure gesture-only, no mouse | 100% of attempts |
| Learning curve | Time to first successful instrument pick-up, unassisted | < 2 minutes |
| Latency | Gesture → on-screen response | < 100 ms |
| Stability | Continuous session without crash or tracking loss | > 2 hours |
| Recognition | Correct gesture classification on a labelled set | > 95% |
| Safety | Unintended instrument actuations per session | 0 |
| Extensibility | Effort to add a new instrument | Data only, no engine change |

Metrics marked unverified in §6 require an evaluation harness that does not yet
exist; building one is the highest-value next investment.

---

## 11. Roadmap

| Phase | Scope | Status |
|---|---|---|
| 0 | Research and planning | Complete |
| 1 | MVP foundation — capture, gestures, workspace, tools | Complete |
| 2 | Surgical simulation — tissue/bone engines, deformation | Partial |
| 3 | Advanced procedures — procedure state machines, guidance | Not started |
| 4 | Medical data integration — DICOM, patient-specific anatomy | Not started |
| 5 | AI assistance — guidance, error detection, assessment | Started (treatment recommendation) |
| 6 | Immersive technologies — VR/AR | Not started |
| 7 | Robotics — physical instrument control | Not started |
| 8 | Enterprise platform — multi-user, institutional deployment | Not started |

### Recommended next increments

1. **Evaluation harness.** Without it, the accuracy, reliability, and precision
   targets in §10 cannot be claimed. Highest leverage.
2. **Close FR-014 and FR-015.** Procedure state machine, and wire the existing
   event stream into undo/replay. Both are near-complete substrates.
3. **Tissue deformation (Phase 2).** The largest single step toward surgical
   credibility.
4. **Depth input.** Removes the most fundamental precision ceiling (§9.1).

---

## 12. Document map

| Document | Content |
|---|---|
| `synposis.md` | Vision, objectives, users, MVP scope |
| `requirement.md` | FR-001…FR-017 and non-functional requirements |
| `architecture.md` | Layered architecture, modules, data/event flow |
| `design.md` | Screen layout, interaction flow |
| `ui-guidelines.md` | Layout, palette, typography, iconography |
| `gesture-specification.md` | Gesture vocabulary, lifecycle, priority |
| `tool-specification.md` | Per-instrument behaviour, interaction matrices |
| `simulation-engine.md` | Scene graph, update loop, physics/tissue/bone engines |
| `interaction-model.md` | Gesture → intent → command, contexts, safety locking |
| `data-model.md` | Canonical entities and relationships |
| `api-specification.md` | Internal module API contracts |
| `patient-model-specification.md` | Anatomy layers, dentition, LOD, surgical state |
| `roadmap.md` | Phases 0–8, quality milestones, validation strategy |
| `specs.md` | Condensed product spec |

**Note:** `CLAUDE.md` currently states the repository contains only planning
documents and no source code. That is out of date — a full application exists.
It should be updated with real build, lint, and test commands.

### Commands

```bash
npm run dev        # Electron + Vite dev server
npm run build      # production build
npm run typecheck  # tsc, both projects
npm run lint       # eslint
```
