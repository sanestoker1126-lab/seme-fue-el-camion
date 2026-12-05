# V60.1.0 (cerrada)

Rama `feature/v59-3-0-juego-completo`. **V60.1.0 está terminada y subida**: `config.js` dice 60.1.0, los `?v=` de
`config.js`, `game.js` y `render.js` y el `CACHE` de `sw.js` están en 60.1.0. Lo que trae, cómo se midió, el costo y lo
que no se probó: sección V60.1.0 de `CHANGELOG_V60.md`.

## Lo que se cerró en esta versión (sobre el traspaso anterior)

1. **Parafalls, borde alto al empezar el mundo:** hecho (`render.js` · `topCap`, `drawTopCap`). El perfil de color de la
   parte de arriba de la lámina, estirado hacia arriba, y el borde del dibujo fundido hacia él. Sin espejo.
2. **Unión de Parafalls:** la cresta de la banda de nubes ya es irregular (`cloudBank`), sin subir sobre el piso
   pintado de la salida del tramo 1 (11 u arriba de la unión).
3. **Guadalajara, muros:** medido. Se veían en los dos extremos de los 13 tramos (77 px a 1280 × 720). Se corrigió solo
   en el dibujo (`drawSolids`: sin losa; el fondo se oscurece hacia afuera). **No** se movió la cámara: con la cámara
   hasta el muro, la partida grabada de la campaña dejó de terminar Guadalajara (cambia qué está «en pantalla»).
4. **Cierre de la versión:** hecho (versión, `?v=`, `CACHE`, pruebas, QA, changelog, README, LEEME, commit y ZIP).

## Pendiente

1. **No probado:** teléfonos y tabletas reales, pantallas de alta frecuencia reales, la actualización de una instalación
   PWA existente y una partida jugada a mano (en particular: Guadalajara en los extremos, Parafalls al empezar y en las
   uniones, y el mar, la Luna y Parafalls cerca de los muros, donde la cámara cambió).
2. Si se quisiera la cámara de Guadalajara hasta el muro (como en los demás mundos), hay que decidir si vale cambiar el
   juego de la misión principal y volver a grabar `tests/fixtures/campaign-routes.json`; no se hizo.
3. El recorrido de interfaz marca, igual que en V60.0.0, paneles que se desplazan (opciones, tienda, guía). No es nuevo.

## Preguntas para quien hace el juego

- Nombres y roles para los créditos (`CONFIG.credits` está vacío a propósito: no se inventan nombres).
- ¿Usar `assets/audio/guadalajara_aventura_v24.mp3` como música de Guadalajara?
- ¿Fusionar esta rama en `release/v59` y en `main`?

## Cómo se midió

Los guiones de esta medición no están en el repo; esto basta para repetirla.

- Capturas en modo manual (`?qa=1&manual=1`, con `CAMION_QA.start`, `CAMION_QA.step` y `CAMION_QA.draw`): dibujan
  con la calidad completa. Las capturas del bucle real en Chromium sin pantalla bajan la calidad sola y esconden los
  fundidos y las sombras de borde.
- Cielo de Parafalls: cámara en `G.world.bounds.y1` (lo más alto posible) a la izquierda, centro y derecha; diferencia
  máxima por canal entre la última fila de arriba de la lámina y la primera del dibujo, en las 1280 columnas.
- Franja de muro: columnas del borde de la captura con más del 85 % de sus píxeles cerca de `#0c151d` o `#22323e`
  (los colores del muro). En Guadalajara, con la sombra nueva, el detector todavía cuenta algunas columnas en fondos
  de noche: es la sombra (degradado) sobre un fondo oscuro, no la losa; se revisó en las capturas.
- Muro a la vista con la cámara real: Sofía en cada extremo del mundo, `G.updateCamera(0, true)`.
- Costo: mediana de 40 `CAMION_QA.draw()` seguidos de `getImageData` de 1 px (fuerza el rasterizado), en la misma
  vista, con el `render.js` de V60.0.0 y el nuevo.
