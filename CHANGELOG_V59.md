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
  - El precache completo: 419 rutas escritas más 3 que se arman en código, todas existen. Los 33 recursos versionados
    del HTML tienen la misma versión en el service worker. (Corregido en V59.2.0: aquí decía 417.)
- **No probado:** un mando real (solo simulado, con la distribución estándar de la Gamepad API) y teléfonos reales.

# V59.2.0 · Audio parejo (también en iPhone) y texto grande

Medí la sonoridad de cada archivo de audio con ffmpeg (LUFS integrados y pico verdadero), revisé cómo se reproducen y
perfilé el dibujo de los tramos más lentos. Esto encontré y así quedó.

## 1. Audio
- **En iPhone y iPad la música sonaba al 100 %.** Ahí una página no puede cambiar el volumen de un `<audio>`. La música
  (pensada al 16 %) sonaba ~16 dB más fuerte, tapaba los efectos y la opción «Volumen de música» no hacía nada.
  - Ahora la música, el ambiente y los efectos grabados pasan por Web Audio, cada uno con su propia ganancia; el
    elemento queda al 100 %.
  - Si Web Audio no está disponible, se usa el volumen del elemento como antes.
  - Cada efecto suelta sus nodos al terminar, y cada pista al salir.
- **Cada archivo sonaba distinto.** Los volúmenes se habían ajustado a mano como si todos los archivos sonaran igual, y
  sus sonoridades van de −4 a −45 LUFS. Ahora cada archivo se compensa hacia una referencia de su clase (ambientes
  −24 LUFS, efectos −16 LUFS). El volumen de cada llamada queda como la intención relativa y el pico nunca pasa de
  −1 dBFS. Sonoridad efectiva, antes → ahora:
  - Alertas de las gatas: −8 → −20 LUFS (antes, ~28 dB sobre la música).
  - Entrada del jefe: −39 → −19 LUFS (antes se oía menos que la música).
  - Ronroneos: −46 y −44 → −27 LUFS.
  - Derrota del jefe: −9 → −19 LUFS (su archivo tiene picos sobre 0 dBFS; ahora quedan abajo).
  - Ambiente de la escuela: −64.5 (no se oía) → −44 LUFS.
  - Ambiente de la calle: −32.7 (más fuerte que la música, −35.8) → −44 LUFS.
  - La música no se tocó: la del mar va 3 dB abajo de la principal a propósito (V58.3).
- **Bucle nuevo de la calle** (`ambiente_calles_guadalajara_v59_2.mp3`).
  - El original tenía unos 2.5 s de ruido agudo (cláxones o frenos, a −12 dBFS) cada 12 s, en Guadalajara (13
    tramos), y un chasquido en su unión: un salto de 45× lo normal.
  - El nuevo toma el tramo tranquilo del original (8.15 s, con un coche que pasa), cierra el bucle con un fundido y
    queda a −24 LUFS. La unión ahora salta 1.1× lo normal.
- **Precarga 2.8 MB más ligera.** `guadalajara_aventura_v24.mp3` (2.7 MB) se descargaba en cada instalación pero
  ningún código la usaba. Tampoco se descarga ya el bucle viejo de la calle. Los dos siguen en el repositorio y quedan
  fuera del paquete (`tools/assets_retirados.txt`).

## 2. El fundido de las uniones cuesta la mitad
Al componer el reflejo, la ampliación es ahora al píxel más cercano en vez de bilineal. Con la unión a la vista, en un
teléfono simulado sin aceleración, el costo pasó de ~+5 ms a ~+2.5 ms por cuadro. Aumentado al doble no se distingue.

Perfil de Portales, el tramo más lento, con lo que cuesta cada imagen por cuadro:
- El panel pintado y su capa de cornisas: 2.6–5.2 ms.
- El cielo y la ciudad lejana de los lados: 3.9 ms.
- El fundido: 2.4 ms antes, ~1.2 ms ahora.
- El JavaScript del juego no llega al 2 %: el costo es pintar imágenes.

## 3. Opción «Tamaño del texto» (Opciones → Pantalla y controles)
- **GRANDE** agranda el marcador, los avisos y los letreros ~25 %.
  - En el teléfono vertical, el objetivo pasa de 8 a 10 px, el mundo de 7 a 9 px y las gatas de 8 a 10 px.
  - En horizontal y escritorio, el objetivo pasa de 9 a 11 px, la vida y los cristales de 15 a 18 px, y los avisos
    de 11 a 13 px.
- En vertical el marcador se ensancha, cabiendo en el hueco hasta la vida, y el letrero del tramo baja 24 px para no
  encimarse.
- En horizontal el ancho no cambia, porque al lado está el letrero; el objetivo usa sus dos renglones.
- Por defecto sigue en NORMAL. Se guarda como las demás opciones.

## Revisado sin cambios
- **Azoteas:** el fondo dibujado en código para las azoteas es un collage roto (recortes de otro atlas que no llenan
  el ancho). Por eso se queda con el cielo de Guadalajara.
- **Costados del centro histórico y Portales:** siguen con el cielo de Guadalajara. Repetir su arte trazado a los lados
  dejaría cornisas pintadas que parecen pisos y no lo son.

## QA
- **Node:** 189 de 189. Prueba nueva `v59_2_0`:
  - Las cuentas de sonoridad y que ningún pico pase de −1 dBFS.
  - Web Audio con un contexto simulado: las pistas y los efectos con su ganancia, el elemento al 100 %, el volumen del
    jugador, el cambio de ambiente con la pista vieja desconectada y los efectos que sueltan sus nodos.
  - El respaldo sin Web Audio.
  - La precarga del audio.
  - La opción de texto.
- **Chromium:**
  - Las pistas pasan por Web Audio con las ganancias esperadas (música 0.16, calle 0.105), con el audio desbloqueado
    por un clic real en «JUGAR» y sin errores.
  - Los 23 tramos, sin errores ni archivos faltantes.
  - La interfaz: 20 pantallas en 3 tamaños, con texto normal y con texto grande, sin errores ni textos cortados.
  - Teclado y mando.
  - La precarga completa: 418 rutas escritas (una menos que en V59.1.0) más 3 que se arman en código, todas existen;
    los 33 recursos versionados del HTML tienen la misma versión en el service worker.
- **No probado:** un iPhone real (el arreglo sigue la regla documentada de iOS: allí el volumen de un `<audio>` no se
  puede cambiar) y escuchar la mezcla: las medidas son numéricas.
