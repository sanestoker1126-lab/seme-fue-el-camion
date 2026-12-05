# Continuar V60.1.0 (en curso)

Rama `feature/v59-3-0-juego-completo`.

- **V60.0.0 está terminado y subido** (presentación, menú, progreso, logros, créditos, dibujo interpolado). Ver
  `CHANGELOG_V60.md`.
- **Este commit guarda V60.1.0 a medias.** Las pruebas pasan, pero la versión **no** se ha subido: `config.js`,
  los `?v=` y el `CACHE` de `sw.js` siguen en 60.0.0, y `render.js` sigue cargándose con `?v=59.2.0`. Una instalación
  PWA existente no recibiría estos cambios hasta subir la versión (paso 4 de «Pendiente»).

## Qué trae y cómo se verificó

1. **Sofía al saltar y aterrizar** (solo dibujo, `render.js` · `drawLandDust`, `drawPlayer`): polvo al aterrizar
   (0,35 s; 0,5 s en un aterrizaje duro), se estira al despegar y se aplasta más en un aterrizaje duro. Verificado en
   capturas.
2. **Guadalajara** (solo dibujo): bruma en el borde alto del dibujo del tramo 1 (`topHaze`; antes, una línea recta entre
   el atardecer morado y el cielo azul del dibujo) y el fundido de la unión entre tramos repetido sobre la pintura en
   Centro Histórico y Los Portales (`joinOverPanel`; antes, un corte recto a lo ancho del panel). Antes y después a
   1280 × 720, 844 × 390 y 390 × 844. Costo: 20–26 ms por dibujo con y sin el cambio (Chromium sin pantalla, CPU,
   rasterizado forzado en cada dibujo): sin diferencia medible.
3. **Mar, Luna y Parafalls: la cámara ya no pasa de los muros ni del borde de la lámina** (`game.js` · `cameraBounds`,
   la misma regla que ya tenía la escuela). Antes se asomaba 50 u y se veía el muro: una franja oscura lisa al empezar
   casi todos sus tramos. Muro a la vista en los extremos, con la cámara real:

   | Vista | Antes | Ahora |
   |---|---|---|
   | 1280 × 720 | 77 px | 0 |
   | 844 × 390 | 41 px | 0 (Parafalls: 38 px por lado, ver abajo) |
   | 390 × 844 | 63 px | 0 |
   | 1920 × 1080 | 110 px | 0 |

   Parafalls mide 926 u: con el teléfono acostado (844 × 390 ve ~1020 u) o en 21:9 (2560 × 1080: 262 px por lado) la
   vista es más ancha que el mundo y la cámara queda centrada. Ahí los lados se rellenan con la lámina en espejo,
   oscurecida hacia afuera (`render.js` · `mirrorSides`, `edgeShade`); en los mundos pintados ya no se dibuja el muro
   liso. Detector de franja de muro en 63 capturas (7 inicios de tramo × 3 posiciones × 3 tamaños): antes, 57 con
   franja (15–244 px); ahora, 0. Prueba nueva: `tests/v60_camara_pintados.test.js` (falla con la cámara anterior).
4. **Parafalls, unión entre cascadas** (solo dibujo, `render.js` · `cloudBank`): cada cascada es una pintura aparte y se
   veía un corte recto a lo ancho (la bruma azul al 62 % no lo tapaba). Ahora un banco de nubes, casi todo hacia abajo:
   la salida del tramo 1 está 11 u arriba de la unión. Verificado a 1280 × 720 con la cámara en cada unión: el avión y
   los paracaídas de la lámina siguiente se siguen viendo (una primera versión más densa los lavaba y se aligeró).

**Ojo, no es solo dibujo:** en esos tres mundos la cámara llega hasta 50 u menos a los lados. Lo que depende de «estar
en pantalla» (las gatas eligen enemigos a la vista, los enemigos se activan cerca de la vista) cambia en esa franja.
`node --test tests/*.test.js`: 207 de 207. No se jugó a mano.

## Pendiente

1. **Parafalls, borde alto al empezar el mundo:** arriba del dibujo queda una franja azul lisa (`#2684d3`, ~85 px a
   1280 × 720 al empezar). Se probó el banco de nubes volteado: parecía una barra blanca y se quitó. El color medio de
   las 4 filas de arriba del dibujo es `#429cfe`. Idea: igualar el color de arriba y fundir hacia él el borde alto del
   dibujo. No usar espejo: se vería el avión de cabeza.
2. **Unión de Parafalls:** el borde alto de la banda de nubes todavía se lee como una línea suave; se puede hacer más
   irregular.
3. **Guadalajara:** sus muros se siguen dibujando como antes; falta medir si se ven en los extremos de los sectores
   laterales.
4. **Cerrar V60.1.0:** `js/core/config.js` (`version: '60.1.0'` y `build`), los `?v=` de `render.js`, `game.js` y
   `config.js` en `Se_Me_Fue_El_Camion.html` y en `CODE` de `sw.js`, el `CACHE` de `sw.js`, el `render.js` fijado en
   `tests/v58_8_21_visual.test.js`, sección V60.1.0 en `CHANGELOG_V60.md`, `README.md` y `LEEME.txt`; pruebas; QA
   (`tools/qa/tour_interfaz.js`, `tools/qa/qa_23_tramos.js`); commit y ZIP.
5. **No probado:** teléfonos y tabletas reales, pantallas de alta frecuencia reales, la actualización de una instalación
   PWA existente.

## Preguntas para quien hace el juego

- Nombres y roles para los créditos (`CONFIG.credits` está vacío a propósito: no se inventan nombres).
- ¿Usar `assets/audio/guadalajara_aventura_v24.mp3` como música de Guadalajara?
- ¿Fusionar esta rama en `release/v59` y en `main`?

## Cómo se midió

Los guiones de esta medición no están en el repo; esto basta para repetirla.

- Capturas en modo manual (`?qa=1&manual=1`, con `CAMION_QA.start`, `CAMION_QA.step` y `CAMION_QA.draw`): dibujan
  con la calidad completa. Las capturas del bucle real en Chromium sin pantalla bajan la calidad sola y esconden los
  fundidos y las sombras de borde.
- Franja de muro: columnas del borde de la captura con más del 85 % de sus píxeles cerca de `#0c151d` o `#22323e`
  (los colores del muro).
- Muro a la vista con la cámara real: Sofía en cada extremo del mundo, `G.updateCamera(0, true)`, y lo que queda fuera
  de los muros por el zoom de la vista.
