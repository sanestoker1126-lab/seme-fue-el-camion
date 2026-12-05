#!/usr/bin/env python3
"""Construye el atlas V59 del astronauta con espada desde la hoja RGBA preparada.

Las cajas se mapearon visualmente contra los índices de la referencia 43801.jpg
(21–28 y 34–38) y se aplican a la hoja limpia 43806.jpg, sin reescalar ni
redibujar los píxeles de origen. Uso:
  python3 tools/arte/build_astronauta_espada.py [ruta_a_hoja.png] [directorio_salida]
"""
from __future__ import annotations

import csv
import json
import re
import sys
from pathlib import Path
from statistics import median

from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
DEFAULT_SOURCE = ROOT / "assets/production/biblioteca_preparada/astronauta_espada.png"
DEFAULT_OUT = ROOT / "assets/production/sofia_astronauta_espada"
ATLAS_WIDTH = 1024
PADDING = 8

# (nombre, frame numerado en 43801.jpg, x1, y1, x2, y2, clip)
# Las coordenadas son cajas de alfa de la hoja 43806.jpg, no cajas de la guía.
SPECS = [
    ("idle_34", 34, 1257, 1223, 1563, 1518, "idle_sword"),
    ("idle_35", 35, 1568, 1220, 1848, 1518, "idle_sword"),
    ("idle_36", 36, 1853, 1219, 2129, 1519, "idle_sword"),
    ("idle_37", 37, 2131, 1216, 2415, 1517, "idle_sword"),
    ("idle_38", 38, 2436, 1216, 2719, 1518, "idle_sword"),
    ("slash_21", 21, 26, 840, 320, 1140, "sword_slash"),
    ("slash_22", 22, 373, 864, 715, 1138, "sword_slash"),
    ("slash_23", 23, 767, 792, 1178, 1141, "sword_slash"),
    ("slash_24", 24, 1224, 859, 1527, 1141, "sword_slash"),
    ("heavy_25", 25, 1505, 793, 1754, 1140, "sword_heavy"),
    # El borde superior izquierdo se solapa con la pose de la fila anterior.
    ("heavy_26", 26, 1835, 742, 2072, 1142, "sword_heavy"),
    ("heavy_27", 27, 2121, 789, 2351, 1142, "sword_heavy"),
    ("heavy_28", 28, 2404, 848, 2666, 1141, "sword_heavy"),
]
CLIPS = {
    "idle_sword": {"frames": ["idle_34", "idle_35", "idle_36", "idle_37", "idle_38"], "ms": 180, "loop": True, "anchor": "feet"},
    "sword_slash": {"frames": ["slash_21", "slash_22", "slash_23", "slash_24"], "ms": 55, "loop": False, "anchor": "feet"},
    "sword_heavy": {"frames": ["heavy_25", "heavy_26", "heavy_27", "heavy_28"], "ms": 80, "loop": False, "anchor": "feet"},
}
# Máscaras locales (x1, y1, x2, y2) para píxeles de cuadros vecinos fusionados.
# heavy_25 conserva la punta alta de su espada; se elimina solo la franja baja del cuadro 24.
# heavy_26 elimina el pequeño dobladillo de la fila superior, sin tocar el haz de energía.
CUTOUTS = {
    "heavy_25": [(0, 66, 24, 347)],
    "heavy_26": [(0, 0, 80, 18)],
}


def pack_shelf(frames: list[dict]) -> tuple[Image.Image, int]:
    """Empaca en estantes, ordenando por altura; conserva nombres/orden en metadata."""
    ordered = sorted(frames, key=lambda fr: (-fr["image"].height, fr["name"]))
    x = PADDING
    y = PADDING
    shelf_h = 0
    for fr in ordered:
        w, h = fr["image"].size
        if x + w + PADDING > ATLAS_WIDTH:
            x = PADDING
            y += shelf_h + PADDING
            shelf_h = 0
        fr["atlas_x"], fr["atlas_y"] = x, y
        x += w + PADDING
        shelf_h = max(shelf_h, h)
    atlas_h = y + shelf_h + PADDING
    atlas = Image.new("RGBA", (ATLAS_WIDTH, atlas_h), (0, 0, 0, 0))
    for fr in frames:
        atlas.alpha_composite(fr["image"], (fr["atlas_x"], fr["atlas_y"]))
    return atlas, atlas_h


def sync_art_production(manifest: dict, reference_h: int) -> None:
    """Actualiza solo la entrada del atlas nuevo en el registro que consume el render."""
    js_path = ROOT / "js/app/art_production.js"
    text = js_path.read_text(encoding="utf-8")
    match = re.search(r"(NS\.ART\.PRODUCTION\s*=\s*)(\{.*\})(;)", text, re.DOTALL)
    if not match:
        raise RuntimeError(f"No pude localizar NS.ART.PRODUCTION en {js_path}")
    atlases = json.loads(match.group(2))
    atlases[manifest["id"]] = {
        "sheet": manifest["image"],
        "scale": manifest["scale"],
        "clips": manifest["clips"],
        "ref": float(reference_h),
    }
    compact = json.dumps(atlases, ensure_ascii=False, separators=(",", ":"))
    js_path.write_text(text[:match.start(2)] + compact + text[match.end(2):], encoding="utf-8")


def main() -> None:
    source_path = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else DEFAULT_SOURCE
    out_dir = Path(sys.argv[2]).resolve() if len(sys.argv) > 2 else DEFAULT_OUT
    if not source_path.exists():
        raise SystemExit(f"No encuentro la hoja de origen: {source_path}")
    sheet = Image.open(source_path).convert("RGBA")
    frames = []
    for name, source_id, x1, y1, x2, y2, clip in SPECS:
        if not (0 <= x1 < x2 <= sheet.width and 0 <= y1 < y2 <= sheet.height):
            raise ValueError(f"Caja fuera de la hoja para {name}: {(x1, y1, x2, y2)}")
        crop = sheet.crop((x1, y1, x2, y2))
        for cx1, cy1, cx2, cy2 in CUTOUTS.get(name, []):
            crop.paste((0, 0, 0, 0), (cx1, cy1, cx2, cy2))
        if crop.getchannel("A").getbbox() != (0, 0, crop.width, crop.height):
            raise ValueError(f"La caja de {name} incluye borde alfa vacío; corregir el mapeo")
        frames.append({
            "name": name,
            "source_frame": source_id,
            "source_box": [x1, y1, x2, y2],
            "clip": clip,
            "image": crop,
        })

    atlas, atlas_h = pack_shelf(frames)
    out_dir.mkdir(parents=True, exist_ok=True)
    image_path = out_dir / "atlas.png"
    atlas.save(image_path, optimize=True)

    # El sprite base de V59 tiene 206 px visibles de alto (idle.webp, alfa).
    # Se usa la mediana de reposo para preservar el tamaño en pantalla a SOFIA_BASE=0.33.
    reference = Image.open(ROOT / "assets/player/astronauta/idle.webp").convert("RGBA")
    reference_h = reference.getchannel("A").getbbox()[3] - reference.getchannel("A").getbbox()[1]
    idle_h = median(fr["image"].height for fr in frames if fr["clip"] == "idle_sword")
    scale = round(reference_h / idle_h, 4)

    frame_map = {}
    for fr in frames:
        w, h = fr["image"].size
        # El eje x sigue el centro del cuadro; todos los cuadros están apoyados en la misma línea de pies.
        fr["pivot"] = [round(w / 2, 1), float(h)]
        frame_map[fr["name"]] = {
            "rect": [fr["atlas_x"], fr["atlas_y"], w, h],
            "pivot": fr["pivot"],
            "direction": "right",
            "source_sheet": "43806.jpg",
            "source_frame_guide": fr["source_frame"],
            "source_box": fr["source_box"],
            "clip": fr["clip"],
        }

    clip_map = {
        name: {
            "frames": [
                [*frame_map[frame]["rect"], *frame_map[frame]["pivot"], frame_map[frame]["direction"]]
                for frame in clip["frames"]
            ],
            "ms": clip["ms"],
            "loop": clip["loop"],
            "anchor": clip["anchor"],
        }
        for name, clip in CLIPS.items()
    }
    manifest = {
        "schema": "se-me-fue-el-camion.production-atlas.v1",
        "id": "sofia_astronauta_espada",
        "image": "assets/production/sofia_astronauta_espada/atlas.png",
        "size": [ATLAS_WIDTH, atlas_h],
        "format": "RGBA8888",
        "scale": scale,
        "anchor": "feet",
        "padding_px": PADDING,
        "extrusion_px": 0,
        "frame_count": len(frames),
        "source": {
            "clean_sheet": "assets/production/biblioteca_preparada/astronauta_espada.png",
            "reference_guide": "43801.jpg",
            "reference_mapping": "Los índices 21–28 y 34–38 se cotejaron visualmente con la guía numerada; los recortes se aplican a la hoja limpia 43806.jpg.",
            "preserves_source_pixels": True,
        },
        "frames": frame_map,
        "clips": clip_map,
    }
    (out_dir / "atlas.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    sync_art_production(manifest, reference_h)
    with (out_dir / "frames.csv").open("w", newline="", encoding="utf-8") as f:
        writer = csv.writer(f)
        writer.writerow(["frame", "atlas_x", "atlas_y", "width", "height", "pivot_x", "pivot_y", "direction", "source_sheet", "source_frame_guide", "source_x1", "source_y1", "source_x2", "source_y2", "clip"])
        for fr in frames:
            w, h = fr["image"].size
            writer.writerow([fr["name"], fr["atlas_x"], fr["atlas_y"], w, h, *fr["pivot"], "right", "43806.jpg", fr["source_frame"], *fr["source_box"], fr["clip"]])
    print(f"Atlas: {image_path} ({ATLAS_WIDTH}x{atlas_h}, RGBA)")
    print(f"Frames: {len(frames)}; escala: {scale}; reposo {idle_h}px -> {reference_h}px visibles")
    print(f"Metadata: {out_dir / 'atlas.json'}")
    print(f"Mapa CSV: {out_dir / 'frames.csv'}")


if __name__ == "__main__":
    main()
