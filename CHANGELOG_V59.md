# V59.0.0 · Salto de versión: V59 queda como principal

La línea V58.8.x (de V58.8.23 · Santuario de Poseidón a V58.8.43) pasa a ser **V59**, la versión principal en `main`.

## Por qué

En el historial de `main`, la V58.9.0 (`release/v58.9.33-unificado`) quedó *antes* que V58.8.23–V58.8.43, porque la
compilación de Poseidón se importó encima con su numeración 58.8.x. Al comparar números, 58.9 parecía más nueva que
58.8.43 sin serlo. Con V59 el número vuelve a ir en orden.

## Cambios

- `js/core/config.js`: `version` → `59.0.0`.
- `sw.js`: `CACHE` → `59.0.0` y `config.js?v=59.0.0` en el precache.
- `Se_Me_Fue_El_Camion.html`: `config.js?v=59.0.0`.
- `tests/v58_8_21_visual.test.js`: comprueba que el `CACHE` del service worker coincide con la versión de `config.js`
  (antes tenía el número escrito a mano).
- `README.md` y `LEEME.txt`: versión principal V59; se corrige la nota que decía que `main` estaba en 58.9.0.

## Sin cambios

- Jugabilidad, niveles, arte y audio: idénticos a V58.8.43.
- Partidas guardadas: se conservan (clave `camion-v36-save`, no depende de la versión).

## QA

- `node --test tests/*.test.js`: 181 de 181 pasan (Node 22).
- Arranque en Chromium sin errores de consola: `CAMION.CONFIG.version` = 59.0.0 y caché `…|59.0.0`.
- No probado: actualización de una instalación PWA existente de V58.8.43 en un teléfono real.

# V59.1.0 · Guadalajara con su imagen completa en cada tramo, y mando

Revisé con capturas los 23 tramos y, en Guadalajara, cada tramo arriba, en medio y abajo. También medí el tiempo de
dibujo, revisé todos los textos y probé los controles. Esto es lo que encontré y cómo quedó.

## 1. Guadalajara: cada tramo con su imagen completa
**El problema.** La función que pintaba la imagen central de cada tramo (`drawScenes`) ya no se llamaba desde ningún
lado. El fondo se armaba solo con las franjas laterales, partidas a la mitad del tramo:
- **Mitad y mitad:** en 6 tramos, una mitad mostraba la imagen propia del tramo y la otra, un cielo genérico de
  atardecer con una ciudad lejana. En medio quedaba una **línea recta de lado a lado**, a veces justo donde está
  Sofía.
  - En el **Mercado tapatío**, la mitad de arriba no mostraba el mercado.
  - En los tramos **de noche** (colonias, Zapopan y Jacarandas), la mitad de abajo cambiaba a atardecer.
- **Dos soles:** ese cielo se repite en espejo y su sol estaba a 55–95 px de la orilla, así que aparecían dos soles
  juntos a ~150 px.

**Cómo quedó:**
- **Imagen completa:** cada tramo con imagen propia la muestra de arriba abajo, en una sola franja: el cielo arriba y la
  calle, el mercado o el andén abajo. Por ejemplo, el mercado ahora baja del atardecer a la catedral, los puestos y el
  empedrado. Aplica a colonias de noche, Zapopan, la terminal, el mercado, el parque, el andén, Jacarandas, el metro y
  Tlaquepaque.
- **Tramos de arte trazado:** el centro, el centro histórico y Portales (la colisión se dibujó encima) conservan sus dos
  mitades. Las azoteas, que no tienen imagen propia, siguen con el cielo de Guadalajara, ahora en una sola franja.
- **Cielo sin sol:** para los lados hay un cielo nuevo (`00_cielo_atardecer_sin_sol.webp`). Donde estaba el sol queda
  su resplandor detrás de las nubes, rellenado con el mismo renglón de nubes y con el color igualado al de alrededor.
  Lleva nombre nuevo para que ninguna caché sirva el viejo. El cielo de una sola pieza, arriba del primer tramo,
  conserva su sol.
- **Uniones entre tramos:** se funden. La parte de abajo del tramo de arriba se refleja bajo la unión y se desvanece en
  110 unidades, así que en la línea de unión ya no hay corte.
  - El reflejo se pinta una vez, en un lienzo aparte a media resolución, y se compone de un golpe.
  - Solo corre con la calidad alta. En un equipo lento, el ajuste automático lo apaga y queda la sombra de antes.
- **Código muerto:** se quitaron `drawScenes`, su fondo de respaldo y su caché.

**Rendimiento.** Mediana del tiempo de dibujo por cuadro, con lienzo sin aceleración en un teléfono horizontal simulado
(844×390 a 3×), en el arranque de cada tramo:
- **Mercado:** 23.4–23.8 ms → 19.1–20.0 ms. Antes pintaba dos franjas y ahora una.
- **Andén del tren ligero:** 20.5–21.4 ms → 22.9 ms. Es el costo del fundido, porque la unión se ve desde el arranque.
- **Colonias de noche:** 27.5–29.4 ms → 30.7–30.8 ms. Mismo caso; la franja de arriba tiene dos capas.

El fundido solo cuesta mientras hay una unión en pantalla. Con aceleración gráfica, la mayoría de los teléfonos, la
diferencia es mucho menor.

## 2. Mando (Xbox, PlayStation u otro compatible)
- **Jugando:**
  - Palanca o cruceta para moverse; arriba y abajo para nadar y para los carriles de la Calzada.
  - **A** salta, **X** patea, **B** o los gatillos derechos hacen DASH, **Y** o LB mandan a las gatas.
  - **START** o SELECT pausan.
  - BAJAR: cruceta abajo, o la palanca empujada recta y a fondo (como el joystick de la pantalla).
  - En la Calzada, A no hace nada: ahí «saltar» cambiaría de carril sin querer.
- **En los menús:**
  - La cruceta lleva el foco al botón más cercano en esa dirección, medido desde los bordes como en una tele (desde
    «JUGAR», la derecha no se mueve porque no hay nada).
  - Sostener la cruceta repite.
  - **A** acepta, **B** regresa (cierra opciones, guía o tienda; reanuda la pausa; salta una cinemática) y START
    reanuda la pausa.
  - En los resultados, B no hace nada, para no salir al menú por accidente.
- **Prólogo y epílogo de la Toxifamilia:** A avanza y B o START los cierran.
- **Detalles:**
  - Al conectar el mando sale un aviso con los botones.
  - Mientras se juega con mando, los controles táctiles se ocultan; un toque en la pantalla los devuelve.
  - El botón enfocado lleva un anillo dorado.
  - La guía, `LEEME.txt` y el `LEEME.txt` del paquete explican el mando.

## 3. Pendientes de la revisión de V59
- `config.js`: el campo `build` ya va con la versión (`v59-1-0-guadalajara-y-mando`).
- README: ya no dice que los cinco mundos y la Calzada son de la rama `release/v58.8.23-poseidon`.
- Pruebas de GitHub (`qa-game.yml`): ahora corren también al subir a `main` y a `release/**`. Antes, lo que se subía
  directo ahí no pasaba por ellas.
  - Al activarlas salió un paso viejo que pedía tres archivos de pruebas que ya no existen (`v53`, `v54` y
    `v57_thematic_villains`). Fallaba con «Could not find» aunque las 184 pruebas pasaban también en GitHub.
  - Se quitó ese paso: la suite completa ya cubre el mar y el espacio.
- Textos: en los mensajes internos de la cinemática de la Toxifamilia (los que avisan si sus datos vienen mal) faltaban
  24 acentos («inválido», «número», «línea»…). Los textos que ve el jugador ya estaban bien escritos: los revisé todos.

## QA
- **Node:** 184 de 184. Prueba nueva `v59_1_0`:
  - Los fondos de Guadalajara.
  - El mando con un control simulado: juego, Calzada, paneles, prólogo y que soltar todo no repita START.
  - La navegación espacial por bordes.
- **Chromium:**
  - Los 13 tramos de Guadalajara, arriba, en medio y abajo, antes y después.
  - Las uniones con y sin fundido.
  - Los 23 tramos, sin errores ni archivos faltantes.
  - La interfaz: 20 pantallas en 3 tamaños, sin errores.
  - Teclado: ENTER, ESC y que Espacio no pulse nada; ENTER con el prólogo abierto no arranca el juego.
  - Mando simulado, de punta a punta:
    - en el menú, la cruceta enfoca y A empieza;
    - la palanca mueve a Sofía y A salta;
    - START pausa y B reanuda;
    - un toque devuelve los controles táctiles;
    - en la Calzada, A no cambia de carril y la cruceta sí;
    - en el prólogo, A avanza y B lo cierra.
  - El precache completo: 417 rutas escritas más 3 que se arman en código, todas existen. Los 33 recursos versionados
    del HTML tienen la misma versión en el service worker.
- **No probado:** un mando real (solo simulado, con la distribución estándar de la Gamepad API) y teléfonos reales.
