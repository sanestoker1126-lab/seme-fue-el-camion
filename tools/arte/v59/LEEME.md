# Arte V59.3 · cómo se recortaron las hojas

`fuentes/` guarda las 5 hojas originales (JPG con fondo). Los scripts recortan cada cuadro, quitan el fondo y
generan los WebP del juego y `js/app/art_v59.js`. Requiere Python 3 con Pillow y NumPy.

```bash
# Desde una carpeta de trabajo (los scripts leen src/ y escriben out/ relativos a la carpeta actual):
mkdir -p trabajo/out && cp -r tools/arte/v59/fuentes trabajo/src && cd trabajo
python3 -I ../tools/arte/v59/seg.py              # componentes de cada hoja → out/seg_*.json
python3 -I ../tools/arte/v59/build.py ..         # WebP en assets/… del repo + out/meta_v59.json
python3 -I ../tools/arte/v59/gen_js.py ..        # reescribe js/app/art_v59.js
```

- Personajes (Sofía astronauta con arma/espada, OVNI, Doña Tóxica): recorte «sólido» (sin semitransparencias).
- Efectos (anillo, bola, proyectil, estallido, polvo, arco de la espada, rayos del OVNI, iconos de las armas):
  recorte «fx» con alfa suave, en una hoja aparte (`assets/fx/v59_armas_ovni.webp`).
- Sofía se escala para que su cuadro de caminar mida 202 px, igual que el traje de astronauta que ya existía.
