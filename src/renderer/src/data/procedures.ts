import type { Procedure } from "../types/procedure";

/**
 * Seed data for the Procedure tab (ui-guidelines.md §12) — data-model.md §7
 * lists these four as its Procedure Entity examples. `recommendedToolIds`
 * is the inverse of tool-specification.md §29 "Procedure Compatibility"
 * (each tool lists which procedures it's valid for); ordered roughly by
 * when the instrument is used during the procedure, not alphabetically.
 * No procedure state machine exists yet (roadmap.md later phases) — these
 * are recommendations to equip from, not an enforced step sequence.
 */
export const PROCEDURES: Procedure[] = [
  {
    id: "wisdom-tooth-extraction",
    name: "Wisdom Tooth Extraction",
    description: "Surgical removal of an impacted or erupted third molar via flap elevation and sectioning.",
    category: "Extraction",
    difficulty: "beginner",
    estimatedDuration: 45,
    version: "1.0",
    status: "available",
    recommendedToolIds: ["syringe", "scalpel", "periosteal-elevator", "root-elevator", "bone-file", "needle-holder"],
  },
  {
    id: "dental-implant",
    name: "Dental Implant",
    description: "Placement of a titanium implant fixture into prepared bone to support a prosthetic tooth.",
    category: "Implants",
    difficulty: "intermediate",
    estimatedDuration: 90,
    version: "1.0",
    status: "available",
    recommendedToolIds: ["syringe", "scalpel", "surgical-drill", "implant-placement-tool", "screwdriver", "needle-holder"],
  },
  {
    id: "bone-grafting",
    name: "Bone Grafting",
    description: "Augmentation of deficient alveolar bone with graft material to support future implant placement.",
    category: "Bone",
    difficulty: "advanced",
    estimatedDuration: 120,
    version: "1.0",
    status: "available",
    recommendedToolIds: ["scalpel", "surgical-drill", "rongeur", "bone-file", "bone-elevator", "needle-holder"],
  },
  {
    id: "orthognathic-surgery",
    name: "Orthognathic Surgery",
    description: "Corrective repositioning of the maxilla and/or mandible to resolve jaw and bite misalignment.",
    category: "Reconstructive",
    difficulty: "advanced",
    estimatedDuration: 240,
    version: "1.0",
    status: "available",
    recommendedToolIds: ["scalpel", "osteotome", "bone-saw", "surgical-drill", "screwdriver", "needle-holder"],
  },

  // Added for the Treatment Recommendation panel (patient-model-
  // specification.md §18's 8 Pathology conditions) — the 4 procedures
  // above only cover Impacted Tooth/Missing Tooth/Bone Loss; these 5
  // cover the rest. See data/conditionTreatmentFallback.ts for the full
  // condition -> procedure mapping this establishes.
  {
    id: "fracture-repair",
    name: "Mandibular/Maxillofacial Fracture Repair",
    description: "Open reduction and internal fixation of a fractured jaw segment using bone plates and screws.",
    category: "Trauma",
    difficulty: "advanced",
    estimatedDuration: 150,
    version: "1.0",
    status: "available",
    recommendedToolIds: ["scalpel", "periosteal-elevator", "bone-elevator", "surgical-drill", "screwdriver", "needle-holder"],
  },
  {
    id: "tumor-excision",
    name: "Oral Tumor Excision",
    description: "Surgical removal of a benign or malignant oral/maxillofacial tumor with margin control.",
    category: "Oncologic",
    difficulty: "advanced",
    estimatedDuration: 180,
    version: "1.0",
    status: "available",
    recommendedToolIds: ["scalpel", "tissue-forceps", "hemostatic-forceps", "rongeur", "suction-tip", "needle-holder"],
  },
  {
    id: "cyst-enucleation",
    name: "Cyst Enucleation",
    description: "Complete surgical removal of an odontogenic or soft-tissue cyst and its lining.",
    category: "Reconstructive",
    difficulty: "intermediate",
    estimatedDuration: 75,
    version: "1.0",
    status: "available",
    recommendedToolIds: ["scalpel", "periosteal-elevator", "bone-elevator", "suction-tip", "irrigation-tip", "needle-holder"],
  },
  {
    id: "infection-drainage",
    name: "Odontogenic Infection Incision & Drainage",
    description: "Incision and drainage of an odontogenic abscess with irrigation to control spreading infection.",
    category: "Trauma",
    difficulty: "beginner",
    estimatedDuration: 30,
    version: "1.0",
    status: "available",
    recommendedToolIds: ["syringe", "scalpel", "hemostatic-forceps", "suction-tip", "irrigation-tip", "antiseptic-solution"],
  },
  {
    id: "implant-revision",
    name: "Dental Implant Revision",
    description: "Removal and replacement of a failed implant fixture, including peri-implant bone debridement.",
    category: "Implants",
    difficulty: "advanced",
    estimatedDuration: 100,
    version: "1.0",
    status: "available",
    recommendedToolIds: ["scalpel", "implant-driver", "surgical-drill", "rongeur", "implant-placement-tool", "screwdriver"],
  },
];
