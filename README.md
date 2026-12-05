# ¡Se me fue el camión!

Juego de navegador (PWA) de plataformas 2.5D ambientado en Guadalajara, Jalisco. Sofía baja por la ciudad
—y más allá— persiguiendo el camión de la ruta 6, acompañada de las gatitas **Luna** y **Morita**.

## Cómo jugar

Es un sitio estático, sin dependencias. Para jugarlo:

- Abre `Se_Me_Fue_El_Camion.html` desde un servidor local (el service worker y la carga de assets necesitan
  `http://`, no `file://`). Por ejemplo, en la carpeta del proyecto:

  ```bash
  python3 -m http.server 8000
  # luego abre http://localhost:8000/Se_Me_Fue_El_Camion.html
  ```

Controles en pantalla (táctil) y teclado. Se instala como app (PWA) y funciona sin conexión tras la primera carga.

**Paquete para jugar**: `bash tools/empaquetar.sh` arma `Se_Me_Fue_El_Camion_V<versión>.zip`. Lleva solo lo que usa
el juego y un `LEEME.txt` con instrucciones. En GitHub: Actions → «Empaquetar juego completo» → Run workflow.

> **Versión de esta rama: V59.0.8** en `release/v59` (`js/core/config.js`). V59 continúa la línea V58.8.x
> (compilación **V58.8.23 · Santuario de Poseidón**, ver `ENTREGA_V58_8_23.md`, hasta V58.8.43). El número salta a
> 59 para quedar por encima de la antigua V58.9 (`release/v58.9.33-unificado`), que ya está contenida en `main`.
> Las secciones «V58.9» y anteriores de este archivo son historia; lo nuevo desde V58.8.24 está en
> `CHANGELOG_V58_8_24.md` y `CHANGELOG_V59.md`.

## Novedades V59.0.8 · El final lunar ya permite volver a combatir

- El Emperador Marciano principal sigue custodiando el módulo; el jefe secreto no es requisito para terminar la misión.
- Una repisa celeste vuelve a conectar la calle con la arena mediante dos saltos; el aviso de salida orienta al jugador y el combate usa la física habitual.
- La ruta de campaña de QA derrota al jefe desde la arena y regresa al módulo. También se protege el descarte de runs y el retry desde una secuencia completa.
- Continuidad de replay y rótulos narrativos revisada; runtime y caché PWA sincronizados en `59.0.8`.

## Novedades V59.0.7 · La Ruta 6 de Guadalajara tiene un recorrido claro

- La historia ahora presenta Guadalajara como una persecución de 13 paradas: las pistas del chofer llevan del Centro a las Arcadas, de ahí a la Línea 3 y al Mercado, hasta alcanzar el camión en la Plaza de las Jacarandas.
- Los textos de los capítulos y de los contratos conectan cada objetivo con el siguiente; el HUD identifica el avance como `RUTA 6 · NN/13`.
- La tarjeta de selección explica el estilo propio de cada mundo: exploración/rescate, persecución urbana, conducción arcade, buceo, combate de baja gravedad y recolección/construcción.
- No se agrega otro sistema de contratos ni se cambia la obligación de los bonus; el cierre de Plaza conserva el enlace al retén de La Calzada.

## Novedades V59.0.6 · Recolección y resortes Roblox en Parafalls

- Al romper props aparecen studs Roblox que se recogen al acercarse; el HUD muestra su inventario y los límites.
- Con 3 maderas, 1 piedra y 2 studs se construye un resorte en una repisa ancha; al aterrizar, la física nativa lo lanza hacia arriba. Máximo dos resortes.
- Tecla N y botón táctil RESORTE; B/V siguen construyendo puentes. Los controles y mecánicas quedan aislados en Parafalls.
- Caché PWA y recursos runtime sincronizados en `59.0.6`; V59.0.5 se conserva como entrega anterior.

## Novedades V59.0.5 · Caché coherente y entregas protegidas

- Los scripts y estilos runtime modificados usan el token `59.0.5` tanto en HTML como en el precache del Service Worker, evitando servir versiones antiguas desde cachés HTTP/CDN.
- El empaquetador construye primero en una carpeta temporal y se niega a borrar o reemplazar un ZIP o carpeta de entrega que ya existan.
- No se cambian las reglas de juego de V59.0.4; esta revisión fortalece actualización PWA y generación de entregas.

## Novedades V59.0.4 · Construcción Roblox en Parafalls

- Las cajas y rocas de las tres láminas se rompen con PATADA y entregan madera o piedra; el inventario por material tiene tope de 12.
- Con 2 de madera y 1 de piedra se colocan puentes de 120 unidades en bordes válidos; máximo seis, con colisiones de la física del juego.
- Los recortes PNG de la biblioteca se dibujan sobre el arte pintado; HUD y botón táctil aparecen solo en Parafalls. Teclas B/V.
- Service Worker, URLs, recursos empaquetados e instrucciones se sincronizan en `59.0.4`.

## Novedades V59.0.3 · Cierre integrado de La Toxi Familia

- La escena final de Puente Grande se reproduce automáticamente al desbloquearse con las seis llaves, una sola vez; se puede repetir desde el menú y saltar como antes.
- El último plano identifica el cierre del Archivo 01 sin quitar el enlace narrativo a *Legend of Presos*.
- No cambian la condición de las llaves, la campaña ni las mecánicas.

## Novedades V59.0.2 · Guadalajara con identidad por tramo

- Las trece escenas usan ambientes laterales específicos de día, amanecer, atardecer o noche, con caché limitada y sin activar las capas antiguas defectuosas.
- Azoteas vuelve a mostrar su skyline procedural; Tlaquepaque gana una parroquia y sombrillas más legibles, y el Metro mejora sus señales.
- Terminal recibe un tinte cálido acorde con el amanecer. Mapas, hitboxes, controles y mecánicas permanecen intactos.

## Novedades V59.0.1 · Integración visual y correcciones

- Atlas de espada del astronauta integrado para reposo y animación visual de patada; los demás estados conservan el atlas base.
- La espada se precarga antes de iniciar el mundo espacial; si no está lista, se conserva el aspecto de respaldo durante toda la partida.
- Se corrige el aislamiento de medallas en práctica, la combinación de teclado/táctil y el paso de eventos de cuerda al audio.
- No cambian controles, hitboxes, balance ni reglas de combate. Disparo y hoja alternativa de protagonista siguen como referencias no activas.

## Novedades V59.0.0 · Salto de versión

- La línea V58.8.x pasa a llamarse **V59**: mismo juego que V58.8.43, sin cambios de jugabilidad ni de arte.
- Caché del service worker renovado (`59.0.0`) para que las instalaciones existentes se actualicen.
- Las partidas guardadas se conservan (la clave de guardado no depende de la versión).

## Novedades V58.8.24 · La Calzada y misiones por tramo

- **Misión especial · La Calzada** (entre Guadalajara y el mar): Sofía maneja la Ruta 6 por la Calzada Olímpica en
  cinco tramos —arranque, patrullas, rampas de la obra, Los Zopilotes y el tráiler blindado— y termina saltando la
  barranca hacia la presa, lo que la lleva a la isla de la misión 3. Carriles, nitro, embestida, gatas, rampas con
  cámara lenta, explosiones, sirenas y un jefe con puertas que se abren. Cinemáticas de entrada y salida.
- **Cada tramo es una misión** (`js/core/contracts.js`): objetivo obligatorio (jefe, cacería, cristales, objeto de la
  mochila o contrarreloj), objetivo opcional con medalla y efectos que cambian el juego: noche con linterna, lluvia
  que moja el piso y ráfagas de viento anunciadas. Opción MISIONES: OBLIGATORIAS / OPCIONALES.
- **Historia unida**: Guadalajara → la Ruta 6 en la Plaza de las Jacarandas → el retén de la Calzada → la presa →
  la isla → la escotilla de Poseidón (una cápsula de la Toxifamilia) → la Luna. Los Zopilotes aparecen en los
  contratos de Guadalajara antes de perseguir a Sofía en la Calzada.
- **V58.8.25:** la persecución es en la moto de Doña Tóxica (mamá de Sofía), con la cinemática «la moto de mi mamá»
  en el Parque Agua Azul y los panoramas de la Calzada (Agua Azul, Mi Macro Calzada, San Juan de Dios, Morelos).
- Detalle y QA: `CHANGELOG_V58_8_24.md`.

## Novedades V58.9 · Limpieza (rama `main`)

- Menos amontonado: cristales a no menos de 200 u entre sí (de 100–270 por nivel a 15–95), enemigos de la ciudad
  sin los multiplicadores de V58 (de 13–27 a 8–17) y sin rótulos encimados.
- Ya no se camina sobre el aire en Guadalajara (parada 1): el juego dibuja sus repisas.
- En la Luna se retrazaron 3 repisas que no coincidían con la roca dibujada.
- El fondo ya no se repite en espejo (el grafiti «GUADALAJARA» salía al revés).
- Detalle: `CHANGELOG_V58_9.md`.

## Novedades V58.8

- **Todos los niveles desbloqueados** desde el principio: las 4 misiones y todas sus paradas.
- **Las aulas ocultas** de la escuela: la sala de cómputo y el laboratorio de ciencias. Se entra por un remolino
  violeta escondido en el nivel 1; en el laboratorio da clase **El Maestro Enojón**.
- Detalle: `CHANGELOG_V58_8.md`.

## Novedades V58.7 · Zonas secretas

- **Zonas secretas** en el mar y en la Luna, con los fondos del paquete «niveles secretos»: se entra por una grieta
  escondida (BAJAR) y se sale por la puerta del otro extremo, de regreso junto a la grieta.
  - En el mar, el **Santuario perdido de Poseidón**, todo bajo el agua.
  - En la Luna, la **Estación orbital abandonada**, que se trepa por asteroides.
- **Enemigos secretos**: pulpito, niño buzo, marciano y niño astronauta.
- **Jefes nuevos**: el **Pulpo del Abismo** (santuario) y el **Marciano Comandante** (estación).
- **El Maestro Enojón** es el nuevo jefe de los pasillos de la escuela (misión 1, parada 3).
- Se revisaron los 192 cuadros de los paquetes, uno por uno, y se usaron los 118 completos.
- Detalle, qué se dejó fuera y por qué, y lo que se comprobó: `CHANGELOG_V58_7.md`.

## Novedades V58.3 – V58.6

- **V58.3**: en el mar Sofía usa sus cuadros normales fuera del agua y los de buceo dentro. El mundo marino tiene
  banda sonora de fondo («Chinos de Seda», 1:30–3:00). `CHANGELOG_V58_3.md`.
- **V58.4**: corrientes marinas fuertes en el mar y lluvia de asteroides en la Luna. `CHANGELOG_V58_4.md`.
- **V58.5**: revisión completa con las herramientas de QA, correcciones y entrega empaquetada. `CHANGELOG_V58_5.md`.
- **V58.6**: menú compacto (cabe sin desplazarse), apertura de la cinemática en penumbra, ropa por nivel (uniforme en
  la escuela, buzo solo en el agua, astronauta en la Luna) y una barda con vidrios en la azotea de la escuela que solo
  se cruza con el columpio. `CHANGELOG_V58_6.md`.

## Novedades V58.2 · La llegada al mar

El mar es **completamente submarino**: solo en la isla se camina; abajo todo se nada, hasta la escotilla del lecho
marino (la meta). La primera vez que se empieza la misión 3 hay una **cinemática nueva**: Sofía llega a la isla
sorprendida y confundida, recuerda cuando su **papito Estoker** la paseaba ahí de pequeña y él le platica los peligros
del mar (se repite desde el menú). Nuevos en el mar: **pulpo** que lanza tinta y **Poseidón, rey del mar** como jefe.
El **niño de las piedras** está en los cuatro mundos, hay **cuerdas para columpiarse** (escuela, mar y Luna) además
de las tirolesas, maúlla **el otro gato** al descubrir enemigos y las gatas **ayudan con animación propia** (Luna
salta y araña, Morita trae los cristales).

Detalle, validación y límites: `CHANGELOG_V58_2.md`.

## Novedades V58.1 · Mundos pintados

La escuela, el mar y la Luna ahora son **una sola ilustración por nivel** con el recorrido **trazado sobre el
dibujo**: se pisa lo que se ve (azoteas, balcones, escaleras, repisas de roca, el puente de cuerda, la cubierta del
barco, los discos de la ciudad lunar). Arte nuevo: **Escuela Miguel Hidalgo** (misión 1), **Marino PRO V4** (misión 3)
y **Espacio Luna PRO V5** (misión 4); cada uno reemplaza por completo al fondo anterior de su misión. Guadalajara,
Los Portales y el Centro Histórico estrenan los fondos **Azoteas PRO V2**, con cornisas pintadas justo sobre sus
plataformas. En la Luna, Sofía, Luna y Morita llevan **traje de astronauta**, y el niño de las piedras aparece con
traje de buzo en el mar y de astronauta en la Luna.

Detalle, medidas y límites: `CHANGELOG_V58_1.md`.

## Novedades V58

Cada nivel mide **el doble** (más ancho y más hondo), con **tirolesas**, **vehículos** que cruzan huecos
(camiones, carritos, trenes, balsas, mantas, naves), **peces trampolín**, una **parada intermedia** por nivel y
fondos pintados **del tamaño de todo el nivel**. El submarino es un **mar abierto** de pared a pared (se bucea a
cualquier profundidad y se baja por desagües) y en el espacio la gravedad es menor. Luna y Morita obedecen el botón
**GATAS** (tecla **C** o **E**): Luna ataca al enemigo más cercano y, si no hay, Morita trae los cristales.

La historia arranca con la cinemática **ARCHIVO 01 · La Toxi Familia** (prólogo) y, si terminas la última misión
con las seis llaves USB (los seis objetos), se desbloquea la escena post-créditos **LEGEND OF PRESOS**.

Detalle, medidas y validación: `CHANGELOG_V58.md`. Procedencia del arte nuevo: `assets/parallax/FUENTES.md`.

**Controles en PC:** A/D o ←/→ mover · Espacio/W saltar · X/U patear · Shift/J dash · S/↓ bajar · C/E gatas · P pausa.

## Misiones (V53)

El juego está separado en misiones; en el menú eliges misión y después la parada (en la rama
`release/v58.8.23-poseidon`: cinco mundos más la misión especial La Calzada entre Guadalajara y el submarino):

1. **La Escuela** — los niveles de tema escolar.
2. **Guadalajara** — el grueso del juego por la ciudad.
3. **El Submarino** — mundo nuevo: ruinas sumergidas, se bucea por los cristales del fondo.
4. **El Espacio** — mundo nuevo: estación en órbita, saltos entre asteroides.

Opciones incluye **Aspecto de Sofía** (original / uniforme / rosa).

## Estructura

- `Se_Me_Fue_El_Camion.html` — punto de entrada.
- `js/core/` — motor (física, mundo, niveles, historia, enemigos, config).
- `js/app/` — render, UI, audio, entrada, datos de arte, arranque.
- `css/` — estilos.
- `assets/` — escenas, personajes, gatitas, plataformas, audio, vehículos.
- `sw.js` — service worker (precarga para jugar sin conexión).
- `tests/` — pruebas con el runner de Node (`node --test tests/*.test.js`).
- `tools/` — utilidades de verificación de niveles.
- `CHANGELOG_V*.md` — historial de versiones.

## Pruebas

```bash
node --test tests/*.test.js
```

Versión de desarrollo: **V59.0.7** en `release/v59` (`js/core/config.js`).

## V54 · Submarino y Espacio ampliados

Los dos mundos se ampliaron a **940 × 3072 unidades**, con tres sectores de descenso y 39 cristales por mundo.
Los fondos originales se despliegan de forma continua por todo el ancho y el descenso, con desplazamientos
independientes de imagen, partículas lejanas y elementos cercanos; no se ha alterado la física.

Sofía utiliza el atlas submarino existente fuera del agua y el de nado dentro del agua. En el espacio se muestra
con un equipo astronauta superpuesto como solución visual temporal, porque el repositorio aún no incluye el
atlas completo de la versión espacial. Los sprites originales no se reemplazan ni se eliminan.

Antes de pulsar JUGAR se puede elegir ORIGINAL, UNIFORME, ROSA, BUZO o ASTRONAUTA. El ajuste se guarda y se usa en Escuela y
Guadalajara; los mundos especiales imponen su equipamiento correspondiente.

Las salidas de los mundos nuevos se representan como una escotilla y un módulo orbital. Su comportamiento
de meta conserva el sistema del motor existente.


## V55 · Parallax gráfico real en las misiones 3 y 4 (retirado en V58.1)

> V58.1 reemplazó estas capas SVG por el arte pintado de cada misión (ver Novedades V58.1).

Se integraron cinco capas independientes por mundo en `assets/parallax/submarino/` y
`assets/parallax/espacial/`: fondo lejano, profundidad, estructuras, elementos y
primer plano. Son imágenes SVG optimizadas para mantener detalle sin archivos
raster gigantes; las cuatro primeras capas quedan detrás del juego y el primer
plano se dibuja por delante únicamente en los bordes.

La cámara las desplaza con factores 0.10, 0.22, 0.40, 0.68 y 1.00, recorriendo toda
la anchura y profundidad del mapa sin generar espacios vacíos. El renderizador
dibuja solo el recorte visible; en caso de que falten imágenes conserva el fondo
de respaldo V54. La PWA incluye las capas en su precarga para uso sin conexión.

El arte es vectorial y original del proyecto; no recupera fotografías/capas de las
imágenes V53 aplanadas. El nivel y las colisiones no fueron modificados en V55.

## V57 · Villanos especiales y validación automática

El nivel submarino incorpora pirañas que nadan dentro de estanques reales y un tiburón guardián. El nivel espacial utiliza drones que marcan su objetivo antes de disparar plasma. Son diseños temporales en Canvas (el guion de La Toxifamilia aún está en redacción), no spritesheets canónicos.

Los nuevos enemigos conservan los recorridos V54/V55 y la física de 60 FPS. Los peces sólo causan daño por contacto durante una embestida anunciada; se ha corregido el envío de la segunda fase de los jefes a la interfaz. Todos los módulos JS/CSS comparten la versión de caché 57.0, y CI ejecuta las pruebas del motor en cada PR.

Detalles: docs/TOXIFAMILIA_V57_VILLANOS_QA.md. Para revisar localmente: node --test tests/*.test.js.
