#!/usr/bin/env python3
"""
Headless Blender Python (bpy) renderer for the `blender-3d` Remotion style plugin.

Usage (via Blender):
  blender --background --python scripts/blender/render_scene.py -- \
    --project google-maps \
    --engine EEVEE \
    --samples 32

Dry-run (works with plain Python 3, no Blender required):
  python3 scripts/blender/render_scene.py --project google-maps --dry-run
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path
from typing import Any

# Ensure sibling `scene_builders.py` is importable inside Blender's bundled Python
SCRIPT_DIR = Path(__file__).resolve().parent
if str(SCRIPT_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPT_DIR))

MOOD_COLORS = {
    "brand": "#f59e0b",
    "problem": "#fb7185",
    "solution": "#34d399",
    "growth": "#38bdf8",
}

DEFAULT_CAMERA_ROTATION = ["push-in", "orbit-right", "orbit-left", "top-tilt", "pull-out"]
DEFAULT_PRESET_BY_MOOD = {
    "brand": "map_pin_radar",
    "problem": "top3_podium",
    "solution": "hub_network_4",
    "growth": "growth_chart",
}


def parse_args() -> argparse.Namespace:
    argv = sys.argv
    if "--" in argv:
        argv = argv[argv.index("--") + 1 :]
    else:
        argv = argv[1:]

    parser = argparse.ArgumentParser(description="Render 3D scenes for Remotion blender-3d style.")
    parser.add_argument("--project", required=True, help="Project folder name under public/projects/")
    parser.add_argument("--scene", default="", help="Optional single scene ID to render")
    parser.add_argument("--template", default="", help="Optional path to a .blend template file")
    parser.add_argument("--engine", choices=["EEVEE", "CYCLES"], default="EEVEE")
    parser.add_argument("--samples", type=int, default=32)
    parser.add_argument("--width", type=int, default=1080)
    parser.add_argument("--height", type=int, default=1920)
    parser.add_argument("--fps", type=int, default=30)
    parser.add_argument("--still", action="store_true", help="Render a single PNG frame per scene")
    parser.add_argument("--dry-run", action="store_true", help="Print render plan without launching bpy")
    return parser.parse_args(argv)


def load_scenes(project_dir: Path, scene_filter: str) -> list[dict[str, Any]]:
    scenes_path = project_dir / "scenes.json"
    if not scenes_path.exists():
        raise FileNotFoundError(f"Missing scenes.json at {scenes_path}")

    data = json.loads(scenes_path.read_text(encoding="utf-8"))
    raw_scenes = data.get("scenes", [])
    selected: list[dict[str, Any]] = []
    for idx, sc in enumerate(raw_scenes):
        scene_id = sc.get("id") or f"scene-{idx + 1}"
        if scene_filter and scene_id != scene_filter:
            continue
        selected.append({"index": idx, "id": scene_id, "data": sc})
    return selected


def load_blueprint(project_dir: Path) -> dict[str, dict[str, Any]]:
    blueprint_path = project_dir / "blender3d.json"
    if not blueprint_path.exists():
        return {}
    try:
        raw = json.loads(blueprint_path.read_text(encoding="utf-8"))
        scenes_map = raw.get("scenes", {})
        return scenes_map if isinstance(scenes_map, dict) else {}
    except Exception:
        return {}


def resolve_scene_spec(
    entry: dict[str, Any],
    blueprint_map: dict[str, dict[str, Any]],
) -> dict[str, str]:
    sc = entry["data"]
    scene_id = entry["id"]
    idx = entry["index"]
    mood = str(sc.get("mood") or "brand")
    bp = blueprint_map.get(scene_id, {})

    preset = str(bp.get("preset") or DEFAULT_PRESET_BY_MOOD.get(mood, "map_pin_radar"))
    camera = str(bp.get("camera") or DEFAULT_CAMERA_ROTATION[idx % len(DEFAULT_CAMERA_ROTATION)])
    variant = str(bp.get("variant") or "hero")
    accent = str(bp.get("accent") or sc.get("accentColor") or MOOD_COLORS.get(mood, MOOD_COLORS["brand"]))
    note = str(bp.get("visualNote") or "")

    return {
        "mood": mood,
        "preset": preset,
        "camera": camera,
        "variant": variant,
        "accent": accent,
        "note": note,
    }


def configure_render_engine(bpy: Any, scene: Any, engine: str, samples: int) -> None:
    if engine == "CYCLES":
        scene.render.engine = "CYCLES"
        scene.cycles.device = "CPU"
        scene.cycles.samples = max(1, samples)
        try:
            scene.cycles.use_denoising = True
        except Exception:
            pass
    else:
        available = {
            item.identifier
            for item in scene.render.bl_rna.properties["engine"].enum_items
        }
        scene.render.engine = (
            "BLENDER_EEVEE_NEXT" if "BLENDER_EEVEE_NEXT" in available else "BLENDER_EEVEE"
        )
        if hasattr(scene, "eevee"):
            if hasattr(scene.eevee, "taa_render_samples"):
                scene.eevee.taa_render_samples = max(1, samples)
            elif hasattr(scene.eevee, "render_samples"):
                scene.eevee.render_samples = max(1, samples)


def find_scene_output_candidates(out_dir: Path, scene_id: str, ext: str) -> list[Path]:
    """Match only exact `<scene_id>.<ext>` or Blender frame-suffixed `<scene_id>[.ext]0001-0155.<ext>`."""
    exact_name = f"{scene_id}.{ext}"
    suffixed_re = re.compile(
        rf"^{re.escape(scene_id)}(?:\.{re.escape(ext)})?\d{{4}}-\d{{4}}\.{re.escape(ext)}$"
    )
    return sorted(
        (
            p
            for p in out_dir.iterdir()
            if p.is_file() and (p.name == exact_name or suffixed_re.match(p.name))
        ),
        key=lambda p: p.stat().st_mtime,
        reverse=True,
    )


def normalize_rendered_output(out_dir: Path, scene_id: str, ext: str, expected: Path) -> Path:
    """Rename Blender frame-suffixed files (e.g. foo0001-0155.mp4) to exact foo.mp4."""
    if expected.exists():
        return expected
    candidates = [p for p in find_scene_output_candidates(out_dir, scene_id, ext) if p != expected]
    if candidates:
        candidates[0].replace(expected)
        return expected
    raise FileNotFoundError(
        f"Expected Blender output at {expected}, but no matching .{ext} file was produced."
    )


def main() -> int:
    args = parse_args()
    repo_root = Path.cwd()
    project_dir = repo_root / "public" / "projects" / args.project
    out_dir = project_dir / "assets" / "blender-3d"
    ext = "png" if args.still else "mp4"

    scenes = load_scenes(project_dir, args.scene)
    if not scenes:
        print(f"[blender-3d] No matching scenes found in {project_dir / 'scenes.json'}")
        return 1

    blueprint_map = load_blueprint(project_dir)
    bp_label = "blender3d.json" if blueprint_map else "auto mood presets"

    print(
        f"[blender-3d] Project: {args.project} | Scenes: {len(scenes)} | Plan: {bp_label} | "
        f"Engine: {args.engine} | Output: {args.width}x{args.height}@{args.fps}fps (.{ext})"
    )

    if args.dry_run:
        for entry in scenes:
            sc = entry["data"]
            spec = resolve_scene_spec(entry, blueprint_map)
            start = float(sc.get("startSec", 0))
            end = float(sc.get("endSec", start + 3))
            duration_sec = max(0.5, end - start)
            frames = 1 if args.still else max(2, round(duration_sec * args.fps))
            target = out_dir / f"{entry['id']}.{ext}"
            print(
                f"  - [{entry['index'] + 1:02d}] {entry['id']} | "
                f"preset={spec['preset']} ({spec['variant']}) | cam={spec['camera']} | "
                f"mood={spec['mood']} ({spec['accent']}) | {duration_sec:.2f}s ({frames}f) -> "
                f"{target.relative_to(repo_root)}"
            )
            if spec["note"]:
                print(f"      note: {spec['note']}")
        print("[blender-3d] Dry-run complete. No Blender process was executed.")
        return 0

    try:
        import bpy  # type: ignore
        import mathutils  # type: ignore
        from scene_builders import build_preset_scene
    except ImportError:
        print(
            "[blender-3d] ERROR: `bpy` not found. Run this script through Blender:\n"
            "  blender --background --python scripts/blender/render_scene.py -- --project <name>",
            file=sys.stderr,
        )
        return 1

    out_dir.mkdir(parents=True, exist_ok=True)
    template_path = Path(args.template).resolve() if args.template else None

    for entry in scenes:
        sc = entry["data"]
        scene_id = entry["id"]
        spec = resolve_scene_spec(entry, blueprint_map)
        start = float(sc.get("startSec", 0))
        end = float(sc.get("endSec", start + 3))
        duration_sec = max(0.5, end - start)
        total_frames = max(2, round(duration_sec * args.fps))

        if template_path and template_path.exists():
            bpy.ops.wm.open_mainfile(filepath=str(template_path))
            scene = bpy.context.scene
        else:
            scene = build_preset_scene(
                bpy,
                mathutils,
                preset=spec["preset"],
                accent_hex=spec["accent"],
                total_frames=total_frames,
                camera_move=spec["camera"],
                variant=spec["variant"],
            )

        configure_render_engine(bpy, scene, args.engine, args.samples)
        scene.render.resolution_x = args.width
        scene.render.resolution_y = args.height
        scene.render.resolution_percentage = 100
        scene.render.fps = args.fps
        scene.frame_start = 1
        scene.frame_end = 1 if args.still else total_frames
        scene.render.use_file_extension = False

        output_path = out_dir / f"{scene_id}.{ext}"
        scene.render.filepath = str(output_path)

        # Clean stale frame-suffixed leftovers for this exact scene id before rendering
        for stale in find_scene_output_candidates(out_dir, scene_id, ext):
            try:
                stale.unlink()
            except OSError:
                pass

        if args.still:
            if hasattr(scene.render.image_settings, "media_type"):
                scene.render.image_settings.media_type = "IMAGE"
            scene.render.image_settings.file_format = "PNG"
            scene.frame_set(max(1, total_frames // 2))
            bpy.ops.render.render(write_still=True)
        else:
            if hasattr(scene.render.image_settings, "media_type"):
                scene.render.image_settings.media_type = "VIDEO"
            scene.render.image_settings.file_format = "FFMPEG"
            scene.render.ffmpeg.format = "MPEG4"
            scene.render.ffmpeg.codec = "H264"
            scene.render.ffmpeg.constant_rate_factor = "HIGH"
            scene.render.ffmpeg.ffmpeg_preset = "GOOD"
            bpy.ops.render.render(animation=True)

        final_path = normalize_rendered_output(out_dir, scene_id, ext, output_path)
        size_kb = final_path.stat().st_size / 1024.0
        print(f"[blender-3d] Rendered [{spec['preset']}] ({size_kb:.1f} KB) -> {final_path}")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
