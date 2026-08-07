# Gesture Specification Document

# Project

Gesture-Controlled Maxillofacial Surgery Simulation Platform (MVP)

Version: 1.0

---

# 1. Purpose

This document defines every hand gesture that the system understands, the conditions under which each gesture is considered valid, and the corresponding action performed inside the surgical simulation.

The gesture system is designed around five principles:

- Natural
- Precise
- Consistent
- Low Fatigue
- Safe

The objective is to allow surgeons to interact with the simulation as naturally as they manipulate real surgical instruments.

---

# 2. Gesture Pipeline

```
Camera

↓

Hand Detection

↓

Hand Landmark Extraction

↓

Hand Pose Estimation

↓

Gesture Recognition

↓

Gesture Validation

↓

Intent Recognition

↓

Simulation Command
```

---

# 3. Gesture Categories

The system classifies gestures into the following groups.

| Category | Purpose |
|------------|---------|
| Navigation | Move around workspace |
| Tool Selection | Select instruments |
| Tool Manipulation | Operate surgical tools |
| Camera Control | Navigate scene |
| Confirmation | Accept actions |
| Cancellation | Abort actions |
| Precision | Enable microsurgery mode |
| Menu Interaction | Open and navigate menus |
| Measurement | Activate measuring tools |
| Emergency | Stop simulation immediately |

---

# 4. Hand States

The system continuously determines the current hand state.

Possible states include:

- Hand Not Detected
- Hand Detected
- Hand Entering Frame
- Hand Leaving Frame
- Idle
- Moving
- Holding Gesture
- Precision Mode
- Tool Active
- Menu Active
- Camera Active

Only one primary state may be active at a time.

---

# 5. Gesture Lifecycle

Every gesture passes through the following stages.

```
Detected

↓

Validated

↓

Held

↓

Confirmed

↓

Executed

↓

Released
```

This prevents accidental activation.

---

# 6. Gesture Recognition Requirements

Every gesture must satisfy:

Minimum visibility

Minimum confidence

Stable hand pose

Stable wrist orientation

Required hold duration

Allowed movement threshold

If any condition fails, the gesture is ignored.

---

# 7. Navigation Gestures

## Open Hand

Purpose

Default neutral position.

Action

No active operation.

---

## Move Hand

Purpose

Move active instrument.

Action

Translate tool position.

---

## Closed Fist

Purpose

Grab active object.

Action

Tool attachment.

---

## Release Hand

Purpose

Release held object.

Action

Drop tool.

---

# 8. Tool Selection Gestures

## Index Finger Point

Purpose

Select highlighted tool.

Action

Activate selected instrument.

---

## Pinch Gesture

Thumb + Index

Purpose

Pick object.

Action

Grab surgical instrument.

---

## Double Pinch

Purpose

Confirm tool change.

Action

Load selected tool.

---

## Three Finger Tap

Purpose

Return to previous tool.

---

# 9. Camera Control Gestures

## Two-Hand Spread

Purpose

Zoom In

---

## Two-Hand Pinch

Purpose

Zoom Out

---

## Wrist Rotation

Purpose

Rotate camera.

---

## Two-Hand Translation

Purpose

Pan workspace.

---

## Palm Toward Camera

Purpose

Reset camera.

---

# 10. Precision Mode

Gesture

Thumb touching Index

Remaining fingers extended

Purpose

Enable microsurgery mode.

Effects

Reduced cursor speed

Higher filtering

Greater movement precision

Lower sensitivity

---

# 11. Cutting Gestures

## Scalpel Mode

Tool Selected

↓

Pinch

↓

Move Forward

Result

Cut tissue.

---

## Continuous Cut

Maintain pinch while moving.

Produces continuous incision.

---

## Stop Cutting

Release pinch.

---

# 12. Forceps Gestures

Pinch

↓

Approach tissue

↓

Close fingers

↓

Grab tissue

↓

Move

↓

Release

↓

Drop tissue

---

# 13. Drill Gestures

Select drill

↓

Move drill to bone

↓

Rotate wrist clockwise

↓

Begin drilling

↓

Rotate counterclockwise

↓

Stop drilling

---

# 14. Needle Holder Gestures

Approach tissue

↓

Pinch

↓

Insert needle

↓

Rotate wrist

↓

Pull needle

↓

Release

---

# 15. Suction Tool

Point

↓

Touch suction point

↓

Pinch

↓

Activate suction

↓

Release

↓

Deactivate suction

---

# 16. Menu Gestures

## Swipe Left

Open Tool Menu

---

## Swipe Right

Close Menu

---

## Swipe Up

Previous Category

---

## Swipe Down

Next Category

---

## Hover

Highlight Menu Item

---

## Pinch

Select Menu Item

---

# 17. Confirmation Gestures

## Thumb Up

Confirm action.

---

## OK Sign

Approve operation.

---

## Open Palm Hold

Proceed.

---

# 18. Cancellation Gestures

## Open Palm Push

Cancel current operation.

---

## Shake Hand

Undo last action.

---

## Wave Left-Right

Close active dialog.

---

# 19. Emergency Gestures

## Both Hands Open

Immediate simulation pause.

---

## Crossed Arms

Emergency stop.

---

## Five Finger Spread Hold

Lock all tool movement.

---

# 20. Measurement Gestures

Point

↓

Hover Landmark

↓

Pinch

↓

Start Measurement

↓

Move

↓

Release

↓

Finish Measurement

---

# 21. Annotation Gestures

Point

↓

Pinch

↓

Write

↓

Release

Annotation created.

---

# 22. Gesture State Machine

```
Idle

↓

Gesture Candidate

↓

Confidence Check

↓

Validation

↓

Confirmed

↓

Execute Action

↓

Return Idle
```

---

# 23. Gesture Confidence

Each gesture produces:

Gesture Name

Confidence Score

Timestamp

Hand Position

Orientation

Velocity

Tracking Status

Confidence values should be continuously updated.

---

# 24. Gesture Constraints

The system shall reject gestures when:

Hand partially visible

Motion too fast

Confidence below threshold

Multiple conflicting gestures

Occluded fingers

Hand outside workspace

Lighting insufficient

---

# 25. Precision Modes

## Normal

General navigation.

---

## Surgical

Fine manipulation.

---

## Microsurgery

Highest precision.

Movement heavily filtered.

---

# 26. Dual-Hand Interaction

Future versions will support:

Left Hand

Tool Selection

Menu

Camera

Navigation

Right Hand

Instrument Manipulation

Cutting

Holding

Drilling

Suturing

Both Hands

Zoom

Rotation

Complex procedures

---

# 27. Gesture Timing

Each gesture includes:

Detection Time

Validation Time

Execution Time

Release Time

Hold Duration

These metrics support performance analysis.

---

# 28. Gesture Priority

Highest Priority

Emergency Stop

↓

Pause

↓

Cancel

↓

Confirmation

↓

Tool Operation

↓

Navigation

↓

Menu Interaction

If two gestures occur simultaneously, the higher-priority gesture always takes precedence.

---

# 29. Future Gesture Library

Additional gesture classes may include:

- Voice-assisted gestures
- Eye gaze confirmation
- Finger pressure estimation
- Finger pose prediction
- Air writing
- Air drawing
- Dynamic gesture sequences
- Multi-user collaboration gestures
- Robotic arm gestures
- Haptic interaction gestures
- Foot pedal integration
- Head gesture shortcuts

---

# 30. Gesture Design Principles

1. Gestures must resemble natural surgical hand movements.

2. Every gesture must have a clear beginning and end.

3. No gesture should require excessive hand movement.

4. Long-duration gestures should minimize user fatigue.

5. Critical actions must require confirmation.

6. Dangerous actions must never be triggered by a single accidental movement.

7. Every gesture should provide immediate visual feedback.

8. Gesture recognition should remain deterministic and explainable.

9. Gesture mappings should remain consistent across all surgical procedures.

10. The gesture system should be extensible, allowing new gestures to be added without modifying existing gesture definitions.