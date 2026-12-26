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

# V59.3.0 · Armas de la Luna, botón de puntería, OVNI y gestos de Doña Tóxica

## Espada y arma láser (se encuentran, se recogen y se cuentan)

- En la Luna hay **dos objetos recogibles**: la espada de energía y el arma láser (`world.js`). Nunca quedan sobre una
  plataforma con asteroides. Al recogerlas se cuentan (`run.weapons`, HUD «LÁSER · 1/2») y la última recogida es la que
  Sofía lleva en la mano, con animación propia de recoger.
- Solo se usan con el traje de astronauta y fuera del agua; en las otras misiones el botón sigue siendo PATEAR.
- Espada: tajo con alcance 100 (la patada llega a 64). Láser: proyectil que choca con muros y enemigos; el jefe que
  embiste lo bloquea de frente.
- Los cuadros sólidos de Sofía con arma/espada van en `assets/production/sofia_astro_armas/atlas.webp`; los efectos
  (anillo, bola, proyectil, estallido, polvo, arco, rayos, iconos) van **aparte** en `assets/fx/v59_armas_ovni.webp`.

## Botón del arma = joystick de puntería con mira

Con arma en la mano, el botón PATEAR cambia a **LÁSER** o **ESPADA** (icono de retícula o de espada) y funciona como
el stick derecho de un shooter táctil:

- **Toque rápido**: un disparo/tajo con **autoapuntado** al enemigo visible más cercano (en cualquier dirección).
- **Arrastrar**: aparece la **mira en el escenario** (trayectoria punteada hasta el primer muro + retícula). Mientras
  se mantiene apuntado dispara en ráfaga al ritmo de recarga (0.42 s láser, 0.5 s espada). Apuntar hacia atrás voltea
  a Sofía.
- **Asistencia suave**: si la línea pasa a ≤ 14° de un enemigo, la mira se pega a él (candado con esquinas). A más de
  eso no corrige: la puntería es del jugador.
- **Cancelar**: regresar el dedo al centro y soltar no dispara.
- Anillo de **recarga** alrededor del botón; perilla que sigue al pulgar; aro de alcance mientras se apunta.
- Sin arrastrar, un marcador tenue indica qué enemigo tomaría el autoapuntado.
- Teclado (X/U) y botón X del mando: autoapuntado al enemigo más cercano **delante** de Sofía (±50°) o recto.
- **Mando**: la palanca derecha apunta y dispara en ráfaga mientras se inclina (zona muerta 45 %).
- La espada usa la mira solo para elegir el lado y mostrar el abanico de alcance.
- La mira se calcula en el núcleo (`game.js · solveAim`) y el dibujo usa ese mismo resultado: lo que se ve es hacia
  donde sale el disparo.

## OVNI

- Enemigo volador nuevo en la Luna (`enemies.js · ovni`, 2 de vida): **avisa cargando** y dispara de lado, o un rayo
  vertical si Sofía pasa por debajo. Hoja propia `assets/enemies/extra/ovni.webp`.

## Doña Tóxica

- Hoja nueva en las cinemáticas (`assets/cinematica/toxica_v59/`): reposo, furia, resopla, puños, combo y retratos de
  radio. Cada línea puede llevar un **gesto** (`pose`) que se aplica solo a quien habla y se revierte después.
- La escena de la sonrisa (`pc_apagon`) conserva el arte anterior; solo se incluyen los cuadros que se usan.

## Otros

- HUD: la fila de objetos ya no se ocultaba con armas pero sin objetos (antes la cuenta de armas quedaba invisible).
- Recortes reproducibles en `tools/arte/v59/` (ver su `LEEME.md`).

## QA

- `node --test tests/*.test.js`: todas pasan (8 pruebas nuevas en `tests/armas_ovni_v59_3.test.js`, 2 de ellas de la
  mira, y 1 del mando en `tests/v59_1_0.test.js`).
- Integrado encima de V59.1.0 (Guadalajara y mando) y V59.2.0 (audio y texto grande), publicadas en `main` por otra
  sesión mientras se hacía este trabajo.
- Chromium con toques reales (CDP) en 844×390, 667×375 zurdo y 390×844: toque = autoapuntado, arrastre = mira y
  ráfaga, candado sobre el OVNI, cancelar no dispara; sin errores de consola. HUD revisado también a 360×740.

## Limitaciones conocidas

- La pose de disparo de Sofía es horizontal: al apuntar en diagonal el proyectil sale en el ángulo correcto, pero el
  brazo no se inclina (no hay cuadros de disparo hacia arriba/abajo).
- Sin cuadros de saltar/dash/herida con arma: en esos estados se usa el traje de astronauta normal.
- En PC no hay puntería con el mouse (solo autoapuntado con X/U).
- La palanca derecha del mando solo se probó con un mando simulado (prueba automática), no con uno físico.
- No probado: teléfono real, actualización de una PWA instalada, balance fino del OVNI, sonidos nuevos (usa los
  existentes `shoot`/`kick`/`power`).

# V59.4.0 · La barranca más larga y profundidad 2.5D en todos los mundos

## Cascadas del Cielo: cinco tramos (antes tres)

- Orden: EL DESCENSO INICIAL → LAS CASCADAS MEDIAS → **LA GARGANTA** → **EL FONDO DE LA BARRANCA** → LA PLATAFORMA
  FINAL. Profundidad del mundo: 4 935 → 8 225 u (+67 %).
- Los dos tramos nuevos usan las láminas 1 y 2 **espejadas** (no hay arte nuevo). El render voltea la lámina y sus
  capas de atmósfera y follaje (`worldArt.flip`, temas `cascadas_01m` y `cascadas_02m`). Cada tramo tiene capítulo,
  letrero, contrato y estilo propios.
- La salida de cada tramo cae sobre la entrada del siguiente. La salida del Fondo es la repisa derecha (P02_16
  espejada): desde la izquierda no hay forma de caer sobre la entrada de la Plataforma final.
- Retos nuevos, en todos los tramos:
  - **Tirolesas de bejuco** (6): una por tramo y dos en La Garganta. Desde el helipuerto y la repisa de arranque
    basta con salir por la orilla para colgarse.
  - **Losas de runa que se caen** (14): piedra con la franja de luz cian de las piedras del arte. Al pisarlas
    parpadean, se agrietan y caen; reaparecen a los 2,8 s.
  - **Piedra flotante** que sube y baja en El Fondo.
- Arreglos de colisión sobre el arte (también en los tramos originales):
  - Los **puentes colgantes pintados** de las láminas 2 y 3 se atravesaban. Ahora son tablones: se pisan y se bajan
    con BAJAR, porque la ruta de siempre pasa por debajo.
  - **15 islotes pintados** no tenían colisión (10 en la lámina 1 y 5 en la 2). Se midieron sobre el arte y ya se
    pisan.

## Profundidad 2.5D en Guadalajara, el submarino, el espacio y las cascadas

El efecto de La Escuela (V58.8.41) llega a los demás mundos. Es solo dibujo: la física no cambia.

- **Cámara viva**: si Sofía se queda quieta, la cámara se acerca hasta un 4 %. Además da un empujón y se inclina un
  poco con el dash, la patada, los golpes y las caídas fuertes. Con un jefe cerca no se acerca. Bajo el agua no se
  inclina.
- **Luz y aire de cada mundo**:
  - Guadalajara: bruma cálida y rayos de sol. En el tramo nocturno y con el contrato NOCHE no hay sol: la bruma es fría.
  - Cascadas: rayos fríos, rocío y gotas que caen.
  - Submarino: haces de luz que se apagan al bajar.
  - Espacio: bruma violeta y polvo frío, sin rayos.
- **Primer plano**:
  - Guadalajara: papel picado, faroles y follaje.
  - Cascadas: helechos y lianas.
  - Submarino: helechos en la isla; algas y coral bajo el agua.
  - Espacio: rocas y cristales.

  Las piezas se abren alrededor de Sofía y de los enemigos (o se vuelven translúcidas si son delgadas).
- **Sombras en la pared** solo en las cascadas, donde la lámina permite distinguir pared y cielo (también en las
  láminas espejadas).
- En **modo ligero** solo quedan la cámara y el primer plano. Con «reducir movimiento» no hay acercamiento,
  inclinación ni vaivén.
- **La Calzada** tiene su propio motor de persecución y no cambia.

## QA

- `node --test tests/*.test.js`: 205/205.
- Pruebas nuevas:
  - `tests/profundidad_25d_v59_4.test.js` (4): ejecuta el código real de la cámara.
  - `tests/parafalls_v2.test.js`, reescrita para cinco tramos. Revisa el trazado sobre el arte, incluido el espejo. Con
    la física real comprueba que se llega a las cinco salidas y los cuatro puntos de control, y que cada tirolesa,
    cada losa y la piedra móvil son alcanzables. Solo cuenta dónde queda Sofía de pie y quieta, no el primer roce.
- **Ruta completa nueva** (`tests/fixtures/parafalls-route.json`). La generó un buscador que juega con `G.step` real,
  con guardianes, losas y tiempos. Si una acción falla, la prohíbe y vuelve a empezar. Resultado: victoria en 61 s
  de juego, con los 5 puntos de control, las 5 salidas y 0 muertes. Esa ruta no usa tirolesas ni losas: son
  opcionales.
- Chromium:
  - Capturas de los tramos espejados, las losas (sólida → tiembla → cae), la piedra móvil, los puentes y las
    tirolesas, y de las piezas de primer plano de cada mundo.
  - Sin errores de consola.
- Costo de dibujo por cuadro (Chromium sin GPU, 844×390, comparado con V59.3.0):
  - Espacio: 0,3 → 0,7 ms.
  - Isla: 0,4 → 0,9 ms.
  - Cascadas: 5,4 → 6,7 ms.
  - Guadalajara de noche: 5,0 → 6,6 ms.
  - Guadalajara de día: sin cambio (ya costaba ~8,5 ms).

## Limitaciones conocidas

- Los tramos nuevos repiten las láminas 1 y 2 en espejo. Quien conozca el nivel reconocerá el paisaje.
- Algunas repisas del paquete original no coinciden del todo con el dibujo; por ejemplo, P02_12 queda unos 28 px
  dentro de la piedra. No se tocaron: no forman parte de este cambio.
- Para bajar de los puentes hay que usar BAJAR. Sin esa acción, el buscador con la física real también llega a las
  cinco salidas y a los cuatro puntos de control; solo quedan fuera 3 repisas de la Plataforma final, las que están
  debajo del puente.
- No hay lianas para columpiarse en la barranca. No encontré un lugar en las láminas donde aportaran sin tapar una
  repisa.
- No probado: teléfono real ni el balance de dificultad con jugadores. El costo de dibujo en un teléfono lento
  puede ser mayor que lo medido aquí.
