#!/usr/bin/env bash
# Empaqueta el juego jugable: dist/Se_Me_Fue_El_Camion_V<versión>/ y su ZIP en la raíz.
# Lleva solo lo que usa el juego al correr. Deja fuera pruebas, herramientas, documentación, scripts y los assets
# retirados (ninguna línea del código ni del service worker los pide; tests/v58_4_entrega.test.js lo comprueba).
# Uso: bash tools/empaquetar.sh [versión]
set -euo pipefail
cd "$(dirname "$0")/.."
V="${1:-$(node -e "require('./js/core/util.js');require('./js/core/config.js');console.log(globalThis.CAMION.CONFIG.version)")}"
NAME="Se_Me_Fue_El_Camion_V${V}"
FINAL_OUT="dist/${NAME}"
ZIP="${NAME}.zip"
STAGING_ROOT="dist/.${NAME}.staging.$$"
OUT="${STAGING_ROOT}/${NAME}"
ZIP_TMP=".${NAME}.zip.tmp.$$"
ZIP_TMP_ABS="$(pwd)/${ZIP_TMP}"
if [[ -e "$FINAL_OUT" || -e "$ZIP" ]]; then
  echo "La entrega ya existe; no se sobrescribió: ${FINAL_OUT} o ${ZIP}. Usa otra versión o archiva la entrega manualmente." >&2
  exit 1
fi
cleanup() {
  rm -rf -- "$STAGING_ROOT"
  rm -f -- "$ZIP_TMP"
}
trap cleanup EXIT
mkdir -p "$OUT"
git ls-files \
  | grep -vE '^(tests|tools|docs|work|\.github)/|\.(md|py)$|^\.gitignore$' \
  | grep -vxF -f tools/assets_retirados.txt \
  | while IFS= read -r f; do mkdir -p "$OUT/$(dirname "$f")"; cp "$f" "$OUT/$f"; done
# V59.0.1 · Recurso runtime nuevo, aún local durante el desarrollo de release/v59.
for f in assets/production/sofia_astronauta_espada/atlas.json assets/production/sofia_astronauta_espada/atlas.png; do
  if [ ! -f "$f" ]; then echo "Falta recurso requerido: $f" >&2; exit 1; fi
  mkdir -p "$OUT/$(dirname "$f")"
  cp "$f" "$OUT/$f"
done
# V59.0.4 · módulo de Parafalls y sprites nuevos, que aún pueden estar sin seguimiento en release/v59.
for f in js/core/parafalls_build.js \
  assets/scenes/waterfalls/parafalls_v2/roblox/wood_crate.png \
  assets/scenes/waterfalls/parafalls_v2/roblox/crystal_rock.png \
  assets/scenes/waterfalls/parafalls_v2/roblox/gold_ore.png \
  assets/scenes/waterfalls/parafalls_v2/roblox/brick_pile.png \
  assets/scenes/waterfalls/parafalls_v2/roblox/wood_bridge.png; do
  if [ ! -f "$f" ]; then echo "Falta recurso requerido: $f" >&2; exit 1; fi
  mkdir -p "$OUT/$(dirname "$f")"
  cp "$f" "$OUT/$f"
done
cat > "$OUT/LEEME.txt" <<EOF
¡SE ME FUE EL CAMIÓN! · versión ${V}

CÓMO JUGAR
- En la computadora: abre una terminal en esta carpeta y escribe
      python3 -m http.server 8000
  luego abre http://localhost:8000/Se_Me_Fue_El_Camion.html en el navegador.
  (Abrir el HTML con doble clic no basta: el navegador bloquea parte del juego fuera de un servidor.)
- En Android: copia la carpeta al teléfono y ábrela con una app de servidor web local
  (por ejemplo «Simple HTTP Server»); luego abre la dirección que te dé en Chrome.
- Una vez abierto con conexión, el juego queda guardado y se puede jugar sin internet.

CONTROLES
- Teclado: flechas o A/D para moverse, ESPACIO, W, K o flecha arriba para saltar (bajo el agua, brazada),
  S o flecha abajo para bajar, SHIFT, J o L para DASH, X o U para patear, C o E para las gatas,
  B o V para puentes y N para resortes en Parafalls, P o ESC para pausa.
- Teléfono: joystick y botones a la derecha; PUENTE y RESORTE aparecen solo en Parafalls. Los botones se pueden agrandar o poner para zurdos en Opciones.
EOF
if [[ "$V" == "59.0.7" ]]; then
  cat >> "$OUT/LEEME.txt" <<'NOVEDADES'

NOVEDADES V59.0.7
- Guadalajara sigue una ruta narrativa de 13 paradas; el HUD muestra el avance de Ruta 6.
- La selección de mundo identifica los estilos de juego distintivos disponibles en cada mundo.
NOVEDADES
fi
if [[ "$V" == "59.0.8" ]]; then
  cat >> "$OUT/LEEME.txt" <<'NOVEDADES'

NOVEDADES V59.0.8
- En la Luna, usa la repisa celeste para volver desde el módulo a la arena; derrota al Emperador Marciano antes de salir.
- El jefe secreto sigue opcional; después del combate, regresa a la calle y al módulo para cerrar la misión.
NOVEDADES
fi
( cd "$STAGING_ROOT" && zip -q -r -9 "$ZIP_TMP_ABS" "$NAME" )
if [[ -e "$FINAL_OUT" || -e "$ZIP" ]]; then
  echo "La entrega apareció durante el empaquetado; se conservó y no se reemplazó." >&2
  exit 1
fi
mv -T -- "$OUT" "$FINAL_OUT"
rmdir -- "$STAGING_ROOT"
ln -- "$ZIP_TMP" "$ZIP"
rm -f -- "$ZIP_TMP"
trap - EXIT
echo "${ZIP} · $(find "$FINAL_OUT" -type f | wc -l) archivos · $(du -sh "$FINAL_OUT" | cut -f1)"
