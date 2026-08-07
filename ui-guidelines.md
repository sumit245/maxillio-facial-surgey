# UI/UX Guidelines Document

# Project

Gesture-Controlled Maxillofacial Surgery Simulation Platform (MVP)

Version: 1.0

---

# 1. Purpose

This document defines the User Interface (UI) and User Experience (UX) principles for the Gesture-Controlled Maxillofacial Surgery Simulation Platform.

The UI is designed specifically for surgeons performing highly precise procedures where uninterrupted workflow, visual clarity, and minimal cognitive load are critical.

The interface should feel like an extension of the surgeon's hands rather than a traditional desktop application.

---

# 2. Design Philosophy

The UI shall follow these core principles.

- Precision First
- Minimal Distraction
- Gesture-Oriented Interaction
- Information Rich
- Context Sensitive
- High Visibility
- Modular Layout
- Surgeon-Centric Workflow

---

# 3. Overall Layout

```
+---------------------------------------------------------------+
|                                                               |
|  Window 1                 |          Window 4                 |
|  Live Gesture Capture      |     Surgery Simulation           |
|                            |                                 |
| +----------------------+   |                                 |
| | Window 2            |    |                                 |
| | Tool Palette        |    |                                 |
| |                    |     |                                 |
| +----------------------+   |                                 |
|                            |                                 |
|----------------------------|                                 |
| Window 3                   |                                 |
| Context Toolbar            |                                 |
+---------------------------------------------------------------+
```

---

# 4. Workspace Description

## Window 1

Purpose

Live camera feed showing the surgeon's hand.

Displays

- Camera feed
- Hand landmarks
- Gesture skeleton
- Gesture confidence
- Active gesture
- Tracking status

This window acts as the interaction source.

---

## Window 2

Purpose

Tool Selection Panel

Contains

- Surgical instruments
- Implants
- Medicines
- Equipment
- Measurement tools
- Camera tools
- Procedure tools

Only one tool may remain active.

---

## Window 3

Purpose

Context Toolbar

Displays actions depending on the currently selected tool.

Examples

Scalpel

- Blade size
- Incision depth
- Precision mode

Drill

- Drill speed
- Drill diameter
- Bone depth

Needle

- Needle type
- Suture material

---

## Window 4

Purpose

Primary surgical workspace.

Contains

- Patient anatomy
- Surgical instruments
- Camera
- Lighting
- Grid
- Surgical overlays
- Measurements
- Warnings

This is the primary focus of the surgeon.

---

# 5. Screen Priority

Visual importance

```
Window 4
↓

Window 1
↓

Window 2

↓

Window 3

↓

Status Bar
```

The surgeon should naturally focus on the simulation workspace.

---

# 6. Layout Principles

The interface should maximize available workspace.

No floating windows.

No overlapping dialogs.

No modal interruptions during surgery.

No hidden controls.

Everything should remain visible.

---

# 7. Visual Hierarchy

Primary

Simulation

Secondary

Hand Tracking

Tertiary

Tool Selection

Quaternary

Status Information

---

# 8. Color Palette

## Background

Dark Charcoal

```
#1B1B1B
```

---

## Workspace

```
#242424
```

---

## Panel Background

```
#2D2D2D
```

---

## Selected Tool

```
#4CAF50
```

---

## Active Gesture

```
#00BCD4
```

---

## Warning

```
#FFC107
```

---

## Error

```
#F44336
```

---

## Success

```
#4CAF50
```

---

## Text

Primary

```
#FFFFFF
```

Secondary

```
#CCCCCC
```

Disabled

```
#777777
```

---

# 9. Typography

Primary Font

Inter

Alternative

Roboto

Segoe UI

Helvetica

---

Heading

24 px

---

Subheading

18 px

---

Body

14 px

---

Labels

12 px

---

Status

11 px

---

# 10. Icon Style

Icons should be

- Flat
- Minimal
- Medical
- Line based

Avoid

- Cartoon icons
- Glossy icons
- 3D icons

---

# 11. Tool Panel

Every tool card contains

Icon

↓

Tool Name

↓

Shortcut

↓

Availability

↓

Status

↓

Tooltip

---

# 12. Tool Categories

Cutting

Holding

Bone

Implants

Medicines

Navigation

Measurements

Annotations

Lighting

Camera

Procedure

Utilities

---

# 13. Status Indicators

Always visible.

Displays

Tracking

Gesture

Camera

Selected Tool

Precision Mode

Procedure Progress

Recording Status

Frame Rate

Latency

---

# 14. Hand Tracking Visualization

Display

Hand skeleton

Finger joints

Palm center

Wrist

Gesture label

Confidence score

Tracking boundary

Velocity

---

# 15. Simulation Visualization

Display

Patient

↓

Skin

↓

Bone

↓

Teeth

↓

Soft tissue

↓

Current instrument

↓

Reference guides

↓

Measurement overlays

---

# 16. Tool Highlighting

Inactive

Gray

Hover

Blue

Selected

Green

Unavailable

Dark Gray

Error

Red

---

# 17. Camera Indicators

Display

Front

Side

Top

Perspective

Orthographic

Camera lock

Zoom level

---

# 18. Gesture Feedback

Whenever a gesture is recognized

Display

Gesture name

Confidence

Duration

Animation

Status

Example

```
Pinch

Confidence

97%

Status

Confirmed
```

---

# 19. Cursor Design

Instead of a mouse cursor

Display

Virtual Surgical Pointer

Shows

Position

Precision radius

Tool tip

Depth indicator

---

# 20. Notifications

Notifications should be

Small

Non-blocking

Temporary

Examples

Tool Selected

Gesture Lost

Tracking Restored

Recording Started

Measurement Saved

---

# 21. Warning System

Three levels

Information

Blue

Warning

Yellow

Critical

Red

Warnings never cover the surgical workspace.

---

# 22. Surgical Workspace

Should display

Patient

↓

Reference Grid

↓

Reference Axis

↓

Lighting

↓

Selected Instrument

↓

Collision Indicators

↓

Measurements

↓

Annotations

↓

Guide Lines

---

# 23. Measurement Overlay

Display

Distance

Angle

Depth

Radius

Diameter

Bone thickness

Incision length

---

# 24. Procedure Timeline

Displays

Current step

Completed steps

Remaining steps

Elapsed time

Procedure status

---

# 25. Session Information

Always available

Patient

Procedure

Session time

Current tool

Current gesture

Recording

Simulation speed

---

# 26. Loading Screens

Display

Application logo

Loading animation

Initialization progress

Loaded modules

Current stage

---

# 27. Accessibility

Support

High contrast mode

Large text

Scalable interface

Colorblind-safe indicators

Custom UI scaling

Keyboard navigation

Voice feedback (future)

---

# 28. Responsive Layout

The UI should adapt to

16:9

16:10

21:9

4K

Ultrawide

Dual monitor

---

# 29. Dark Mode

Default interface.

Reasons

Reduced eye fatigue

Improved contrast

Better focus

Reduced reflections

Medical imaging compatibility

---

# 30. Future UI Modules

AI Assistant Panel

Procedure Checklist

Patient Information Panel

Medical Imaging Viewer

DICOM Browser

CT Viewer

MRI Viewer

Robot Status Panel

Voice Assistant

Training Mode

Assessment Panel

Cloud Collaboration

Multi-user Workspace

---

# 31. UI Performance Goals

The interface should

- Update in real time
- Maintain smooth animations
- Avoid flickering
- Minimize latency
- Never block user interaction
- Render overlays continuously

---

# 32. Design Principles

1. The simulation workspace is always the visual priority.

2. Frequently used controls must require the fewest interactions.

3. Every user action should produce immediate visual feedback.

4. Critical surgical information should always remain visible.

5. Interface elements should remain consistent across all procedures.

6. Color should reinforce meaning and never be the sole indicator of status.

7. Panels should be modular and independently replaceable.

8. The UI should support future expansion without redesigning the layout.

9. The interface should minimize cognitive load during complex surgical tasks.

10. The UI should feel like a surgical workstation rather than a conventional software application.