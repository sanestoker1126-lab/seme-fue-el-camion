# V60.3.0 (cerrada)

Rama `feature/v59-3-0-juego-completo`. **V60.3.0 está terminada y subida**: `config.js` dice 60.3.0; los `?v=` de
`config.js`, `render.js`, `ui.js`, `main.js`, `css/v60_2_cine.css` y el nuevo `js/app/depth_layers.js`, y el `CACHE`
de `sw.js`, están en 60.3.0. Qué trae, costo y QA: sección V60.3.0 de `CHANGELOG_V60.md`.

## Qué se hizo

1. **Profundidad (parallax)** en todos los mundos de la campaña, en `js/app/depth_layers.js`: planetas y asteroides en
   la Luna, corrientes marinas, rayos de luz y peces en el mar, bruma y pájaros en Cascadas, hojas, jacarandas y
   pájaros en la escuela y Guadalajara. La Calzada (persecución) tiene su propio dibujo y no se tocó.
2. **La película de corrido**: 🎬 PELÍCULA pasa los 12 capítulos desde el principio, sin lista ni candados.

## Decisiones tomadas (revisables)

1. **Todo dibujado con el código** (sin imágenes nuevas). Si hubiera arte pintado de planetas, asteroides o corrientes
   en capas transparentes, se puede usar el mismo esquema (retícula y factor f) con imágenes.
2. **Planetas y asteroides lejanos en modo «aclarar»** (`lighten`): así quedan detrás de lo pintado claro sin una
   máscara del horizonte. Contra: sobre otro planeta pintado se mezclan los colores.
3. **Las corrientes dibujadas no empujan.** Si se quiere que sí, las físicas están en `obstacles.js`
   (`addCurrent`), con su propio dibujo de aviso en `render.js` (`drawCurrent`).
4. **La película muestra toda la historia, también lo no jugado** (pedido explícito). Antes de V60.3 se abría por
   capítulos vistos.

## Pendiente

1. **No probado:** teléfonos reales (costo de las capas en gama baja: en Chromium de escritorio, el mar cuesta
   1,2–1,5 ms por cuadro), lectores de pantalla, la actualización de una instalación PWA y una partida a mano.
2. A 360 × 740 con Guadalajara elegida el menú se desplaza 23 px (21 px en V60.1.0).
3. Ya estaba antes de V60.3 y no se tocó: en vertical, arriba del cielo de la Luna se ve una franja lisa (encima del
   borde alto del mundo); en las cavernas de la Luna, la costura del relleno en espejo de los lados (V60.1).
4. Lo de V60.1.0: cámara de Guadalajara hasta el muro (no se hizo); paneles de opciones, tienda y guía que se desplazan
   en pantallas chicas.

## Preguntas para quien hace el juego

- Nombres y roles para los créditos (`CONFIG.credits` está vacío a propósito).
- ¿Usar `assets/audio/guadalajara_aventura_v24.mp3` como música de Guadalajara?
- ¿Fusionar esta rama en `release/v59` y en `main`?
- El arte de «La ciudad hundida» tiene una casa con forma de piña muy parecida a la de una caricatura conocida, y el
  del prólogo dice «six sevent» en la pared. Ya estaban; ¿se quedan?

## Cómo se midió (guiones fuera del repo)

- Capturas con y sin capas en el mismo cuadro: se reemplaza `CAMION.DepthLayers.draw` por una función vacía y se
  vuelve a dibujar (`CAMION_QA.draw()`); también se cuentan los píxeles que cambian.
- Costo: 200 llamadas seguidas de las dos capas sobre el lienzo real, con la transformación del cuadro, y un
  `getImageData` de 1 px al final para forzar el dibujo.
- Película: partida nueva (nada visto), 🎬 y ▶ VER + ESC en cada capítulo; `localStorage` comparado antes y después.
