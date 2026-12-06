# V60.2.0 (cerrada)

Rama `feature/v59-3-0-juego-completo`. **V60.2.0 está terminada y subida**: `config.js` dice 60.2.0; los `?v=` de
`config.js`, `contracts.js`, `ui.js`, `main.js` y `toxifamilia_cinematic.js`, el CSS nuevo `css/v60_2_cine.css` y el
`CACHE` de `sw.js` están en 60.2.0. Qué trae y cómo se probó: sección V60.2.0 de `CHANGELOG_V60.md`.

## Decisiones tomadas (revisables)

1. **Tocar una parada la elige; tocarla otra vez la juega.** Antes, un toque empezaba a jugar. Si se prefiere el
   comportamiento anterior, en `ui.js` el `onclick` de `.tramo` puede llamar `cb.start` directo y dejar el detalle.
2. **HISTORIA ya no empieza el juego después del prólogo**: ahora abre LA PELÍCULA. Para jugar están CONTINUAR / JUGAR.
3. **Los capítulos se abren al verlos en el juego** (no se destripa la historia). Si se quiere todo abierto desde el
   inicio, basta con que `open` devuelva `true` en `CINE` (`main.js`).
4. **Las escenas de jefe salen sin «PLAN DE BATALLA»** en la película (son instrucciones de controles).

## Pendiente

1. **No probado:** teléfonos y tabletas reales, lectores de pantalla, la actualización de una instalación PWA y una
   película completa vista a mano con sonido.
2. A 360 × 740 con Guadalajara elegida el menú se desplaza 23 px (21 px en V60.1.0).
3. Lo de V60.1.0 sigue igual: cámara de Guadalajara hasta el muro (no se hizo) y paneles de opciones, tienda y guía que
   se desplazan en pantallas chicas.

## Preguntas para quien hace el juego

- Nombres y roles para los créditos (`CONFIG.credits` está vacío a propósito).
- ¿Usar `assets/audio/guadalajara_aventura_v24.mp3` como música de Guadalajara?
- ¿Fusionar esta rama en `release/v59` y en `main`?

## Cómo se midió (guiones fuera del repo)

- Paradas: por cada mundo y cada parada, clic y revisión de que `#tramoInfo` no se corte (`scrollWidth/Height`), que
  `#missionsLabel` quede bajo el título y que `#menu` no se desplace.
- Récords: guardado con `bestTime 754, bestScore 128450, wins 7, bank 2350`; fondo de `#records` contra el tope de
  `.menuFoot`, con Guadalajara (13 paradas) y La Escuela, comparado con el código de V60.1.0 (`git worktree`).
- Película: todos los capítulos abiertos con las llaves de `localStorage` (`camion-cinematic-*-seen`,
  `camion-boss-cinematic-v38-scene-<i>`) más `G.save.chase.wins` y `G.save.epilogue`.
