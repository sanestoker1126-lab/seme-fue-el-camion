# V60.4.0 (cerrada)

Rama `feature/v59-3-0-juego-completo`. **V60.4.0 está terminada y subida**: `config.js` dice 60.4.0; los `?v=` de
`config.js`, `depth_layers.js` y `chase_render.js`, y el `CACHE` de `sw.js`, están en 60.4.0. Qué trae, costo y QA:
sección V60.4.0 de `CHANGELOG_V60.md`.

## Qué se hizo

Se revisó la carpeta «Seme» del Drive y se integró el arte que faltaba (solo decoración):

1. **La Calzada**: jacarandas, faroles, gente y autos de fondo en la banqueta (`STREET` en `js/app/chase_render.js`).
2. **La Luna**: planetas y meteoritos pintados (`MOON_ART` en `js/app/depth_layers.js`).
3. **El mar**: corrientes pintadas, ballenas y leviatán (`SEA_ART` y `seaPainted` en `js/app/depth_layers.js`).

## Decisiones tomadas (revisables)

1. En La Calzada, árboles y faroles van fijos (factor 1), no a 1,12 como decía el paquete; peatones y autos con
   velocidad propia; los autos se voltean (el arte mira a la izquierda).
2. No se sumaron más planetas a la Luna (el fondo pintado ya tiene varios).
3. Las corrientes pintadas solo con calidad ≥ 90 % (cuestan 1–1,7 ms por cuadro en escritorio).
4. No se tocaron las frases V3 del Drive: describen otra historia (llaves USB, guion tras los créditos, «Ruta 6»).

## APK

`bash tools/empaquetar_apk.sh` (ver README). La llave de firma está en `~/.camion-apk/` de la máquina donde se armó;
sin ella, un APK nuevo no se instala encima del anterior (habría que desinstalar y se pierde la partida).

## Pendiente

1. **No probado:** el APK en un teléfono real (solo en emulador sin aceleración); teléfonos reales (costo de las corrientes pintadas y de la Calzada en gama baja), una partida a mano.
2. Lo de V60.3.0 (`docs/CONTINUAR_V60_3_0.md`, «Pendiente» y «Preguntas»), sin cambios.

## Preguntas para quien hace el juego

- ¿Se usa algo de las frases V3 del Drive (llaves USB, guion después de los créditos, «Ruta 6 · desvío orbital»)?
- ¿Se agregan al cielo de la Luna el sol dorado, el planeta azul, la luna lila o las lunas pequeñas del Drive?
- Las de V60.3.0: créditos, música de Guadalajara, fusionar la rama, la casa con forma de piña y «six sevent».

## Cómo se midió (guiones fuera del repo)

- Capturas: la Calzada con `CAMION_QA.start('calzada', 0, true)` y `chaseStep`; Luna y mar con las capas encendidas
  y apagadas en el mismo cuadro (reemplazando `CAMION.DepthLayers.draw`).
- Costo: 200 dibujos seguidos (capas o cuadro de la Calzada) con un `getImageData` de 1 px al final, comparado con la
  versión anterior en un `git worktree`.
