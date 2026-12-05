# V60.1.0 · Acabado de los mundos pintados y de los bordes

Solo dibujo, salvo la cámara del mar, la Luna y Parafalls (punto 3). La física, los niveles y los enemigos no cambian.

## 1. Sofía al saltar y aterrizar

- Polvo al aterrizar (0,35 s; 0,5 s en un aterrizaje duro); se estira al despegar y se aplasta más en un aterrizaje
  duro (`render.js` · `drawLandDust`, `drawPlayer`).

## 2. Guadalajara

- Bruma en el borde alto del dibujo del tramo 1 (`topHaze`). Antes, una línea recta entre el atardecer morado y el
  cielo azul del dibujo.
- En Centro Histórico y Los Portales, el fundido de la unión entre tramos se repite sobre la pintura
  (`joinOverPanel`). Antes, un corte recto a lo ancho del panel.
- **Muros:** la cámara se asoma 50 u más allá de los muros y ahí se veía una losa lisa oscura: **77 px a 1280 × 720
  en los dos extremos de los 13 tramos** (medido en capturas). Ahora no se pinta la losa: el fondo, que ya estaba
  pintado detrás, sigue a la vista y se oscurece hacia afuera (`drawSolids` · `edgeShade`, 0,85 al límite de la
  cámara). El muro físico y la cámara no cambian.
  - Se probó primero llevar la cámara hasta el muro, como en los mundos pintados. Se descartó: cambia qué está «en
    pantalla» (enemigos que se activan cerca de la vista, gatas que eligen enemigos visibles) y la partida grabada de
    la campaña (`campaign_progress.test.js`) dejó de terminar Guadalajara. No se cambia el juego de la misión principal
    por un detalle de dibujo.

## 3. Mar, Luna y Parafalls: la cámara ya no pasa de los muros ni del borde de la lámina

- `game.js` · `cameraBounds`, la misma regla que ya tenía la escuela. Antes se asomaba 50 u y se veía el muro al
  empezar casi todos sus tramos (77 px a 1280 × 720, 41 px a 844 × 390, 63 px a 390 × 844, 110 px a 1920 × 1080).
  Ahora, 0.
- Parafalls mide 926 u: con el teléfono acostado o en 21:9 la vista es más ancha que el mundo y la cámara queda
  centrada. Ahí los lados se rellenan con la lámina en espejo, oscurecida hacia afuera (`mirrorSides`, `edgeShade`).
- **Ojo, no es solo dibujo:** en esos tres mundos la cámara llega hasta 50 u menos a los lados; lo que depende de
  «estar en pantalla» cambia en esa franja. Las partidas grabadas del mar y de Parafalls siguen pasando.

## 4. Parafalls

- **Cielo arriba de la primera lámina.** Al empezar, la cámara se asoma ~56 u por encima del dibujo y ahí había un
  relleno azul liso (`#2684d3`, ~85 px a 1280 × 720) con un borde recto contra el cielo pintado (más claro). Ahora
  (`topCap`, `drawTopCap`): el color del 2 % de arriba de la lámina, promediado en 8 tramos a lo ancho, se estira hacia
  arriba y se oscurece poco a poco hacia el azul de borde; el borde alto del dibujo se funde hacia él en 90 u. Medido
  en la unión, en las 1280 columnas (cámara en lo más alto, izquierda, centro y derecha): antes, un salto de hasta 200
  niveles por canal entre la fila de arriba y la de abajo (las nubes blancas del dibujo contra el azul liso); ahora,
  ≤ 3, lo mismo que entre dos filas vecinas de ese cielo.
  - Sin espejo (el avión saldría de cabeza) y sin `getImageData` (funciona aunque el lienzo quede «manchado»).
  - Dos errores corregidos en el camino: con 48 tramos se veían rayas verticales; y estirar la fila con suavizado
    dejaba el borde de abajo con alfa ~0,8 (el escalón seguía). Además se pinta después de las capas de ambiente de la
    cascada, que solo cubren la lámina.
- **Unión entre cascadas.** Cada cascada es una pintura aparte y se veía un corte recto a lo ancho. Ahora un banco de
  nubes (`cloudBank`), casi todo hacia abajo: la salida del tramo 1 está 11 u arriba de la unión y se sigue viendo. Su
  borde alto ya no es una línea: bultos grandes tapan la unión y, encima, bultos chicos de altura y paso irregulares
  (la cresta sube hasta ~20 u).

## Costo

Chromium sin pantalla, CPU, mediana de 40 dibujos a 1280 × 720 forzando el rasterizado:

| Vista | V60.0.0 | V60.1.0 |
|---|---|---|
| Parafalls, cámara en lo más alto posible | 8,0 ms | 9,1 ms |
| Parafalls, cámara en la unión | 11,2 ms | 11,1 ms |
| Guadalajara, extremo izquierdo | 12,2 ms | 12,0 ms |

La de arriba es la vista más cara para el cielo nuevo (cubre ~260 u); al empezar el tramo la cámara se asoma ~56 u.

## Archivos

`js/app/render.js`, `js/core/game.js`, `js/core/config.js` (versión), `Se_Me_Fue_El_Camion.html` y `sw.js`
(`?v=` de los tres y `CACHE` → `60.1.0`, para que una instalación PWA reciba el cambio). Pruebas:
`tests/v60_camara_pintados.test.js` (nueva), `tests/rendimiento_capas.test.js` y `tests/v58_8_21_visual.test.js`.

## QA

- `node --test tests/*.test.js`: 209 de 209 pasan. La prueba de cámara falla con la cámara anterior.
- Chromium (Playwright), sin errores de consola:
  - Los 23 tramos (`tools/qa/qa_23_tramos.js`): 23 capturas, sin errores ni archivos faltantes.
  - Recorrido de interfaz (`tools/qa/tour_interfaz.js`) a 1280 × 720, 844 × 390 y 390 × 844: salida idéntica a la de
    V60.0.0 (lo que marca —paneles de opciones, tienda y guía que se desplazan— ya estaba).
  - Capturas de Parafalls (inicio de cada tramo, uniones a la izquierda, centro y derecha, lo más alto) a 1280 × 720,
    844 × 390 y 390 × 844, y de Guadalajara en los dos extremos de los 13 tramos a 1280 × 720, 844 × 390 y 390 × 844.
- **No probado:** teléfonos y tabletas reales, pantallas de alta frecuencia reales, la actualización de una instalación
  PWA existente y una partida jugada a mano.

# V60.0.0 · De demo a juego completo: presentación, menú, progreso, créditos y fluidez

V60 retoma el plan de `docs/CONTINUAR_V59_3_0.md` (continuar, logros, estadísticas y créditos) y agrega la entrada al
juego, un menú nuevo, dibujo interpolado y golpes con más peso. La física, los niveles, los enemigos y el arte de los
mundos no cambian.

## 1. Entrada al juego: pantalla de título

- Al abrir el juego aparece una portada animada antes del menú: la fachada de la escuela, el camión de la Ruta 6 que se
  va (humo incluido), Sofía corriendo tras él con Luna y Morita, y el logo «¡SE ME FUE EL CAMIÓN!».
- La barra de la portada es la carga real: los recursos esenciales se cargan por partes y la barra avanza con ellos.
  Cuando terminan, el botón cambia a «▶ TOCA PARA EMPEZAR».
- Se entra con ENTER, ESPACIO, el botón A del mando, un clic o un toque en cualquier parte. La música del menú empieza
  ahí (los navegadores no dejan sonar audio antes de que la persona toque algo).
- El menú entra con una animación corta. Con «reducir movimiento» del sistema, la portada y el menú no se animan.
- Para QA, `?qa=1` salta la portada; `?qa=1&title=1` la muestra.

## 2. Menú principal

- El menú ocupa toda la pantalla, con el arte del mundo elegido de fondo y un fundido al cambiar de mundo.
- **CONTINUAR.** El botón grande dice «▶ CONTINUAR · PARADA n» (o «TRAMO n» en La Calzada) y sigue desde la parada más
  lejana del mundo elegido. Un mundo terminado se juega desde el inicio. Empezar desde el principio sigue siendo el
  botón «1» de las paradas, y la parada desde donde se continúa se marca en la lista.
- Al abrir el juego queda elegido el siguiente mundo de la historia que falta terminar.
- Cada mundo muestra su avance (barra) y «✓ TERMINADA» cuando ya se ganó. Arriba, el porcentaje completado del juego.
- Botón nuevo «🏆 LOGROS» en la fila de abajo.

## 3. Progreso: logros, estadísticas y porcentaje

Nuevo `js/core/progress.js` (lógica pura, sobre el mismo guardado, clave `camion-v36-save`).

- **26 logros** en cinco grupos: historia (uno por mundo; el último es «historia completa»), colección (llaves USB,
  escena post-créditos, zonas secretas), combate (jefes, jefes secretos, enemigos, ayudas de las gatas, derribos en La
  Calzada), habilidad (calificación S, «sin un rasguño», difícil, objetivos opcionales de los tramos) y tienda
  (mejoras y cristales al banco). Los que tienen meta muestran su avance («12 / 20»).
- Al conseguir uno aparece la tarjeta dorada «🏆 LOGRO DESBLOQUEADO», en la cola de tarjetas (no se encima con el letrero
  del tramo). Los logros de una misión también salen en su pantalla de resultados.
- **Estadísticas:** tiempo jugado, enemigos, jefes, cristales al banco, ayudas de las gatas, derribos, caídas, llegadas,
  récord y mejor tiempo, y la mejor calificación de cada mundo.
- **Porcentaje completado:** misiones terminadas, llaves USB, zonas secretas y logros, cada uno vale lo mismo por pieza.
- Panel «PROGRESO» (botón LOGROS) con todo lo anterior y la lista de los 26 logros con su avance.
- El modo práctica no cuenta: ni logros, ni estadísticas, ni misiones terminadas.

### Partidas guardadas de antes de V60

Antes no se guardaba qué misiones estaban terminadas. Al abrir una partida vieja se deduce así: cuenta como terminada
la misión que tiene calificación (se da al ganarla, desde V58.8.27), La Calzada si tiene victorias, Cascadas del Cielo
si ya se vio el epílogo, o una misión cuya última parada se alcanzó **y** cuya misión siguiente ya se empezó.

Limitaciones, dichas tal cual:

- Desde V58.8.20 todas las misiones están abiertas. Quien llegó a la última parada de un mundo y luego empezó el
  siguiente sin ganar el primero queda con ese mundo como terminado.
- Los contadores nuevos (tiempo jugado, enemigos, caídas…) empiezan en cero: antes no se guardaban.
- Los logros que ya se cumplían con lo guardado se reconocen al abrir el juego, una sola vez, con el aviso
  «🏆 n LOGROS DESBLOQUEADOS CON TU PROGRESO» en el menú.

## 4. Créditos

- Rodillo de créditos desde el panel de progreso y, al ganar la última misión, con el botón «▶ CRÉDITOS» del resultado.
- Muestra a los protagonistas, la Toxifamilia, los jefes de cada mundo, los mundos, la música del mundo marino y el arte
  que aportó el autor. Se detiene con «GRACIAS POR JUGAR» al centro.
- **No inventa nombres.** Los roles de personas (creador, historia, pruebas de juego) están vacíos en
  `CONFIG.credits` (`js/core/config.js`) y solo aparecen los que tengan nombres escritos ahí.
- Si después viene la escena post-créditos (las seis llaves USB), «SALTAR» lleva al final del rodillo y deja el botón
  «▶ ESCENA POST-CRÉDITOS»; no la pierde.

## 5. Fluidez: dibujo interpolado

La simulación sigue en pasos fijos de 1/60 s (mismo resultado en cualquier pantalla). Antes se dibujaba el último paso
completo: en pantallas de 90, 120 o 144 Hz se repetían cuadros, y a 60 Hz con tirones había cuadros con dos pasos y
cuadros sin ninguno. Ahora, nuevo `js/core/interp.js`, cada cuadro se dibuja en el punto intermedio entre los dos
últimos pasos: Sofía, cámara, gatas, enemigos, proyectiles, partículas, plataformas móviles y, en La Calzada, la moto,
el tráfico y la cámara. Después de dibujar se devuelve el valor exacto, así que la simulación no cambia (prueba
`v60_fluidez`: misma partida con y sin interpolar). Los teletransportes (reaparecer, puertas) no se barren.

Medido:

| Dónde | Qué | Antes | Ahora |
|---|---|---|---|
| Node, Sofía corriendo en piso plano | error del avance por cuadro (relativo a un paso) a 60 Hz con ±1,5 ms, 90, 120 y 144 Hz | 0,21 · 0,71 · 1,00 · 1,18 | 0 en los cuatro |
| Chromium (sin pantalla), Guadalajara, 127 cuadros | cuadros repetidos · desviación media de la velocidad en pantalla | 17 · 0,395 | 0 · 0,181 |
| Chromium (sin pantalla), La Calzada, 150 cuadros | cuadros repetidos · desviación media | 32 · 0,43 | 0 · 0 |

En Guadalajara queda desviación porque Sofía acelera, salta y choca durante la medición. **No medido:** un teléfono o
una pantalla de 120 Hz reales.

## 6. Golpes con más peso

- Pausa breve al pegar: 45 ms al vencer a un enemigo, 80 ms al golpear a un jefe y 160 ms al vencerlo. Detiene el
  reloj del cuadro, no la lógica. Se apaga con «Sacudida de pantalla: NO» (Opciones) y en el modo de QA manual.
- Al usar el teclado se ocultan los controles táctiles; vuelven al tocar la pantalla.

## 7. Menús con teclado

- ESC regresa en los paneles, igual que B en el mando: cierra opciones (a la pausa si se abrieron desde ahí), guía,
  mejoras, logros y créditos, y salta las cinemáticas. En la pausa, ESC sigue reanudando; en los resultados no hace
  nada.
- **Error de antes corregido:** ESC en la cinemática de un jefe reanudaba el juego sin cerrarla bien, y la cinemática no
  quedaba marcada como vista (volvía a salir en la siguiente sesión). Ahora hace lo mismo que «SALTAR».

## 8. Otros arreglos

- **Fuga de la práctica (error de antes):** en práctica, el guardado se copiaba solo un nivel y las medallas de los
  contratos de tramo se colaban al guardado real la siguiente vez que algo guardaba. Ahora la práctica trabaja sobre
  una copia completa (`tests/v60_progreso_juego.test.js` falla con la copia de antes).
- Resultado de la última misión: «▶ CRÉDITOS» arriba y las otras dos acciones lado a lado; el panel ya no se desplaza
  (antes de este ajuste se desplazaba 11 px a 1280 × 720 y 7 px a 390 × 844).
- Al volver al menú desde una partida se guarda el progreso (los contadores no se pierden).

## Archivos

- Nuevos: `js/core/progress.js` (ya en la rama desde V59.3.0 en curso, ahora cargado), `js/core/interp.js`,
  `css/v60_pro.css`, `tests/v60_fluidez.test.js`, `tests/v60_progreso_juego.test.js`.
- Cambian: `js/core/game.js`, `js/core/chase.js`, `js/core/config.js`, `js/app/main.js`, `js/app/ui.js`,
  `js/app/audio.js` (sin ambiente de calle en el menú), `js/app/input.js`, `Se_Me_Fue_El_Camion.html`, `sw.js`
  (`CACHE` → `60.0.0` y precarga de los archivos nuevos).

## QA

- `node --test tests/*.test.js`: 205 de 205 pasan.
- Chromium (Playwright), sin errores de consola:
  - Recorrido de interfaz (`tools/qa/tour_interfaz.js`) a 1280 × 720, 844 × 390 y 390 × 844. Frente a V59.2.0, la única
    diferencia que marcó la auditoría fue el desplazamiento de la victoria final, ya corregido.
  - Los 23 tramos (`tools/qa/qa_23_tramos.js`): 23 capturas, sin errores ni archivos faltantes.
  - Teclado (`qa_teclado.js`) y mando (`qa_mando.js`, `qa_mando_menu.js`): mismo resultado que V59.2.0; además, con
    mando, A en la portada, la fila de abajo llega a LOGROS, B cierra el panel y salta los créditos.
  - ESC en logros, créditos (incluido el salto con escena post-créditos), opciones desde la pausa y cinemática de jefe.
  - Partida vieja simulada en `localStorage`: elige La Calzada, dice «CONTINUAR · TRAMO 2», avisa 6 logros y marca 26 %.
- **No probado:** teléfonos y tabletas reales, pantallas de alta frecuencia reales, la actualización de una instalación
  PWA existente y un recorrido completo de la historia jugado a mano.
