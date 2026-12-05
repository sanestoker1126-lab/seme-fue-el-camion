#!/usr/bin/env python3
"""Recorta sprites Roblox de la hoja compartida 43750.jpg sin modificar la fuente."""
from pathlib import Path
import sys
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
SOURCE = Path(sys.argv[1]) if len(sys.argv) > 1 else Path('/home/ubuntu/projects/esc-7009aa6a/43750.jpg')
DEST = ROOT / 'assets/scenes/waterfalls/parafalls_v2/roblox'
# Rectángulos medidos en píxeles de la hoja 2752 × 1536; no son coordenadas de gameplay.
CROPS = {
    'crystal_rock.png': (1010, 570, 1370, 900),
    'gold_ore.png': (1420, 565, 1715, 830),
    'wood_crate.png': (1050, 905, 1340, 1185),
    'wood_bridge.png': (930, 1240, 1345, 1495),
    'brick_pile.png': (1390, 1245, 1650, 1536),
}
BG = np.array([26, 15, 32], dtype=np.int16)

def extract(image: Image.Image, rect: tuple[int, int, int, int]) -> Image.Image:
    crop = image.crop(rect).convert('RGBA')
    rgba = np.array(crop, dtype=np.uint8)
    rgb = rgba[:, :, :3].astype(np.int16)
    # La hoja usa un fondo ciruela uniforme. Una transición corta suaviza el mate JPEG,
    # conservando los contornos oscuros de los objetos y los píxeles originales.
    distance = np.max(np.abs(rgb - BG), axis=2)
    rgba[:, :, 3] = np.clip((distance - 11) * (255 / 13), 0, 255).astype(np.uint8)
    return Image.fromarray(rgba, 'RGBA')

def main() -> None:
    if not SOURCE.is_file():
        raise SystemExit(f'No se encuentra la hoja fuente: {SOURCE}')
    DEST.mkdir(parents=True, exist_ok=True)
    with Image.open(SOURCE) as image:
        if image.size != (2752, 1536):
            raise SystemExit(f'Dimensiones inesperadas de la hoja: {image.size}')
        for name, rect in CROPS.items():
            extract(image, rect).save(DEST / name, optimize=True)
    print(f'{len(CROPS)} sprites transparentes guardados en {DEST}')

if __name__ == '__main__':
    main()
