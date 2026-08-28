"""
Generates src/renderer/public/models/tools/instruments.glb — the surgical
instrument archetypes the 3D scene renders instead of a capsule.

Run headless (never against an interactive session, so in-progress work in an
open Blender window is untouched):

    /Applications/Blender.app/Contents/MacOS/Blender --background \
        --python tools/generate-instruments.py

Committed as a generator rather than a hand-modelled asset: eight parametric
instruments are exactly the kind of thing a script does well, it re-runs after a
tweak, and the shapes diff in review. Blender 5.2 LTS.

=========================== CONVENTIONS ===========================
Every archetype MUST honour these; the renderer relies on all three.

1. TIP AT ORIGIN, SHAFT ALONG +Z IN BLENDER -> +Y IN THE EXPORTED GLB.
   Built along Blender's Z (its up axis, and the axis its cylinder/cone
   primitives already point down), because export_yup=True maps Blender Z to
   glTF Y. Building along Blender Y instead lands the shaft on glTF -Z and the
   renderer's setFromUnitVectors(Y_AXIS, ...) silently aims the wrong way.
   scene/HandToolProjector.tsx tracks a single point that is collision-tested
   and leaves marks. Authoring the tip at the origin makes the thing you see
   touching the tissue exactly the thing that collides — and means rotation
   happens about the tip, which is how a real instrument pivots in the hand.
   (The old capsule was CENTRED on that point, so half of it sat buried inside
   the anatomy during contact.)

2. NORMALISED TO 1.0 UNIT LONG, extending from z=0 to z=+1 (y=0..+1 in GLB).
   scene/toolModel.ts scales by each tool's real mm dimensions.

3. MOVING PARTS ARE NAMED CHILD NODES.
   scene/toolAnimation.ts drives them by name: "bit", "plunger", "jaw_upper",
   "jaw_lower". Renaming one silently disables that animation, so the names are
   asserted before export.
===================================================================
"""

import math
import os
import sys

import bpy
import bmesh
from mathutils import Vector

# Kept low deliberately: these render every frame beside an ~890k-vertex skull,
# and at roughly 0.3 world units on screen nobody can see the difference.
BEVEL_SEGMENTS = 2
SHAFT_SIDES = 12

# Node names scene/toolAnimation.ts drives. Asserted before export.
ANIMATED_NODES = {"bit", "plunger", "jaw_upper", "jaw_lower"}

OUTPUT_PATH = os.path.join(
    os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
    "src", "renderer", "public", "models", "tools", "instruments.glb",
)


# --------------------------------------------------------------------------
# Blender helpers
# --------------------------------------------------------------------------

def reset_scene():
    """Empty the file. Safe because --background gives us a throwaway scene."""
    bpy.ops.wm.read_factory_settings(use_empty=True)


def cylinder(name, radius, depth, location, rotation=(0, 0, 0), vertices=SHAFT_SIDES):
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=vertices, radius=radius, depth=depth, location=location, rotation=rotation
    )
    obj = bpy.context.active_object
    obj.name = name
    return obj


def cone(name, radius1, radius2, depth, location, rotation=(0, 0, 0)):
    bpy.ops.mesh.primitive_cone_add(
        vertices=SHAFT_SIDES, radius1=radius1, radius2=radius2, depth=depth,
        location=location, rotation=rotation,
    )
    obj = bpy.context.active_object
    obj.name = name
    return obj


def box(name, size, location, rotation=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=location, rotation=rotation)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return obj


def join(name, objects):
    """Join into one mesh. Fewer draw calls, and the renderer only needs the
    animated sub-parts kept separate."""
    for obj in bpy.context.selected_objects:
        obj.select_set(False)
    for obj in objects:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]
    if len(objects) > 1:
        bpy.ops.object.join()
    result = bpy.context.active_object
    result.name = name
    return result


def bevel_and_smooth(obj, width=0.004):
    """A small bevel is what stops these reading as toy primitives — it gives
    edges something to catch a highlight on, which matters more than polycount
    here because there is no environment map (see the plan)."""
    for other in bpy.context.selected_objects:
        other.select_set(False)
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    mod = obj.modifiers.new(name="Bevel", type="BEVEL")
    mod.width = width
    mod.segments = BEVEL_SEGMENTS
    mod.limit_method = "ANGLE"
    mod.angle_limit = math.radians(40)
    bpy.ops.object.modifier_apply(modifier=mod.name)
    bpy.ops.object.shade_smooth()
    if hasattr(obj.data, "use_auto_smooth"):
        obj.data.use_auto_smooth = True
        obj.data.auto_smooth_angle = math.radians(35)


def set_origin_to_bounds_top(obj):
    """Move an object's origin to the top-centre of its own bounds WITHOUT
    moving its geometry, so it rotates about that point.

    Used for the forceps jaws: they must swing about the hinge at their upper
    end, not about the instrument tip. Assigning `.location` would move the jaw
    itself; only origin_set re-pivots. Goes via the 3D cursor because that
    handles the jaws' existing rotation correctly, which naive vertex
    translation would not.
    """
    hi_z = max((obj.matrix_world @ Vector(c)).z for c in obj.bound_box)
    centre_x = sum((obj.matrix_world @ Vector(c)).x for c in obj.bound_box) / 8
    centre_y = sum((obj.matrix_world @ Vector(c)).y for c in obj.bound_box) / 8

    for other in bpy.context.selected_objects:
        other.select_set(False)
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.context.scene.cursor.location = (centre_x, centre_y, hi_z)
    bpy.ops.object.origin_set(type="ORIGIN_CURSOR")
    bpy.context.scene.cursor.location = (0, 0, 0)


# Animated children needing a real pivot rather than the instrument tip. The
# drill bit and syringe plunger already sit on their axis of motion, so only
# the hinged jaws need re-pivoting.
PIVOT_AT_TOP = {"jaw_upper", "jaw_lower"}


def normalise(root, children=()):
    """Enforce conventions 1 + 2: tip at origin, shaft +Z, exactly 1.0 long.

    Measured across the root AND its animated children so a protruding needle
    or drill bit counts toward the extent — otherwise archetypes would end up
    at inconsistent real lengths.
    """
    parts = [root, *children]

    def world_bounds():
        lo = Vector((1e9, 1e9, 1e9))
        hi = Vector((-1e9, -1e9, -1e9))
        for part in parts:
            for corner in part.bound_box:
                p = part.matrix_world @ Vector(corner)
                lo = Vector((min(lo.x, p.x), min(lo.y, p.y), min(lo.z, p.z)))
                hi = Vector((max(hi.x, p.x), max(hi.y, p.y), max(hi.z, p.z)))
        return lo, hi

    lo, hi = world_bounds()
    span = hi.z - lo.z
    if span < 1e-6:
        raise RuntimeError(f"{root.name}: zero length along Z")

    scale = 1.0 / span
    for part in parts:
        part.location = (
            (part.location.x - (lo.x + hi.x) / 2) * scale,
            (part.location.y - (lo.y + hi.y) / 2) * scale,
            (part.location.z - lo.z) * scale,
        )
        part.scale = tuple(s * scale for s in part.scale)

    for part in parts:
        for other in bpy.context.selected_objects:
            other.select_set(False)
        part.select_set(True)
        bpy.context.view_layer.objects.active = part
        # Rotation is applied too, so every exported node lands at identity.
        # bpy.ops.object.join() adopts the ACTIVE object's transform, and some
        # archetypes are joined onto a rotated part (the forceps hinge), which
        # otherwise leaves a -90 deg rotation baked on the root node. World
        # space would still be correct, but the renderer composes its own
        # quaternion onto these nodes, so identity is the safer contract.
        bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

    # After transform_apply every origin sits at the world origin (the tip).
    # Correct for parts moving along their own axis, but hinged parts need
    # their real pivot restored — so this must run after, not before.
    for child in children:
        if child.name in PIVOT_AT_TOP:
            set_origin_to_bounds_top(child)

    for child in children:
        child.parent = root
        child.matrix_parent_inverse = root.matrix_world.inverted()


def steel_material():
    """One shared material. The renderer clones it per instance and tints
    emissive by contact state, so these are just the steel base values.

    Deliberately NOT a mirror finish: the scene has no environment map (adding
    one would alter the already-approved patient meshes), and metalness near
    1.0 with no envMap renders almost black. Moderate metalness with low
    roughness reads as brushed surgical steel under the existing three lights.
    """
    mat = bpy.data.materials.new(name="SurgicalSteel")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (0.78, 0.81, 0.85, 1.0)
    bsdf.inputs["Metallic"].default_value = 0.45
    bsdf.inputs["Roughness"].default_value = 0.30
    return mat


# --------------------------------------------------------------------------
# Archetypes — each returns (root, [animated children]).
#
# Built tip-at-origin growing along +Z (Blender's up, and the default axis of
# its cylinder/cone primitives, which is why none of these need a rotation).
# normalise() then scales each to exactly 1.0 long, and export_yup maps Z to
# glTF +Y. Boxes are sized (width, thickness, length).
# --------------------------------------------------------------------------

def build_blade():
    """Scalpel/osteotome/chisel — knurled handle plus a flat tapered blade."""
    blade = box("blade_edge", (0.030, 0.004, 0.16), (0, 0, 0.08))
    # Taper the cutting edge to a point at the origin.
    bm = bmesh.new()
    bm.from_mesh(blade.data)
    for v in bm.verts:
        if v.co.z < 0:
            v.co.x *= 0.15
            v.co.y *= 0.35
    bm.to_mesh(blade.data)
    bm.free()

    neck = cylinder("blade_neck", 0.018, 0.10, (0, 0, 0.20))
    handle = cylinder("blade_handle", 0.030, 0.52, (0, 0, 0.50))
    butt = cone("blade_butt", 0.030, 0.016, 0.10, (0, 0, 0.80))

    root = join("blade", [blade, neck, handle, butt])
    bevel_and_smooth(root, width=0.003)
    return root, []


def build_rotary():
    """Surgical drill/burr — body, collet, and a spinning `bit`."""
    bit = cylinder("bit", 0.012, 0.16, (0, 0, 0.08), vertices=8)
    head = cone("rotary_head", 0.020, 0.030, 0.10, (0, 0, 0.21))
    body = cylinder("rotary_body", 0.046, 0.46, (0, 0, 0.49))
    grip = cylinder("rotary_grip", 0.052, 0.16, (0, 0, 0.62))
    tail = cone("rotary_tail", 0.046, 0.030, 0.10, (0, 0, 0.77))

    root = join("rotary", [head, body, grip, tail])
    bevel_and_smooth(root, width=0.004)
    bevel_and_smooth(bit, width=0.002)
    # The bit already sits on x=0,y=0 — i.e. on the shaft axis — so spinning it
    # about its own Z after normalise is exactly the right motion.
    return root, [bit]


def build_forceps():
    """Hinged arms with `jaw_upper` / `jaw_lower` that the animator closes."""
    jaw_upper = box("jaw_upper", (0.012, 0.010, 0.22), (0.016, 0, 0.11), rotation=(0, math.radians(5), 0))
    jaw_lower = box("jaw_lower", (0.012, 0.010, 0.22), (-0.016, 0, 0.11), rotation=(0, math.radians(-5), 0))
    hinge = cylinder("forceps_hinge", 0.026, 0.030, (0, 0, 0.24), rotation=(0, math.radians(90), 0))
    arm_a = box("forceps_arm_a", (0.014, 0.020, 0.40), (0.020, 0, 0.44), rotation=(0, math.radians(3), 0))
    arm_b = box("forceps_arm_b", (0.014, 0.020, 0.40), (-0.020, 0, 0.44), rotation=(0, math.radians(-3), 0))
    bow = cylinder("forceps_bow", 0.030, 0.024, (0, 0, 0.65), rotation=(0, math.radians(90), 0))

    root = join("forceps", [hinge, arm_a, arm_b, bow])
    bevel_and_smooth(root, width=0.003)
    for jaw in (jaw_upper, jaw_lower):
        bevel_and_smooth(jaw, width=0.002)
    # Their pivot (the hinge, at the jaws' upper end) is restored by normalise
    # via PIVOT_AT_TOP — it must happen after transform_apply, not here.
    return root, [jaw_upper, jaw_lower]


def build_syringe():
    """Barrel, needle, and a `plunger` that depresses while injecting."""
    needle = cylinder("syringe_needle", 0.005, 0.26, (0, 0, 0.13), vertices=8)
    hub = cone("syringe_hub", 0.008, 0.020, 0.06, (0, 0, 0.29))
    barrel = cylinder("syringe_barrel", 0.040, 0.42, (0, 0, 0.53))
    flange = cylinder("syringe_flange", 0.062, 0.016, (0, 0, 0.74))

    plunger_rod = cylinder("plunger_rod", 0.014, 0.22, (0, 0, 0.85))
    plunger_thumb = cylinder("plunger_thumb", 0.048, 0.014, (0, 0, 0.96))
    plunger = join("plunger", [plunger_rod, plunger_thumb])

    root = join("syringe", [needle, hub, barrel, flange])
    bevel_and_smooth(root, width=0.002)
    bevel_and_smooth(plunger, width=0.002)
    return root, [plunger]


def build_driver():
    """Implant driver / screwdriver — handle plus hex shaft."""
    tip = cone("driver_tip", 0.010, 0.016, 0.08, (0, 0, 0.04))
    shaft = cylinder("driver_shaft", 0.016, 0.38, (0, 0, 0.27), vertices=6)
    collar = cylinder("driver_collar", 0.034, 0.030, (0, 0, 0.47))
    handle = cylinder("driver_handle", 0.052, 0.42, (0, 0, 0.69), vertices=8)
    cap = cone("driver_cap", 0.052, 0.030, 0.08, (0, 0, 0.94))

    root = join("driver", [tip, shaft, collar, handle, cap])
    bevel_and_smooth(root, width=0.004)
    return root, []


def build_probe():
    """Slim graduated shaft for measurement tools — non-damaging, so blunt."""
    ball = cone("probe_ball", 0.010, 0.014, 0.03, (0, 0, 0.015))
    shaft = cylinder("probe_shaft", 0.010, 0.60, (0, 0, 0.33), vertices=8)
    bands = [
        cylinder(f"probe_band_{i}", 0.014, 0.012, (0, 0, 0.14 + i * 0.13), vertices=8)
        for i in range(4)
    ]
    handle = cylinder("probe_handle", 0.028, 0.30, (0, 0, 0.79))

    root = join("probe", [ball, shaft, *bands, handle])
    bevel_and_smooth(root, width=0.002)
    return root, []


def build_retractor():
    """Curved hook — holds tissue aside rather than cutting it."""
    segments = []
    for i in range(7):
        t = i / 6.0
        angle = math.radians(95) * t
        radius = 0.13
        segments.append(box(
            f"retractor_hook_{i}",
            (0.052, 0.008, 0.045),
            (radius * math.sin(angle) - 0.02, 0, radius * (1 - math.cos(angle))),
            rotation=(0, angle, 0),
        ))
    shaft = cylinder("retractor_shaft", 0.018, 0.52, (0, 0, 0.42))
    handle = box("retractor_handle", (0.060, 0.016, 0.22), (0, 0, 0.78))

    root = join("retractor", [*segments, shaft, handle])
    bevel_and_smooth(root, width=0.003)
    return root, []


def build_generic():
    """Fallback for tools with no surgical action (lighting, camera,
    annotation, utility entries). A clean pen form — still an instrument, and
    far better than the capsule every one of them used to render as."""
    tip = cone("generic_tip", 0.006, 0.020, 0.10, (0, 0, 0.05))
    body = cylinder("generic_body", 0.026, 0.62, (0, 0, 0.41))
    grip = cylinder("generic_grip", 0.032, 0.20, (0, 0, 0.30))
    cap = cone("generic_cap", 0.026, 0.014, 0.08, (0, 0, 0.76))

    root = join("generic", [tip, body, grip, cap])
    bevel_and_smooth(root, width=0.003)
    return root, []


ARCHETYPES = [
    ("blade", build_blade),
    ("rotary", build_rotary),
    ("forceps", build_forceps),
    ("syringe", build_syringe),
    ("driver", build_driver),
    ("probe", build_probe),
    ("retractor", build_retractor),
    ("generic", build_generic),
]


def main():
    reset_scene()
    material = steel_material()

    built = []
    for name, builder in ARCHETYPES:
        root, children = builder()
        root.name = name
        normalise(root, children)
        for part in (root, *children):
            part.data.materials.clear()
            part.data.materials.append(material)
        built.append((root, children))
        print(f"  built {name} ({len(root.data.polygons)} faces)")

    # Conventions 1 and 2 are load-bearing for the renderer, so verify rather
    # than trust — a silent regression here shows up as instruments floating
    # off the tissue, which is hard to trace back to this script.
    for root, children in built:
        corners = [
            (p.matrix_world @ Vector(c)).z
            for p in (root, *children) for c in p.bound_box
        ]
        lo_z, hi_z = min(corners), max(corners)
        if abs(lo_z) > 1e-3:
            raise RuntimeError(f"{root.name}: tip not at origin (min Z = {lo_z:.4f})")
        if abs(hi_z - 1.0) > 1e-3:
            raise RuntimeError(f"{root.name}: not 1.0 long (max Z = {hi_z:.4f})")

    exported_animated = {c.name for _, children in built for c in children}
    unexpected = exported_animated - ANIMATED_NODES
    if unexpected:
        raise RuntimeError(f"animated nodes outside the agreed set: {sorted(unexpected)}")
    print(f"  animated nodes: {sorted(exported_animated)}")

    os.makedirs(os.path.dirname(OUTPUT_PATH), exist_ok=True)
    bpy.ops.export_scene.gltf(
        filepath=OUTPUT_PATH,
        export_format="GLB",
        export_apply=True,
        export_yup=True,
        use_selection=False,
    )
    size_kb = os.path.getsize(OUTPUT_PATH) / 1024
    print(f"\nwrote {OUTPUT_PATH} ({size_kb:.0f} KB)")


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:  # noqa: BLE001 - surface the real reason to the CLI
        print(f"\nFAILED: {exc}", file=sys.stderr)
        raise
