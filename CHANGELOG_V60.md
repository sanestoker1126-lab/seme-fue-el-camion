# V60.4.0 · Arte del Drive «Seme» en La Calzada, la Luna y el mar

Se revisó la carpeta «Seme» del Drive y se integró el arte que el juego no tenía. Todo es decoración: no hay choques,
objetos, enemigos ni mecánicas nuevas.

## 1. La Calzada (`js/app/chase_render.js`), paquete «Calzada parallax V59.3.1»

- **Jacarandas y faroles** fijos en la banqueta del panorama; **gente** (familia, muchacho, ciclista, señora, el de la
  fruta) que camina por la banqueta con su propia velocidad; **autos de fondo** (rojo, taxi, azul, camión) pegados a la
  guarnición, más chicos, con menos color y algo transparentes para que no se confundan con el tráfico que estorba.
- **Cambios respecto del documento del paquete** (decisiones revisables):
  - Árboles y faroles con factor 1 (fijos en la banqueta), no 1,12: con 1,12 correrían más rápido que la calle
    estando detrás de ella.
  - Peatones y autos con velocidad propia en el mundo (peatones 30–150 u/s; autos 220 u/s), no con un factor fijo:
    así no patinan. Con la moto a 560 u/s los autos se ven a 0,61 de la calle (el documento pedía 0,62).
  - Los autos del arte miran a la izquierda; se voltean para que vayan en nuestro sentido (si no, irían en reversa).
- Con calidad de efectos < 75 % no se dibujan gente ni autos (quedan árboles y faroles). La bruma de los autos se
  aplica una vez a una copia de la hoja, no en cada cuadro.
- PNG de 1,0 MiB → WebP de 248 KB (alfa sin pérdida, comprobado píxel a píxel).

## 2. La Luna (`js/app/depth_layers.js`), paquete «mar y espacio V58.7»

- Los dos planetas lejanos (con anillo y rojo) son ahora los **pintados**; los **asteroides medios** se cambiaron por
  **meteoritos pintados** que cruzan despacio en la dirección de su estela y aparecen y se apagan sin saltos.
- No se agregaron más planetas: el fondo pintado ya tiene un planeta con anillo, la Tierra y una luna grande.
- Los recortes de meteoritos traían pedazos de los vecinos en las orillas: se limpiaron (se deja la pieza mayor).
  Quedaron fuera el 01 y el 06, cuya estela no deja claro hacia dónde van.
- Hoja nueva `assets/parallax/espacial/depth_v6/cielo_luna.webp` (512 × 360, 57 KB). Mientras no carga (o en las
  pruebas, sin cargador) se ve lo dibujado con código.

## 3. El mar (`js/app/depth_layers.js`)

- **Corrientes turquesa pintadas** (columnas): a la imagen original se le desvanecieron las puntas de arriba y abajo
  porque no empata en vertical; las columnas se enciman y no se ven cortes. Solo en lo hondo (desde 1200 u bajo la
  superficie) y **solo con calidad alta (≥ 90 %)**, porque llenan mucha pantalla.
- **Ballenas, ballenato y un leviatán amable** que nadan lejos a la derecha (factor 0,3), tenues cerca de la
  superficie y más visibles en lo hondo; nunca a menos de 220 u de la superficie.
- Hojas nuevas `assets/parallax/marino/depth_v5/corrientes.webp` (105 KB) y `fauna.webp` (68 KB).

## 4. Lo que se revisó y no se integró

- **Atlas del tiburón**: es el mismo arte que ya usa el juego (`assets/production/tiburon_feroz/atlas.png`; diferencia
  media 2,2 / 255, solo por recompresión).
- **Capas «hojas de jacaranda» y «luz volumétrica»** (Guadalajara de noche): puntitos sueltos de baja resolución y conos
  de luz muy tenues; Guadalajara ya tiene flores de jacaranda dibujadas con código desde V60.3.
- **Capas de Guadalajara V58.8** (tráfico y árboles en tiras espejadas): las reemplaza el paquete V59.3.1 de arriba.
- **Compuestos «10_…_integrado»**, planetas sueltos sol dorado, azul, luna lila y lunas pequeñas: no se usaron para no
  saturar el cielo (se pueden sumar con el mismo esquema).
- **Frases V3** (`phrases_es-MX_V3.json`): de 238 textos, 60 ya están en el juego; el resto describe otro diseño
  (llaves USB perdidas, guion después de los créditos, «Ruta 6 · desvío orbital», otros jefes y niveles). Cambiarlos es
  una decisión de historia: no se tocaron.
- Guiones de misión, plantillas de buceo y los ZIP grandes de versiones viejas: no son arte que le falte al juego.

## 5. APK de Android y compatibilidad con WebView viejos

- **APK** (`android/`, `tools/empaquetar_apk.sh`): una WebView a pantalla completa abre el juego desde dentro del APK
  como `https://appassets.androidplatform.net/assets/www/…` (origen seguro: guardado, audio y fetch igual que en el
  navegador). Sin internet ni permisos. Sin service worker: duplicaría los ~115 MB en la caché. ATRÁS = ESC (pausa o
  regresar); tres veces seguidas sale. Gira con el teléfono sin perder la partida. Android 7 o más nuevo. Firmado con
  una llave guardada fuera del repo (`~/.camion-apk/`).
- **Probado en un emulador Android 11** (WebView 83, CPU emulada por software, 1–3 cuadros por segundo): abre la
  portada; menú; cinemática; nivel de la escuela con joystick, SALTAR, pausa y ATRÁS; vertical y horizontal; La
  Calzada, la Luna y el abismo sin errores de JavaScript; reinstalar encima conserva la partida.
- **Fallas encontradas en el emulador y corregidas**:
  - La app no abría la página (el cargador quita el prefijo de la dirección): ahora se sirve desde `/assets/`.
  - Con WebView < 87 los controles táctiles salían arriba, encima del HUD, y la portada sin fondo: el CSS usa `inset`,
    que esos WebView no conocen. Las 36 reglas llevan ahora `top/right/bottom/left` antes; las 12 alturas en `dvh`
    (Chrome 108) llevan un respaldo en `vh`. En navegadores nuevos no cambia nada (14 pantallas de menús idénticas píxel
    a píxel). Los `?v=` de los 6 CSS pasan a 60.4.0.
- **No es del juego**: en el emulador el menú decía «Banco 2147483647»: su CPU emulada convierte mal NaN a entero
  (`undefined | 0` da 2147483647 sin optimizar y 0 optimizado). En un teléfono real da 0.
- **Sin probar**: un teléfono real (rendimiento, sonido, mando por Bluetooth).

## Costo (Chromium sin pantalla, CPU, 1280 × 720, 200 dibujos)

- Capas del mar en el abismo: de 1,1–2,3 ms a 2,2–4,0 ms por cuadro con calidad alta (las corrientes pintadas son
  1–1,7 ms de eso; con calidad < 90 % no se dibujan). Cielo de la Luna: sin cambio (0,75–0,9 ms).
- Cuadro de La Calzada: de ~3,0 a ~3,4 ms.

## QA

- `node --test tests/*.test.js`: 220/220 (nuevo `tests/v60_4_arte_drive.test.js`: hojas WebP con alfa y cuadros dentro de
  la hoja, la Calzada dibuja las cuatro capas sin cambiar el recorrido y las quita con calidad baja, la Luna y el mar
  usan sus hojas, nada pintado junto a la superficie, versión y precarga).
- `tools/qa/qa_teclado.js`, `qa_mando.js`, `qa_23_tramos.js`: sin errores.
- Capturas de la Calzada (1280 × 720, 844 × 390, 390 × 844), del cielo de la Luna y del mar (isla, ciudad hundida y
  abismo en cuatro puntos) antes y después.
- **No probado**: teléfonos reales (sobre todo el costo de las corrientes pintadas), una partida completa a mano.

## Archivos

`js/app/chase_render.js`, `js/app/depth_layers.js`, `js/core/config.js`, `Se_Me_Fue_El_Camion.html`, `sw.js` (CACHE
60.4.0; precarga las 7 hojas), 7 WebP nuevos, `tests/v60_4_arte_drive.test.js`, `tests/v60_3_profundidad.test.js`
(versión).

# V60.3.0 · Profundidad en los mundos y la película de corrido

## 1. Capas de profundidad (parallax) — `js/app/depth_layers.js` (nuevo)

Dibujadas con el código, sin imágenes nuevas. Cada capa se mueve a su propia velocidad respecto de la cámara (lejos:
menos que el mundo; cerca: más) y sale de una retícula con azar fijo por celda: siempre lo mismo en el mismo lugar, sin
guardar estado. Fondo: después de la lámina pintada y antes de muros, plataformas y personajes. Primer plano: después
de Sofía, y se apaga cerca del centro de la pantalla para no tapar el juego.

- **La Luna**: dos planetas lejanos (uno con anillo, otro con su luna) casi quietos en la pantalla mientras la Luna
  pintada pasa, un cinturón de asteroides lejano que deriva, asteroides medios que giran, y rocas grandes desenfocadas
  en primer plano (también en las cavernas). Planetas y asteroides lejanos se pintan en modo «aclarar»: sobre el cielo
  oscuro se ven y sobre las montañas, la estación o el satélite pintados (más claros) no, así quedan detrás de ellos
  sin necesitar una máscara del horizonte. Se quitó la capa vieja `05_basura_meteoritos` (polígonos grises
  translúcidos que se veían por todo el cielo).
- **El mar**: corrientes marinas en dos profundidades (banda de bordes suaves, tres hebras de rayas que viajan en el
  sentido del flujo y motas arrastradas; cada franja va en sentido contrario a la vecina), rayos de luz desde la
  superficie que se apagan con la profundidad, bancos de peces lejanos (oscuros cerca de la superficie, claros en lo
  hondo), y corrientes y nieve marina desenfocadas en primer plano. Solo dentro del agua del mar.
- **Cascadas del Cielo**: bruma que corre y pájaros lejanos; bruma y gotas en primer plano.
- **La Escuela y Guadalajara**: pájaros lejanos; hojas (escuela) o flores de jacaranda (Guadalajara) en primer plano.
- Sin capas en los cuartos secretos ni con calidad de dibujo baja (< 70 %: sin primer plano). Con «reducir
  movimiento» del sistema no hay deriva; el parallax de la cámara queda.
- **Las corrientes dibujadas son decoración**: no empujan. Las que empujan siguen siendo las del juego (burbujas,
  flechas de aviso y estelas blancas, sin cambios).

**Costo** (Chromium sin pantalla, CPU, 200 dibujos de las dos capas, 1280 × 720): mar 1,2–1,5 ms por cuadro; cielo de
la Luna 0,8 ms; Cascadas 0,6 ms; escuela, Guadalajara y las cavernas de la Luna ≤ 0,12 ms.

## 2. La película, de corrido

- 🎬 PELÍCULA ya no abre una lista: pasa **toda la historia desde el capítulo 1**, sin candados (V60.2 solo dejaba ver
  lo que ya se había visto en el juego). Cada capítulo empieza con su tarjeta negra de título; ✕ SALIR (ESC / B) en la
  tarjeta vuelve al menú, y al terminar el capítulo 12 también.
- Ver la película no marca nada como visto: las cinemáticas siguen saliendo al jugar (comprobado comparando el
  `localStorage` antes y después).
- Se quitó el panel de capítulos (`#cinePanel`, su CSS y su código).

## Archivos

`js/app/depth_layers.js` (nuevo), `js/app/render.js` (llama las dos capas; sin la capa de meteoritos),
`js/app/main.js`, `js/app/ui.js`, `css/v60_2_cine.css`, `Se_Me_Fue_El_Camion.html`, `sw.js` (precarga
`depth_layers.js`; ya no `05_basura_meteoritos.png`; `?v=` y `CACHE` → `60.3.0`), `js/core/config.js`.
Pruebas: `tests/v60_3_profundidad.test.js` (nueva); `v60_2_menu_cine`, `guadalajara_transition`,
`parafalls_cinematic` y `v58_8_21_visual` ajustadas. `tools/qa/qa_mando.js`: la película con el mando.

## QA

- `node --test tests/*.test.js`: 216 de 216. La prueba nueva falla si las capas lejanas de la Luna dejan de pintarse
  en modo «aclarar».
- Chromium (Playwright): recorrido de interfaz idéntico al de V60.2.0 a 1280 × 720, 844 × 390, 390 × 844 y
  360 × 740; teclado, mando y los 23 tramos sin errores de consola; la película completa con una partida nueva (12
  capítulos, vuelve al menú).
- Capturas con y sin capas: cielo y cavernas de la Luna, la isla, la ciudad hundida y el abismo, Cascadas, escuela y
  Guadalajara, a 1280 × 720 y 390 × 844.
- **Conocido:** las capas lejanas se pintan encima de la lámina (que es opaca): a veces un planeta nuevo cruza uno
  pintado. Las rocas de primer plano son poco densas: en algunos puntos de la Luna no aparece ninguna.
- **No probado:** teléfonos reales (el costo en un teléfono de gama baja), una partida jugada a mano.

# V60.2.0 · Menú: selector de paradas con detalle y LA PELÍCULA

Solo menú y cinemáticas. La física, los niveles, los enemigos y el arte de los mundos no cambian.

## 1. Selector de paradas

- Tocar una parada la **elige** (queda en el color de acento) y abajo aparece su detalle en un recuadro compacto:
  `PARADA k/n`, el nombre, las medallas ganadas (✓ terminada, ★ opcional) y, en el renglón chico, el objetivo
  obligatorio, el efecto del tramo (lluvia, noche, viento…) y el **opcional** (`Contracts.planText`). En La Calzada
  dice el nombre del tramo de la persecución.
- **Tocar otra vez la parada elegida la juega**; el botón grande dice `▶ JUGAR PARADA n` cuando la elegida no es la de
  CONTINUAR. Cambiar de mundo olvida la parada elegida. Antes, un toque en la parada empezaba a jugar de inmediato.
- Teléfono acostado (≤ 550 px de alto) y parado (≤ 860 px): paradas de 30 px (lo mínimo del recorrido de interfaz),
  tarjeta del mundo más baja, ★ en lugar de «OPCIONAL:», dificultad y récords en un renglón. Así el detalle cabe sin
  empujar los récords bajo la franja de botones.

## 2. LA PELÍCULA (🎬 PELÍCULA en la franja de abajo)

- Un solo botón reemplaza HISTORIA y los botones sueltos de repetir cinemáticas (prólogo/epílogo, mar, Guadalajara,
  espacio, Parafalls). Abre un panel con **▶ VER LA PELÍCULA** y la lista de 12 capítulos, en el orden de la historia:

  | # | Capítulo | Cinemática | Se abre |
  |---|---|---|---|
  | 01 | ¡SONÓ LA CAMPANA! | prólogo | siempre |
  | 02 | EL PERRO FURIOSO | jefe de La Escuela | al ver al jefe en el juego |
  | 03 | RUMBO A GUADALAJARA | llegada a Guadalajara | al verla en el juego |
  | 04 | EL DUEÑO DEL PERRO | jefe de Guadalajara | al ver al jefe |
  | 05 | ¡POR FIN, LA RUTA 6! | entrada a La Calzada | al verla |
  | 06 | EL VUELO | final de La Calzada | al ganar la persecución |
  | 07 | ¿DÓNDE ESTOY? | llegada al mar | al verla |
  | 08 | POSEIDÓN, REY DEL MAR | jefe del mar | al ver al jefe |
  | 09 | RUMBO A LA LUNA | llegada al espacio | al verla |
  | 10 | EL EMPERADOR MARCIANO | jefe de la Luna | al ver al jefe |
  | 11 | EL PORTAL DE PARAFALLS | llegada a Parafalls | al verla |
  | 12 | JUSTO A TIEMPO | epílogo | al terminar la historia |

  Los cerrados muestran `???` y cómo se abren (sin destripar el título).
- **VER LA PELÍCULA** pasa todos los capítulos abiertos seguidos. Cada uno empieza con una **tarjeta negra con franjas
  de cine** (número, mundo, título y una frase), que avanza sola en 3,2 s (o con ▶ VER / ENTER / A). Durante la
  cinemática hay franjas negras arriba y abajo y el capítulo escrito en la de arriba. Saltar o terminar un capítulo
  sigue con el siguiente; **✕ SALIR** (ESC / B) en la tarjeta deja la película. Al final vuelve al panel.
- Las escenas de los jefes salen sin su «PLAN DE BATALLA» (son instrucciones de juego, no historia); la cuenta dice
  `SECUENCIA 01 / 02` y el último botón `CONTINUAR ▶`. El rótulo de la escena («TRAMO 1 · LA ESCUELA») se queda.
- Un capítulo suelto se ve tocándolo en la lista.
- Las frases de las tarjetas salen del guion que ya estaba (`toxifamilia.js`, `story.js`, `ui.js`); no se inventó
  historia nueva.

## Archivos

`css/v60_2_cine.css` (nueva, después de `v60_pro.css`), `js/app/ui.js`, `js/app/main.js` (`CINE`, `playMovie`),
`js/core/contracts.js` (`planText`), `js/app/toxifamilia_cinematic.js` (quita los botones sueltos),
`Se_Me_Fue_El_Camion.html`, `sw.js` (precarga el CSS nuevo; `?v=` y `CACHE` → `60.2.0`), `js/core/config.js`.
Pruebas: `tests/v60_2_menu_cine.test.js` (nueva); `v58_8_20`, `guadalajara_transition`, `parafalls_cinematic` y
`v58_8_21_visual` ajustadas (el clic de parada ahora elige; los replays están en la película; versiones).
`tools/qa/qa_mando.js`: el paso de cinemáticas recorre panel → tarjeta → prólogo.

## QA

- `node --test tests/*.test.js`: 212 de 212.
- Chromium (Playwright):
  - Recorrido de interfaz a 1280 × 720, 844 × 390, 390 × 844 y 360 × 740: salida idéntica a la de V60.1.0.
  - Teclado y mando (`qa_teclado.js`, `qa_mando.js`) y los 23 tramos: sin errores de consola.
  - Las 28 paradas, una por una, a 1280 × 720, 1920 × 1080, 844 × 390, 740 × 360, 667 × 375 y 390 × 844: el detalle
    no se corta y «ELIGE TU MUNDO» no se encima con el título.
  - Récords largos («Mejor tiempo 12:34 · Récord 128450 pts · 7 llegadas · Banco 2350 ◆»): no quedan bajo la franja
    de botones a 844 × 390, 667 × 375 ni 390 × 844.
  - La película completa (12 capítulos con todo abierto): orden, avance solo de la tarjeta, jefes con 2 escenas,
    salir con ESC en la tarjeta y volver al panel al final.
- **Conocido:** a 360 × 740 con Guadalajara elegida, el menú se desplaza 23 px (en V60.1.0 ya se desplazaba 21 px; los
  demás mundos no se desplazan).
- **No probado:** teléfonos y tabletas reales, lectores de pantalla y la actualización de una instalación PWA existente.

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
