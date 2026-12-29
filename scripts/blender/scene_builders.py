"""
Reusable procedural 3D scene builders for headless Blender (`bpy`).

All builders create clean dark-studio 3D compositions (metallic, smoked glass,
and mood-tinted emissive accents) with smooth animated hero motion and camera
choreography so topic videos look bespoke without requiring manual modeling.
"""

from __future__ import annotations

import math
from typing import Any


def hex_to_rgba(hex_color: str, alpha: float = 1.0) -> tuple[float, float, float, float]:
    h = hex_color.lstrip("#")
    if len(h) != 6:
        h = "f59e0b"
    return (
        int(h[0:2], 16) / 255.0,
        int(h[2:4], 16) / 255.0,
        int(h[4:6], 16) / 255.0,
        alpha,
    )


def make_material(
    bpy: Any,
    name: str,
    base_color: tuple[float, float, float, float],
    metallic: float = 0.8,
    roughness: float = 0.2,
    emission_color: tuple[float, float, float, float] | None = None,
    emission_strength: float = 0.0,
    transmission: float = 0.0,
) -> Any:
    mat = bpy.data.materials.new(name=name)
    if hasattr(mat, "use_nodes") and not mat.use_nodes:
        mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = base_color
        bsdf.inputs["Roughness"].default_value = roughness
        if "Metallic" in bsdf.inputs:
            bsdf.inputs["Metallic"].default_value = metallic
        if transmission > 0 and "Transmission Weight" in bsdf.inputs:
            bsdf.inputs["Transmission Weight"].default_value = transmission
        elif transmission > 0 and "Transmission" in bsdf.inputs:
            bsdf.inputs["Transmission"].default_value = transmission
        if emission_color and emission_strength > 0:
            if "Emission Color" in bsdf.inputs:
                bsdf.inputs["Emission Color"].default_value = emission_color
                bsdf.inputs["Emission Strength"].default_value = emission_strength
            elif "Emission" in bsdf.inputs:
                bsdf.inputs["Emission"].default_value = emission_color
    return mat


def add_bevel(obj: Any, width: float = 0.04, segments: int = 3) -> None:
    mod = obj.modifiers.new(name="Bevel", type="BEVEL")
    mod.width = width
    mod.segments = segments


def keyframe_transform(
    obj: Any,
    frame: int,
    location: tuple[float, float, float] | None = None,
    rotation: tuple[float, float, float] | None = None,
    scale: tuple[float, float, float] | None = None,
) -> None:
    if location is not None:
        obj.location = location
        obj.keyframe_insert(data_path="location", frame=frame)
    if rotation is not None:
        obj.rotation_euler = rotation
        obj.keyframe_insert(data_path="rotation_euler", frame=frame)
    if scale is not None:
        obj.scale = scale
        obj.keyframe_insert(data_path="scale", frame=frame)


def build_studio_base(bpy: Any, mathutils: Any, accent_hex: str) -> tuple[Any, tuple[float, float, float, float]]:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    accent = hex_to_rgba(accent_hex)

    # World backdrop
    world = bpy.data.worlds.new("StudioWorld")
    scene.world = world
    if hasattr(world, "use_nodes") and not world.use_nodes:
        world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs[0].default_value = (0.012, 0.018, 0.036, 1.0)
        bg.inputs[1].default_value = 0.85

    # Glossy studio floor
    bpy.ops.mesh.primitive_plane_add(size=24.0, location=(0.0, 0.0, -1.5))
    floor = bpy.context.active_object
    floor.name = "StudioFloor"
    floor.data.materials.append(
        make_material(bpy, "FloorMat", (0.018, 0.025, 0.048, 1.0), metallic=0.72, roughness=0.22)
    )

    # Subtle glowing grid strips on floor
    grid_mat = make_material(
        bpy,
        "FloorGridMat",
        (0.08, 0.14, 0.24, 1.0),
        metallic=0.4,
        roughness=0.3,
        emission_color=accent,
        emission_strength=0.45,
    )
    for idx in range(-3, 4):
        offset = idx * 1.4
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(offset, 0.0, -1.495), scale=(0.012, 5.2, 0.005))
        line_y = bpy.context.active_object
        line_y.data.materials.append(grid_mat)
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, offset, -1.495), scale=(5.2, 0.012, 0.005))
        line_x = bpy.context.active_object
        line_x.data.materials.append(grid_mat)

    # 3-point studio lighting
    target = mathutils.Vector((0.0, 0.0, 0.2))
    lights = [
        ("KeyLight", "AREA", 280.0, 4.2, (1.0, 0.97, 0.92), (4.0, -4.0, 4.8)),
        ("RimLight", "AREA", 460.0, 3.6, accent[:3], (-3.8, 3.2, 3.0)),
        ("FillLight", "POINT", 95.0, 1.0, (0.62, 0.8, 1.0), (-3.8, -2.8, 1.4)),
    ]
    for name, ltype, energy, size, color, loc in lights:
        ldata = bpy.data.lights.new(name=name, type=ltype)
        ldata.energy = energy
        if ltype == "AREA":
            ldata.size = size
        ldata.color = color
        lobj = bpy.data.objects.new(name=name, object_data=ldata)
        scene.collection.objects.link(lobj)
        lobj.location = loc
        direction = target - lobj.location
        lobj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()

    return scene, accent


def setup_camera(
    bpy: Any,
    mathutils: Any,
    scene: Any,
    total_frames: int,
    move: str = "push-in",
    target_pos: tuple[float, float, float] = (0.0, 0.0, 0.15),
) -> Any:
    cam_data = bpy.data.cameras.new(name="MainCamera")
    cam_data.lens = 48.0
    cam_obj = bpy.data.objects.new("MainCamera", cam_data)
    scene.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    target = mathutils.Vector(target_pos)
    moves = {
        "push-in": (mathutils.Vector((0.0, -6.6, 1.8)), mathutils.Vector((0.35, -5.0, 1.35))),
        "orbit-left": (mathutils.Vector((2.1, -5.9, 1.7)), mathutils.Vector((-1.5, -5.4, 1.4))),
        "orbit-right": (mathutils.Vector((-2.1, -5.9, 1.7)), mathutils.Vector((1.5, -5.4, 1.4))),
        "top-tilt": (mathutils.Vector((0.0, -5.6, 3.8)), mathutils.Vector((0.2, -4.6, 1.8))),
        "pull-out": (mathutils.Vector((0.0, -4.6, 1.2)), mathutils.Vector((-0.4, -6.8, 2.0))),
    }
    start_pos, end_pos = moves.get(move, moves["push-in"])

    for f_num, pos in ((1, start_pos), (max(2, total_frames), end_pos)):
        cam_obj.location = pos
        cam_obj.rotation_euler = (target - pos).to_track_quat("-Z", "Y").to_euler()
        cam_obj.keyframe_insert(data_path="location", frame=f_num)
        cam_obj.keyframe_insert(data_path="rotation_euler", frame=f_num)

    return cam_obj


def add_map_pin(
    bpy: Any,
    location: tuple[float, float, float],
    scale: float,
    accent: tuple[float, float, float, float],
    name_prefix: str = "Pin",
) -> Any:
    body_mat = make_material(
        bpy, f"{name_prefix}_Mat", (0.08, 0.1, 0.16, 1.0), metallic=0.88, roughness=0.14,
        emission_color=accent, emission_strength=1.25,
    )
    core_mat = make_material(
        bpy, f"{name_prefix}_CoreMat", (0.95, 0.98, 1.0, 1.0), metallic=0.2, roughness=0.12,
        emission_color=(1.0, 1.0, 1.0, 1.0), emission_strength=1.6,
    )
    bpy.ops.mesh.primitive_cone_add(
        vertices=32, radius1=0.45 * scale, radius2=0.0, depth=1.05 * scale,
        location=(location[0], location[1], location[2] - 0.15 * scale),
        rotation=(math.radians(180), 0.0, 0.0),
    )
    cone = bpy.context.active_object
    cone.name = f"{name_prefix}_Tip"
    cone.data.materials.append(body_mat)
    bpy.ops.object.shade_smooth()

    bpy.ops.mesh.primitive_uv_sphere_add(
        segments=28, ring_count=16, radius=0.48 * scale,
        location=(location[0], location[1], location[2] + 0.42 * scale),
    )
    head = bpy.context.active_object
    head.name = f"{name_prefix}_Head"
    head.data.materials.append(body_mat)
    bpy.ops.object.shade_smooth()

    bpy.ops.mesh.primitive_uv_sphere_add(
        segments=20, ring_count=12, radius=0.2 * scale,
        location=(location[0], location[1] - 0.34 * scale, location[2] + 0.42 * scale),
    )
    core = bpy.context.active_object
    core.name = f"{name_prefix}_Core"
    core.data.materials.append(core_mat)
    bpy.ops.object.shade_smooth()

    bpy.ops.object.empty_add(location=location)
    parent = bpy.context.active_object
    parent.name = f"{name_prefix}_Root"
    # Update depsgraph so matrix_world reflects `location` before computing inverse
    bpy.context.view_layer.update()
    for child in (cone, head, core):
        child.parent = parent
        child.matrix_parent_inverse = parent.matrix_world.inverted()
    return parent


def build_map_pin_radar(
    bpy: Any, accent: tuple[float, float, float, float], total_frames: int, variant: str = "hero"
) -> None:
    ring_mat = make_material(
        bpy, "RadarRingMat", accent, metallic=0.3, roughness=0.2,
        emission_color=accent, emission_strength=2.2 if variant != "missing" else 1.1,
    )
    for idx in range(3):
        base_r = 0.8 + idx * 0.65
        bpy.ops.mesh.primitive_torus_add(
            major_radius=base_r, minor_radius=0.028, location=(0.0, 0.0, -1.35 + idx * 0.01)
        )
        ring = bpy.context.active_object
        ring.name = f"RadarRing_{idx + 1}"
        ring.data.materials.append(ring_mat)
        keyframe_transform(ring, 1, scale=(0.75, 0.75, 1.0))
        keyframe_transform(ring, max(2, total_frames), scale=(1.28 + idx * 0.08, 1.28 + idx * 0.08, 1.0))

    pin = add_map_pin(bpy, (0.0, 0.0, 0.35), 1.35, accent, "MainPin")
    keyframe_transform(pin, 1, location=(0.0, 0.0, 0.15), rotation=(0.0, 0.0, math.radians(-18)))
    keyframe_transform(pin, max(2, total_frames // 2), location=(0.0, 0.0, 0.55), rotation=(0.0, 0.0, math.radians(10)))
    keyframe_transform(pin, max(3, total_frames), location=(0.0, 0.0, 0.32), rotation=(0.0, 0.0, math.radians(28)))


def build_top3_podium(
    bpy: Any, accent: tuple[float, float, float, float], total_frames: int, variant: str = "rank"
) -> None:
    specs = [(-1.35, 1.35, 0.45), (0.0, 2.35, 1.0), (1.35, 1.05, 0.32)]
    for idx, (x, height, glow) in enumerate(specs, 1):
        mat = make_material(
            bpy, f"Podium_{idx}", (0.06, 0.09, 0.16, 1.0), metallic=0.86, roughness=0.16,
            emission_color=accent, emission_strength=glow * 1.4 if idx == 2 else glow * 0.45,
        )
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(x, 0.0, -1.5 + height / 2.0))
        pillar = bpy.context.active_object
        pillar.name = f"Podium_{idx}"
        pillar.scale = (0.95, 0.95, height)
        add_bevel(pillar, 0.04, 3)
        pillar.data.materials.append(mat)
        keyframe_transform(pillar, 1, scale=(0.95, 0.95, 0.25))
        keyframe_transform(pillar, max(2, int(total_frames * 0.45)), scale=(0.95, 0.95, height))

        pin_accent = (0.2, 0.24, 0.32, 1.0) if (variant == "missing" and idx == 2) else accent
        pin = add_map_pin(bpy, (x, 0.0, -1.5 + height + 0.52), 0.52 if idx == 2 else 0.38, pin_accent, f"RankPin_{idx}")
        keyframe_transform(pin, 1, location=(x, 0.0, -1.5 + height + 0.25))
        keyframe_transform(pin, max(2, total_frames), location=(x, 0.0, -1.5 + height + 0.72), rotation=(0.0, 0.0, math.radians(40)))


def build_competitor_route(
    bpy: Any, accent: tuple[float, float, float, float], total_frames: int
) -> None:
    competitor_mat = make_material(
        bpy, "CompetitorTower", (0.12, 0.06, 0.08, 1.0), metallic=0.85, roughness=0.16,
        emission_color=accent, emission_strength=1.55,
    )
    dim_mat = make_material(bpy, "DimShop", (0.06, 0.07, 0.1, 1.0), metallic=0.7, roughness=0.45)

    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(-1.45, 0.3, -0.65), scale=(0.9, 0.9, 1.7))
    shop = bpy.context.active_object
    shop.data.materials.append(dim_mat)
    add_bevel(shop, 0.04, 2)

    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(1.45, 0.3, -0.25), scale=(1.05, 1.05, 2.5))
    comp = bpy.context.active_object
    comp.data.materials.append(competitor_mat)
    add_bevel(comp, 0.05, 3)

    # Moving customer orb racing toward competitor
    orb_mat = make_material(
        bpy, "CustomerOrb", (1.0, 0.98, 0.92, 1.0), metallic=0.2, roughness=0.1,
        emission_color=accent, emission_strength=3.0,
    )
    for i in range(3):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.18, location=(-1.2, -1.6, -1.1))
        orb = bpy.context.active_object
        orb.data.materials.append(orb_mat)
        f_start = max(1, 1 + i * max(4, total_frames // 7))
        f_end = min(total_frames, f_start + max(10, total_frames // 2))
        keyframe_transform(orb, f_start, location=(-0.9, -1.8, -1.1))
        keyframe_transform(orb, (f_start + f_end) // 2, location=(0.25, -0.6, -0.65))
        keyframe_transform(orb, f_end, location=(1.45, 0.1, -0.25))


def build_bar_grid_calls(
    bpy: Any, accent: tuple[float, float, float, float], total_frames: int
) -> None:
    mat_hi = make_material(
        bpy, "CallBarHi", accent, metallic=0.7, roughness=0.18,
        emission_color=accent, emission_strength=1.5,
    )
    mat_lo = make_material(bpy, "CallBarLo", (0.08, 0.1, 0.16, 1.0), metallic=0.8, roughness=0.35)
    for row in range(3):
        for col in range(3):
            x = (col - 1) * 0.95
            y = (row - 1) * 0.95
            is_top = row == 2 or col == 2
            h = 2.1 if (row == 2 and col == 1) else (1.55 if is_top else 0.55)
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=(x, y, -1.5 + h / 2.0))
            bar = bpy.context.active_object
            bar.data.materials.append(mat_hi if is_top else mat_lo)
            add_bevel(bar, 0.03, 2)
            keyframe_transform(bar, 1, scale=(0.55, 0.55, 0.12))
            keyframe_transform(bar, max(2, int(total_frames * 0.65)), scale=(0.55, 0.55, h))


def build_zero_ads_shield(
    bpy: Any, accent: tuple[float, float, float, float], total_frames: int
) -> None:
    shield_mat = make_material(
        bpy, "ShieldMat", (0.05, 0.12, 0.14, 1.0), metallic=0.92, roughness=0.14,
        emission_color=accent, emission_strength=0.9,
    )
    ring_mat = make_material(
        bpy, "ShieldRingMat", accent, metallic=0.6, roughness=0.15,
        emission_color=accent, emission_strength=2.2,
    )
    bpy.ops.mesh.primitive_cylinder_add(vertices=6, radius=1.15, depth=0.22, location=(0.0, 0.0, 0.25), rotation=(math.radians(90), 0.0, 0.0))
    hex_body = bpy.context.active_object
    hex_body.data.materials.append(shield_mat)
    add_bevel(hex_body, 0.05, 3)

    bpy.ops.mesh.primitive_torus_add(major_radius=1.55, minor_radius=0.045, location=(0.0, 0.0, 0.25))
    ring = bpy.context.active_object
    ring.data.materials.append(ring_mat)

    keyframe_transform(hex_body, 1, rotation=(math.radians(90), math.radians(-18), 0.0))
    keyframe_transform(hex_body, max(2, total_frames), rotation=(math.radians(90), math.radians(22), 0.0))
    keyframe_transform(ring, 1, rotation=(math.radians(65), 0.0, 0.0))
    keyframe_transform(ring, max(2, total_frames), rotation=(math.radians(65), math.radians(120), math.radians(45)))


def build_hub_network_4(
    bpy: Any, accent: tuple[float, float, float, float], total_frames: int
) -> None:
    hub_mat = make_material(
        bpy, "HubMat", accent, metallic=0.85, roughness=0.12,
        emission_color=accent, emission_strength=1.9,
    )
    node_mat = make_material(
        bpy, "SatNodeMat", (0.08, 0.14, 0.22, 1.0), metallic=0.86, roughness=0.16,
        emission_color=accent, emission_strength=0.95,
    )
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=0.68, location=(0.0, 0.0, 0.35))
    hub = bpy.context.active_object
    hub.data.materials.append(hub_mat)
    bpy.ops.object.shade_smooth()
    keyframe_transform(hub, 1, rotation=(0.0, 0.0, 0.0))
    keyframe_transform(hub, max(2, total_frames), rotation=(0.0, math.radians(45), math.radians(120)))

    offsets = [(-1.55, 0.0, 1.05), (1.55, 0.0, 1.05), (-1.55, 0.0, -0.35), (1.55, 0.0, -0.35)]
    for i, pos in enumerate(offsets):
        bpy.ops.mesh.primitive_cube_add(size=0.58, location=pos)
        node = bpy.context.active_object
        node.data.materials.append(node_mat)
        add_bevel(node, 0.05, 3)
        keyframe_transform(node, 1, scale=(0.2, 0.2, 0.2))
        keyframe_transform(node, max(2, 10 + i * 8), scale=(1.0, 1.0, 1.0))

        # Connecting beam
        mid = (pos[0] / 2.0, pos[1] / 2.0, (pos[2] + 0.35) / 2.0)
        dx, dy, dz = pos[0], pos[1], pos[2] - 0.35
        length = math.sqrt(dx * dx + dy * dy + dz * dz)
        bpy.ops.mesh.primitive_cylinder_add(radius=0.025, depth=length, location=mid)
        beam = bpy.context.active_object
        beam.data.materials.append(hub_mat)
        beam.rotation_euler = (0.0, math.atan2(dx, dz), 0.0)


def build_category_stack(
    bpy: Any, accent: tuple[float, float, float, float], total_frames: int, variant: str = "clean"
) -> None:
    hero_mat = make_material(
        bpy, "HeroCard", (0.08, 0.12, 0.2, 1.0), metallic=0.82, roughness=0.16,
        emission_color=accent, emission_strength=1.25,
    )
    muted_mat = make_material(bpy, "MutedCard", (0.06, 0.07, 0.11, 1.0), metallic=0.75, roughness=0.32)
    for i in range(4):
        is_hero = i == 0
        z = 0.55 - i * 0.42
        y = -0.35 + i * 0.28
        tilt = math.radians(0 if (is_hero or variant == "clean") else (-14 + i * 9))
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, y, z), scale=(2.35 if is_hero else 1.9, 0.1, 0.52))
        card = bpy.context.active_object
        card.data.materials.append(hero_mat if is_hero else muted_mat)
        add_bevel(card, 0.03, 2)
        keyframe_transform(card, 1, location=(0.0, y + 0.5, z), rotation=(0.0, tilt, 0.0))
        keyframe_transform(card, max(2, int(total_frames * 0.55)), location=(0.0 if is_hero else (0.45 if i % 2 else -0.45), y, z), rotation=(0.0, tilt, 0.0))


def build_photo_frames(
    bpy: Any, accent: tuple[float, float, float, float], total_frames: int
) -> None:
    frame_mat = make_material(
        bpy, "FrameBorder", accent, metallic=0.9, roughness=0.14,
        emission_color=accent, emission_strength=1.35,
    )
    glass_mat = make_material(bpy, "FrameGlass", (0.14, 0.2, 0.3, 1.0), metallic=0.1, roughness=0.06, transmission=0.65)
    positions = [(-1.3, 0.25, 0.15, -18), (0.0, -0.25, 0.45, 0), (1.3, 0.25, 0.15, 18)]
    for i, (x, y, z, rot_z) in enumerate(positions):
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(x, y, z), scale=(1.15, 0.08, 1.55))
        card = bpy.context.active_object
        card.data.materials.append(frame_mat if i == 1 else glass_mat)
        add_bevel(card, 0.035, 3)
        keyframe_transform(card, 1, location=(x * 1.25, y + 0.4, z - 0.3), rotation=(0.0, 0.0, math.radians(rot_z * 1.4)))
        keyframe_transform(card, max(2, total_frames), location=(x, y, z + 0.22), rotation=(0.0, 0.0, math.radians(rot_z * 0.7)))


def build_review_stars(
    bpy: Any, accent: tuple[float, float, float, float], total_frames: int
) -> None:
    gold_mat = make_material(
        bpy, "GoldStar", (0.98, 0.76, 0.16, 1.0), metallic=0.94, roughness=0.14,
        emission_color=(0.98, 0.76, 0.16, 1.0), emission_strength=0.95,
    )
    pill_mat = make_material(
        bpy, "ReplyPill", accent, metallic=0.5, roughness=0.2,
        emission_color=accent, emission_strength=1.4,
    )
    for i in range(5):
        x = (i - 2) * 0.72
        z = 0.78 - abs(i - 2) * 0.14
        bpy.ops.mesh.primitive_cylinder_add(vertices=5, radius=0.3, depth=0.12, location=(x, 0.0, z), rotation=(math.radians(90), 0.0, 0.0))
        star = bpy.context.active_object
        star.data.materials.append(gold_mat)
        add_bevel(star, 0.02, 2)
        keyframe_transform(star, 1, scale=(0.15, 0.15, 0.15))
        keyframe_transform(star, max(2, 8 + i * 7), scale=(1.0, 1.0, 1.0))

    # Reply speech bubble bar underneath
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, -0.25), scale=(2.5, 0.16, 0.56))
    reply = bpy.context.active_object
    reply.data.materials.append(pill_mat)
    add_bevel(reply, 0.06, 3)
    keyframe_transform(reply, 1, location=(0.0, 0.0, -0.75))
    keyframe_transform(reply, max(2, int(total_frames * 0.65)), location=(0.0, 0.0, -0.2))


def build_nap_sync_cubes(
    bpy: Any, accent: tuple[float, float, float, float], total_frames: int
) -> None:
    cube_mat = make_material(
        bpy, "NapCube", (0.06, 0.11, 0.18, 1.0), metallic=0.88, roughness=0.14,
        emission_color=accent, emission_strength=0.95,
    )
    rail_mat = make_material(
        bpy, "NapRail", accent, metallic=0.4, roughness=0.2,
        emission_color=accent, emission_strength=2.2,
    )
    bpy.ops.mesh.primitive_cylinder_add(radius=0.04, depth=3.6, location=(0.0, 0.0, 0.25), rotation=(0.0, math.radians(90), 0.0))
    rail = bpy.context.active_object
    rail.data.materials.append(rail_mat)

    for idx, x in enumerate((-1.35, 0.0, 1.35)):
        bpy.ops.mesh.primitive_cube_add(size=0.85, location=(x, 0.0, 0.25))
        cube = bpy.context.active_object
        cube.data.materials.append(cube_mat)
        add_bevel(cube, 0.06, 3)
        keyframe_transform(cube, 1, location=(x, 0.0, 0.85 if idx % 2 else -0.35), rotation=(0.0, 0.0, math.radians(25)))
        keyframe_transform(cube, max(2, int(total_frames * 0.6)), location=(x, 0.0, 0.25), rotation=(0.0, 0.0, 0.0))


def build_growth_chart(
    bpy: Any, accent: tuple[float, float, float, float], total_frames: int
) -> None:
    bar_mat = make_material(
        bpy, "GrowthBar", accent, metallic=0.78, roughness=0.16,
        emission_color=accent, emission_strength=1.4,
    )
    heights = [0.65, 1.1, 1.7, 2.35, 3.05]
    for i, h in enumerate(heights):
        x = (i - 2) * 0.72
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(x, 0.0, -1.5 + h / 2.0))
        bar = bpy.context.active_object
        bar.data.materials.append(bar_mat)
        add_bevel(bar, 0.03, 2)
        keyframe_transform(bar, 1, scale=(0.48, 0.48, 0.1))
        keyframe_transform(bar, max(2, int(total_frames * (0.28 + i * 0.12))), scale=(0.48, 0.48, h))

    # Upward arrow cone
    bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=0.36, depth=0.65, location=(1.44, -0.35, 1.95))
    arrow = bpy.context.active_object
    arrow.data.materials.append(
        make_material(bpy, "ArrowTip", (1.0, 1.0, 1.0, 1.0), metallic=0.3, roughness=0.1, emission_color=accent, emission_strength=2.8)
    )
    keyframe_transform(arrow, 1, location=(1.44, -0.35, 0.6))
    keyframe_transform(arrow, max(2, total_frames), location=(1.44, -0.35, 2.2))


def build_save_bookmark(
    bpy: Any, accent: tuple[float, float, float, float], total_frames: int
) -> None:
    bm_mat = make_material(
        bpy, "BookmarkMat", (0.12, 0.1, 0.08, 1.0), metallic=0.9, roughness=0.14,
        emission_color=accent, emission_strength=1.25,
    )
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, 0.35), scale=(1.35, 0.22, 2.15))
    bm = bpy.context.active_object
    bm.data.materials.append(bm_mat)
    add_bevel(bm, 0.05, 3)
    keyframe_transform(bm, 1, location=(0.0, 0.0, 0.1), rotation=(math.radians(8), math.radians(-18), 0.0))
    keyframe_transform(bm, max(2, total_frames), location=(0.0, 0.0, 0.52), rotation=(math.radians(-4), math.radians(22), 0.0))


def build_cta_portal(
    bpy: Any, accent: tuple[float, float, float, float], total_frames: int
) -> None:
    ring_mat = make_material(
        bpy, "PortalRing", accent, metallic=0.65, roughness=0.12,
        emission_color=accent, emission_strength=2.6,
    )
    core_mat = make_material(
        bpy, "PortalCore", (0.08, 0.1, 0.16, 1.0), metallic=0.92, roughness=0.12,
        emission_color=accent, emission_strength=1.1,
    )
    bpy.ops.mesh.primitive_torus_add(major_radius=1.55, minor_radius=0.06, location=(0.0, 0.0, 0.35))
    outer = bpy.context.active_object
    outer.data.materials.append(ring_mat)

    bpy.ops.mesh.primitive_torus_add(major_radius=1.1, minor_radius=0.04, location=(0.0, 0.0, 0.35))
    inner = bpy.context.active_object
    inner.data.materials.append(ring_mat)

    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=0.52, location=(0.0, 0.0, 0.35))
    core = bpy.context.active_object
    core.data.materials.append(core_mat)
    bpy.ops.object.shade_smooth()

    keyframe_transform(outer, 1, rotation=(math.radians(65), 0.0, 0.0))
    keyframe_transform(outer, max(2, total_frames), rotation=(math.radians(65), math.radians(150), math.radians(30)))
    keyframe_transform(inner, 1, rotation=(math.radians(110), math.radians(20), 0.0))
    keyframe_transform(inner, max(2, total_frames), rotation=(math.radians(110), math.radians(-140), 0.0))


PRESET_BUILDERS = {
    "map_pin_radar": build_map_pin_radar,
    "top3_podium": build_top3_podium,
    "competitor_route": build_competitor_route,
    "bar_grid_calls": build_bar_grid_calls,
    "zero_ads_shield": build_zero_ads_shield,
    "hub_network_4": build_hub_network_4,
    "category_stack": build_category_stack,
    "photo_frames": build_photo_frames,
    "review_stars": build_review_stars,
    "nap_sync_cubes": build_nap_sync_cubes,
    "growth_chart": build_growth_chart,
    "save_bookmark": build_save_bookmark,
    "cta_portal": build_cta_portal,
}


def build_preset_scene(
    bpy: Any,
    mathutils: Any,
    preset: str,
    accent_hex: str,
    total_frames: int,
    camera_move: str = "push-in",
    variant: str = "hero",
) -> Any:
    scene, accent = build_studio_base(bpy, mathutils, accent_hex)
    builder = PRESET_BUILDERS.get(preset, build_map_pin_radar)

    if preset in ("map_pin_radar", "top3_podium", "category_stack"):
        builder(bpy, accent, total_frames, variant=variant)
    else:
        builder(bpy, accent, total_frames)

    setup_camera(bpy, mathutils, scene, total_frames, move=camera_move)
    return scene
