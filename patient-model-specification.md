# Patient Model Specification

# Project

Gesture-Controlled Maxillofacial Surgery Simulation Platform (MVP)

Version: 1.0

---

# 1. Purpose

The Patient Model represents the digital human anatomy used within the surgical simulation.

Unlike a standard 3D character model, the Patient Model is a structured anatomical entity composed of independent biological systems that can interact with surgical instruments in a medically meaningful manner.

The Patient Model serves as the foundation for:

- Surgical simulation
- Anatomy visualization
- Procedure planning
- Tool interaction
- AI-assisted surgery
- Medical education

---

# 2. Design Principles

The Patient Model shall be

- Anatomically Accurate
- Modular
- Layer-Based
- Data-Driven
- Procedure Independent
- Extensible
- Real-Time
- Patient Specific (Future)

---

# 3. High-Level Architecture

```
Patient

├── Identity
├── Metadata
├── Anatomy
├── Skeleton
├── Soft Tissue
├── Dentition
├── Vascular System
├── Nervous System
├── Muscles
├── Skin
├── Pathology
├── Surgical State
└── Rendering Assets
```

---

# 4. Patient Identity

Each patient contains

| Property | Description |
|-----------|-------------|
| Patient ID | Unique identifier |
| Name | Optional |
| Age | Metadata |
| Sex | Metadata |
| Height | Metadata |
| Weight | Metadata |
| Procedure | Current surgical procedure |
| Anatomy Version | Model revision |
| Creation Date | Metadata |

---

# 5. Anatomical Regions

The simulation initially focuses on the head and neck.

Supported regions

```
Head

↓

Face

↓

Oral Cavity

↓

Maxilla

↓

Mandible

↓

Temporomandibular Joint

↓

Neck
```

Future versions may support the entire human body.

---

# 6. Anatomical Layers

The patient is composed of multiple independent layers.

```
Skin

↓

Subcutaneous Fat

↓

Muscles

↓

Blood Vessels

↓

Nerves

↓

Periosteum

↓

Bone

↓

Teeth

↓

Implants
```

Each layer behaves independently.

---

# 7. Skeleton

Components

```
Cranium

Maxilla

Mandible

Zygomatic Bone

Nasal Bone

Palatine Bone

Temporal Bone

Frontal Bone
```

Future

Complete skull anatomy.

---

# 8. Dentition

Each tooth is an independent object.

Supported Teeth

```
Incisors

Canines

Premolars

Molars

Third Molars
```

Each tooth stores

- Tooth Number
- Position
- Orientation
- Root Geometry
- Crown Geometry
- Bone Attachment
- Periodontal State
- Mobility
- Implant Status

---

# 9. Soft Tissue

Components

- Gingiva
- Buccal Mucosa
- Tongue
- Palate
- Lips
- Floor of Mouth
- Cheek Tissue

Supported behaviors

- Deformation
- Retraction
- Incision
- Suturing

---

# 10. Muscular System

Initial muscles

- Masseter
- Temporalis
- Medial Pterygoid
- Lateral Pterygoid
- Buccinator
- Orbicularis Oris

Future

Complete facial musculature.

---

# 11. Nervous System

Major nerves

- Inferior Alveolar Nerve
- Lingual Nerve
- Mental Nerve
- Infraorbital Nerve
- Facial Nerve Branches

Future

Full cranial nerve representation.

---

# 12. Vascular System

Major vessels

- Facial Artery
- Facial Vein
- Inferior Alveolar Artery
- Maxillary Artery

Future

Complete vascular network.

---

# 13. Temporomandibular Joint

Components

- Condyle
- Glenoid Fossa
- Articular Disc
- Joint Capsule

Supported operations

- Rotation
- Translation
- Joint visualization

---

# 14. Bone Properties

Every bone stores

- Density
- Thickness
- Hardness
- Elasticity
- Mineral Content
- Surface Mesh
- Internal Structure

Future

Cortical and cancellous bone simulation.

---

# 15. Tooth Properties

Each tooth stores

| Property | Description |
|-----------|-------------|
| Tooth ID | Universal identifier |
| FDI Number | International numbering |
| Type | Incisor, Canine, etc. |
| Crown | Mesh |
| Root | Mesh |
| Enamel | Layer |
| Dentin | Layer |
| Pulp | Layer |
| Position | World coordinates |
| Mobility | Clinical mobility |

---

# 16. Tissue Properties

Each tissue contains

- Elasticity
- Density
- Thickness
- Tensile Strength
- Cutting Resistance
- Color
- Healing State

---

# 17. Anatomical Landmarks

Examples

- Mental Foramen
- Infraorbital Foramen
- Mandibular Canal
- Occlusal Plane
- Midline
- Gonion
- Pogonion
- Condyle
- Coronoid Process

These landmarks support navigation and measurements.

---

# 18. Pathology Module

Supported conditions

- Impacted Tooth
- Bone Loss
- Fracture
- Tumor
- Cyst
- Infection
- Missing Tooth
- Implant Failure

Each pathology modifies anatomical behavior.

---

# 19. Implant Module

Supported implants

- Dental Implant
- Bone Plate
- Screws
- Mesh
- Graft Material

Properties

- Material
- Dimensions
- Position
- Osseointegration State

---

# 20. Surgical State

Tracks changes made during the procedure.

Examples

- Incisions
- Bone Removal
- Drilled Holes
- Extracted Teeth
- Sutures
- Implant Placement
- Tissue Retraction

Allows complete session replay.

---

# 21. Interaction Model

Every anatomical object defines

```
Can Be Selected

↓

Can Be Highlighted

↓

Can Be Measured

↓

Can Be Modified

↓

Can Be Restored
```

---

# 22. Collision Model

Each anatomical structure contains

- Visual Mesh
- Collision Mesh
- Interaction Boundary
- Precision Boundary

Collision meshes may differ from rendering meshes for performance.

---

# 23. Rendering Assets

Each structure provides

- High-resolution mesh
- Low-resolution mesh
- Material
- Texture
- Normal Map
- Occlusion Map
- Transparency
- Labels

---

# 24. Levels of Detail (LOD)

The model supports multiple detail levels.

| Level | Usage |
|--------|-------|
| LOD 0 | Full surgical detail |
| LOD 1 | Interactive editing |
| LOD 2 | Navigation |
| LOD 3 | Overview |

The engine switches LOD dynamically based on camera distance and performance.

---

# 25. Measurement Support

Supported measurements

- Distance
- Angle
- Bone Thickness
- Tooth Length
- Root Length
- Implant Depth
- Incision Length
- Defect Volume

Measurements are persistent within the session.

---

# 26. Annotation Support

Users can annotate

- Bones
- Teeth
- Soft Tissue
- Landmarks
- Implants
- Surgical Targets

Annotations include

- Text
- Marker
- Color
- Timestamp

---

# 27. Patient States

```
Loaded

↓

Initialized

↓

Ready

↓

Under Procedure

↓

Modified

↓

Saved

↓

Archived
```

---

# 28. Data Organization

```
Patient

├── Metadata
├── Anatomy
├── Bones
├── Teeth
├── Muscles
├── Vessels
├── Nerves
├── Implants
├── Pathologies
├── Measurements
├── Annotations
├── Surgical History
└── Rendering Assets
```

---

# 29. Future DICOM Integration

Future versions shall support

- DICOM CT Import
- MRI Import
- CBCT Import
- Segmentation
- Automatic Landmark Detection
- Surface Reconstruction
- Volume Rendering

---

# 30. AI Extensions

Future AI modules

- Automatic Anatomy Segmentation
- Tooth Identification
- Landmark Recognition
- Pathology Detection
- Implant Recommendation
- Surgical Planning
- Risk Assessment

---

# 31. Validation Requirements

The Patient Model shall support validation for

- Anatomical completeness
- Mesh integrity
- Collision accuracy
- Landmark placement
- Tooth numbering
- Bone continuity
- Implant positioning

---

# 32. Extensibility

New anatomical structures shall be addable without modifying existing patient definitions.

Future additions may include

- Salivary glands
- Sinuses
- Airway
- Lymph nodes
- Facial skin layers
- Facial expressions
- Biomechanical tissue models

---

# 33. Design Principles

1. Every anatomical structure shall be represented as an independent object with clearly defined properties and behaviors.

2. The Patient Model shall separate anatomical data, simulation behavior, and rendering assets to promote modularity.

3. Surgical modifications shall be non-destructive and fully traceable throughout a session.

4. All anatomical interactions shall occur through standardized interfaces to ensure consistency across tools and procedures.

5. The model shall support multiple levels of detail for balancing visual fidelity and performance.

6. Future patient-specific models generated from CT, CBCT, or MRI data shall integrate without requiring architectural changes.

7. The Patient Model shall serve as a reusable foundation for surgical simulation, AI-assisted planning, robotic surgery, medical education, and research.

8. All anatomical components shall be designed with extensibility in mind, allowing additional systems, tissues, or pathologies to be incorporated as the platform evolves.