# V58.8.24 · La Calzada y misiones por tramo

Base: V58.8.23 · Santuario de Poseidón (importada sin cambios en `90f2db7`).

## 1. Misión especial · La Calzada (persecución en vehículo)

Va entre la misión 2 (Guadalajara) y la 3 (el submarino). Ganar Guadalajara abre la Calzada y ganar la Calzada abre
el submarino. En el menú aparece como una tarjeta ★ entre M2 y M3, con sus cinco tramos seleccionables.

- **Historia.** Sofía alcanza la Ruta 6 en la Plaza de las Jacarandas. En el retén de la Calzada Olímpica, que
  Doña Tóxica describe en el prólogo como «un hervidero de patrullas», el chofer huye y Sofía toma el volante.
  Al final el camión salta la barranca y cae a la presa, y la corriente la lleva a la isla donde empieza la
  misión 3 («¿Dónde estoy?»).
- **Juego** (`js/core/chase.js`, determinista):
  - Vista lateral de tres carriles: acelerar y frenar, cambiar de carril, NITRO (rompe vallas y embiste), EMBESTIR
    al vehículo de al lado y GATAS (Luna salta a un perseguidor).
  - Cinco tramos con punto de reaparición:
    1. Arranque (tutorial).
    2. Patrullas que se emparejan, avisan y se cierran sobre el camión.
    3. Rampas de la obra sobre zanjas, con letrero de carriles.
    4. Los Zopilotes: camionetas que lanzan barriles al carril marcado y motos que tiran tachuelas.
    5. El tráiler blindado: ráfagas de cajas en dos carriles marcados. Cuando las cajas ya pasaron, abre las
       puertas y solo entonces se le puede dañar. Al 50 % entra en una segunda fase. Al aparecer, los demás
       perseguidores se retiran.
  - Final: salto en cámara lenta y chapuzón en la presa.
- **Dibujo** (`js/app/chase_render.js`):
  - El camión es el arte real de la Ruta 6. Los fondos son el paralaje nocturno de Guadalajara (tres juegos de
    capas según el tramo).
  - Patrullas, camionetas, motos, el tráiler, rampas, conos, vallas, aceite, nitro y reparación se dibujan con
    primitivas. No se creó arte nuevo.
  - Efectos: explosiones, chispas, restos, llamarada de nitro, líneas de velocidad, franjas de cine en cámara
    lenta, destellos de sirena en los bordes, temblor (respeta la opción) y cámara que sigue al camión en altura.
  - HUD propio: carrocería, nitro, velocidad, gatas, derribos, progreso de la ruta y barra del jefe.
  - En horizontal la calzada va alta para que los botones táctiles no tapen los carriles.
- **Cinemáticas:** entrada en 3 escenas y salida en 2. Usan fondos y sprites ya incluidos y están en la precarga.
- **Sonido:** sirena, derrape, choque, explosión, nitro, rampa y aterrizaje, sintetizados con el sistema de audio
  existente.

## 2. Cada tramo es una misión (contratos)

**Problema medido.** La ruta grabada de las pruebas de campaña cruzaba los 13 tramos de Guadalajara en 2 a 17 s cada
uno, cayendo directo y sin vencer a un solo jefe.

`js/core/contracts.js` define un contrato para cada uno de los 23 tramos jugables:

- **Objetivo obligatorio:** jefe, cacería N, cristales N, objeto de la mochila (zona oculta) o contrarreloj.
  - Bajar al tramo siguiente sin cumplirlo falla la misión. Se reintenta desde la última parada sin perder vidas.
  - La meta final también lo exige.
  - Los números se ajustan a lo que queda delante del punto de salida (70 % de lo disponible), así la misión
    siempre se puede cumplir, también al reaparecer en la parada intermedia.
- **Objetivo opcional (medalla):** sin daño, derribos con GATAS, cristales, rapidez o zona secreta. Se guarda en el
  progreso y se ve en las paradas del menú (✓ / ✓★).
- **Efectos:**
  - NOCHE: linterna alrededor de Sofía; los ojos de las gatas brillan.
  - LLUVIA: piso mojado, con menos agarre que el seco y más que un charco. Cambia `physics.js`.
  - VIENTO: ráfagas con aviso de 1,1 s que empujan de lado. Hay rachas y flechas en el borde de la pantalla.
- **Historia de cada contrato:** Los Zopilotes ofrecen recompensa por «la niña de la mochila» y sus «vigías» aparecen
  en Guadalajara antes de la persecución. Las llaves USB y la Ruta 6 también entran en los motivos.
- **Interfaz:**
  - El cartel de tramo explica el porqué y el objetivo.
  - El HUD muestra el contador o el reloj (en rojo los últimos 10 s).
  - Hay panel MISIÓN FALLIDA y una línea de misiones cumplidas en la victoria.
- **Opción MISIONES:** OBLIGATORIAS (predeterminada) u OPCIONALES. Con OPCIONALES hay efectos y medallas, pero
  no se bloquea el avance.
  - El motor sin esta opción (`createGame` sin `assist.contracts`) conserva el comportamiento anterior. Por eso las
    126 pruebas originales siguen probando lo mismo.

## 3. Historia unida

- **Escena puente mar → Luna:** la escotilla de Poseidón era la puerta de una cápsula de la Toxifamilia.
- **Textos actualizados:** la cinemática de respaldo, la guía «¿Qué hago?» y la pausa ya mencionan las misiones
  por tramo y la Calzada.

## 4. Correcciones

- **Al fallar una misión, el mismo paso activaba la parada del tramo siguiente**, y el reintento empezaba más
  adelante. Encontrado por las pruebas nuevas.
- **Menú:** las reglas CSS por posición (`nth-child`) suponían 5 tarjetas. Ahora el arte, el color y el ancho van por
  misión (`data-m`).
- **Contador del menú:** el fijo «21 PARADAS» era incorrecto (eran 23). Ahora se calcula.
- **Versión:** `CONFIG.version` decía 58.8.20 aunque el service worker era 58.8.23. Ahora todo es 58.8.24 y la
  caché se renueva.
- **Gramática de los jefes:** «vence al Maestro», «a la Paloma Jefa», «a Poseidón».

## QA

- **Node: 143/143.** Las 126 originales más 7 de la Calzada y 10 de contratos.
  - **Calzada.** Un bot que solo lee el estado visible gana en Fácil, Normal y Difícil (4 semillas, sin
    reintentos). También se prueba que:
    - sin manejar se pierde y se reaparece en el tramo alcanzado;
    - el trazado es determinista;
    - ninguna fila de obstáculos cierra los 3 carriles;
    - cada zanja tiene rampa y letrero y se puede saltar a velocidad máxima sin nitro;
    - el blindaje del jefe funciona;
    - el guardado y la precarga son correctos.
  - **Contratos.** Se prueba que:
    - se pueden cumplir en los 23 tramos, desde el inicio y desde la parada intermedia;
    - la misión falla y se reintenta sin perder vidas;
    - el modo opcional deja avanzar;
    - los derribos reales con GATAS y los cristales cuentan;
    - el contrarreloj se agota;
    - el viento empuja solo con contratos;
    - la lluvia queda entre el piso seco y un charco;
    - la meta final se bloquea;
    - la ruta directa grabada ya no basta.
  - **Verificación de las pruebas.** Se rompieron a propósito el blindaje del jefe y una zanja: las pruebas fallaron
    y volvieron a pasar al restaurar.
- **Chromium** (Playwright), 390×844, 844×390 y 1280×720:
  - Menú con la tarjeta especial, opciones con MISIONES y arranque de las 6 misiones: sin errores de JS ni
    archivos faltantes.
  - Persecución completa hasta «¡CALZADA SUPERADA!».
  - Flujo real de la Calzada con teclado: cinemática, carriles, nitro, pausa y menú (las etiquetas de los botones
    se restauran).
  - Contratos: cartel, HUD, noche, lluvia, viento y MISIÓN FALLIDA → reintento.

### No verificado

- **Dispositivo y rendimiento:** no se probó en Android ni iOS físicos y no se midieron FPS sostenidos.
- **Dificultad con personas:** la de la Calzada y la de los contratos se ajustó con un bot que ve todo el estado.
  Hace falta probarla con jugadores reales, sobre todo los contrarrelojes y las cacerías en Difícil.
- **Arte:** no se crearon sprites nuevos. Los vehículos enemigos y los objetos de la Calzada son dibujos de código.
- **Escenas nuevas:** las de la Calzada y el puente mar → Luna no vienen del guion fuente de la Toxifamilia. Son
  adaptaciones de esta versión.

---

# V58.8.25 · La Calzada en la moto de mamá

Arte aportado para esta misión, integrado igual que la cinemática de Parafalls (escenas ilustradas con diálogo):

- **Cinemática «la moto de mi mamá»:** son 9 cuadros, del GIF de 507 × 336, en `assets/calzada/cine/`. La Ruta 6
  queda detenida en el retén de Mi Macro Calzada y Doña Tóxica avisa por radio. Junto al Parque Agua Azul, Sofía
  reconoce «la moto de mi mamá… Doña Tóxica… la Viridiana», se sube con Luna y Morita y gira la llave.
  - Los cuadros se muestran completos (`backgroundFit: 'contain'`, opción nueva del reproductor), sin recorte y
    bajo el cuadro de diálogo.
- **Vehículo:** Sofía maneja la moto de su mamá. Uso los cuadros 10–12 de la hoja de 4 × 3, recortados en
  `assets/calzada/moto/`.
  - La moto mide 170 u (el camión medía 236 u). El botón EMBESTIR pasa a llamarse PATADA.
  - Luna y Morita viajan en el portabultos. Al final la que vuela a la presa es la moto.
- **Fondos:** los 4 panoramas de la Calzada (Parque Agua Azul, Mi Macro Calzada con la Minerva, Mercado San Juan de
  Dios y Morelos) en `assets/calzada/fondos/`.
  - Se suceden en paralaje y se funden en las uniones.
  - Su guarnición (fila 624 de 821) queda alineada con el borde del camino, y la calle del panorama no se dibuja.
  - La persecución pasa a ser de día.
- **Precarga y versión:** todo en la precarga; caché y archivos cambiados en 58.8.25.

## QA 58.8.25

- **Node:** 143/143. El bot gana la persecución con la moto en Fácil, Normal y Difícil.
- **Chromium:**
  - Cinemática completa (11 escenas) con cada cuadro visible entero.
  - Persecución hasta «¡CALZADA SUPERADA!» en 844 × 390 y 390 × 844, y flujo real con teclado.
  - Sin errores de JS ni archivos faltantes.

### Limitaciones del arte

- **Recorte de la moto:** el fondo blanco se quitó por relleno desde los bordes. En los huecos de las llantas queda
  un claro que a tamaño de juego se ve como rin. No se podía quitar sin borrar también la blusa y las medias
  blancas de Sofía.
- **Modelos distintos:** el GIF muestra una moto deportiva y la hoja de cuadros una Italika 150. En la cinemática se
  ve la del GIF y en el juego la de la hoja.
- **Resolución:** los cuadros del GIF son de baja resolución (507 × 336, 256 colores) y en pantallas grandes se
  ven suaves.

---

# V58.8.26 · Los perseguidores en moto

Integro las dos hojas aportadas (3 × 4 cuadros cada una), recortadas y limpias en `assets/calzada/enemigos/`:

- **Limpieza de las hojas:** casi todos los píxeles tenían alfa parcial y había restos tenues. Corté el alfa en 90,
  eliminé las motas de menos de 30 px y recorté todos los cuadros con la misma caja para que no salten.
- **El niño de las piedras** (`kid`, 2 golpes para derribarlo). Llega por detrás a un carril de distancia.
  - Marca el carril de Sofía (franja roja) y levanta la piedra: fila 2 de la hoja.
  - La lanza en arco (fila 3). La piedra cae y se queda en ese carril como obstáculo.
  - Se esquiva cambiando de carril. Si Sofía va por una orilla, el niño lanza desde la orilla contraria, para que
    siempre quede un carril libre. Una prueba encontró ese caso: antes Sofía podía quedar sin salida.
- **El Maestro Enojón** (`maestro`, 3 golpes). Se empareja con Sofía y levanta la regla: fila 2, con una franja
  naranja que marca su alcance.
  - El reglazo (fila 3) alcanza su carril y los dos vecinos.
  - Se esquiva alejándose dos carriles, o dándole una PATADA durante el aviso, que le quita un golpe y lo aturde.
- **Fila 4 de cada hoja:** persecución, cuando el enemigo se queda atrás o se recupera.
- **Dónde aparecen:**
  - Tramo 2: alternan con las patrullas («LAS PATRULLAS Y EL MAESTRO»).
  - Rampas: el niño.
  - Tramo 4 («LOS ZOPILOTES Y EL NIÑO»): sustituye a una de las motos de tachuelas, y el maestro aparece al final
    (no en Fácil).
- **Historia:** en el retén, Doña Tóxica avisa que El Maestro Enojón y el niño de las piedras se unieron a la banda.
- **Versión:** caché y archivos cambiados en 58.8.26.

## QA 58.8.26

- **Node: 144/144.** La prueba nueva confirma que:
  - la piedra pega si Sofía no reacciona;
  - cambiarse a un carril libre en cada aviso esquiva todas las piedras;
  - el reglazo alcanza el carril vecino;
  - la PATADA durante el aviso lo detiene.
  - Verificación: al desactivar el reglazo a propósito, la prueba falla.
- **Bot:** gana en Fácil y Normal con 4 semillas sin reintentos. En Difícil hay a veces 1–2 reintentos, que vienen de
  barriles y choques.
- **Chromium (1280 × 720):** se ven los estados de manejo, aviso, ataque y persecución de los dos enemigos, sin
  errores.

---

# V58.8.27 · Progreso: banco, tienda de mejoras, calificación y enemigos por tramo

Auditoría antes de cambiar (datos de los 23 tramos):
- Los cristales (100+ por tramo) solo daban puntos.
- Guadalajara repetía casi la misma mezcla de enemigos en los 13 tramos.
- Ninguna misión se calificaba.

Cambios (`js/core/upgrades.js`):
- **Banco de cristales:**
  - Los cristales se depositan al llegar a cada parada y al ganar.
  - Si Sofía cae antes de la parada, se pierden los que traía.
- **Tienda de Doña Tóxica** (botón 🛒 MEJORAS del menú). Mejoras permanentes:
  - Corazón extra: hasta +2 vidas.
  - Gatas entrenadas: −1,5 s de recarga por nivel.
  - Imán de la mochila: +4 s y más alcance.
  - Escudo de salida: cada misión y cada reintento empiezan con escudo.
  - Moto reforzada: +1 de resistencia por nivel en La Calzada.
  - Tanque de nitro: +25 de nitro inicial en La Calzada.
  - El costo total de todo es de unos 3.150 cristales, lo que equivale a varias misiones.
- **Calificación S/A/B/C por misión:**
  - Peso de cada parte: misiones del tramo 55 %, opcionales 25 %, vidas 12 % y sin caídas 8 %.
  - Solo cuenta una partida completa desde la parada 1.
  - La mejor nota se guarda y se ve en la tarjeta del menú.
  - La Calzada se califica por resistencia, derribos y caídas.
- **Reparto protagonista por tramo en Guadalajara** (modo misiones, que es el del juego):
  - Colonia de noche: murciélagos y ratas.
  - Azoteas: palomas y chiles.
  - Centro: palomas y perros.
  - Portales: niños y palomas.
  - Zapopan: perros bravos y murciélagos.
  - Arcadas: ratas y chiles.
  - Metro: ratas y murciélagos.
  - Mercado: perros, ratas y niños.
  - Parque: perros bravos y perros.
  - Tlaquepaque: chiles y palomas.
  - Andén: palomas, niños y murciélagos.
  - El motor clásico conserva el reparto anterior. Las rutas grabadas de las pruebas de campaña dependen cuadro a
    cuadro de dónde están los enemigos, y siguen verificando la campaña completa.

QA:
- **Node: 149/149.** 5 pruebas nuevas:
  - compras y nivel máximo;
  - la parada deposita y el reintento pierde lo no depositado;
  - efectos de cada mejora, también en La Calzada;
  - calificación y récord;
  - al menos 80 % de los enemigos de cada tramo son sus protagonistas.
  - Los contratos siguen siendo cumplibles en los 23 tramos con los repartos nuevos.
- **Chromium (390 × 844 y 844 × 390):**
  - Menú con el banco y las calificaciones.
  - Compra real: el banco baja de 820 a 320, se guarda en el teléfono y la partida empieza con escudo.
  - Sin errores.

No verificado:
- El equilibrio de precios y la dificultad con jugadores reales.
- Parafalls sigue siendo el mundo más simple: 3 guardianes por tramo, sin jefe. Necesita arte de enemigos o de jefe
  para crecer.

---

# V58.8.28 · Enemigos secretos extra, marciano nuevo y transformación Roblox

Integro tres archivos aportados.

**1. Paquete «ENEMIGOS_SECRETOS_EXTRA_V2»** (4 enemigos × 16 cuadros)
- **Preparación de los atlas:** traían el alfa sucio. Los limpié (alfa < 90 fuera, motas sueltas fuera), recorté cada
  cuadro a su contenido real con el pivote al centro y los convertí a WebP: 7 MB en PNG quedaron en 0,96 MB.
- **Conducta:** cada uno usa la de un enemigo ya probado, con su arte propio y +1 de resistencia.
  - **Robot centinela:** conducta del dron. Animaciones: flota y dispara un láser rojo.
  - **Murciélago alienígena:** conducta del murciélago. Animaciones: duerme, muerde en alerta y se lanza en picada.
  - **Piraña furiosa:** conducta de la piraña. Animaciones: nada, muerde al avisar y persigue en la embestida.
  - **Medusa eléctrica:** conducta del pulpo. Animaciones: flota, se desplaza y suelta descargas; su disparo sale
    como un orbe eléctrico.
- **Dónde aparecen:** en las zonas secretas a las que corresponden.
  - Estación orbital: robot centinela y murciélago alienígena.
  - Santuario de Poseidón: piraña furiosa y medusa eléctrica.
  - Hay 2 de cada uno, y 1 en Fácil.
- **Lo que no usé:** los GIF y los PNG sueltos del paquete; el juego usa el atlas.

**2. Marciano** (tira de 15 cuadros)
- Separé los cuadros automáticamente por los espacios vacíos entre figuras; descarté la orbe suelta y dos restos.
- El ancla va en los pies. Animaciones: caminar, recibir golpe, cargar y disparar la orbe, mareo y derrota en 3 cuadros.
- Todo marciano lo usa, también el jefe Marciano Comandante. Su conducta no cambia.

**3. Sofía transformándose al estilo Roblox** (hoja de 12 cuadros)
- Escena «El portal» de Parafalls: Sofía camina hacia el portal, toca la luz y se transforma.
- Escena siguiente: ya aparece transformada (último cuadro de la hoja).

## QA

- **Node: 150/150.** La prueba nueva confirma que:
  - cada atlas existe y sus cuadros caen dentro de él;
  - cada enemigo aparece solo en su zona secreta, con su conducta base y su resistencia;
  - en Fácil sale 1 de cada uno y en Normal 2;
  - el marciano usa el arte nuevo.
  - Ajusté a 12 las dos pruebas que fijaban en 6 los cuadros de la transformación anterior.
- **Chromium (1280 × 720):**
  - Dentro de las dos zonas secretas se ve a cada enemigo cambiar de estado (avisa, embiste o pica y dispara).
  - Transformación completa en la cinemática del portal y marciano nuevo en la estación.
  - Sin errores ni archivos faltantes.

## No verificado

- El tamaño en pantalla y el equilibrio de los enemigos nuevos con jugadores reales.
- La medusa usa la conducta del pulpo, no una descarga de área propia.

# V58.8.29 · Jefes nuevos del paquete «RECURSOS_CURADOS_V1»

Integro cuatro de las cinco hojas de jefes del paquete. La del scooter rosa queda guardada para después. (Corrección
posterior: el paquete la rotulaba como «Doña Tóxica», pero es otro personaje; ver V58.8.37.)

**Preparación de las hojas.** Cada hoja traía el alfa sucio y algunos cuadros pegados entre sí (rayos y chorros que
cruzan de una celda a otra). Hice lo siguiente:
- separé los cuadros por filas y columnas;
- limpié el alfa (menos de 90 fuera) y quité motas sueltas;
- recorté cada cuadro a su contenido;
- los empaqué en atlas WebP.

El ancla de cada cuadro es el centro del cuerpo: se calcula con las columnas más densas, así un rayo o un chorro no
mueven al personaje. Resultado: 4 atlas de 0,3–0,54 MB.

**1. Poseidón** (22 cuadros), arte nuevo con la misma conducta:
- flota;
- se impulsa al avisar la embestida;
- gira el tridente al embestir;
- carga y suelta la ola;
- queda aturdido;
- se derrumba en 4 cuadros.

**2. Pulpo Rey** (20 cuadros) reemplaza el arte del Pulpo del Abismo, jefe del Santuario. Su conducta es la misma.
- Ahora se llama «PULPO REY DEL ABISMO».
- Animaciones: flota (y nada más rápido en segunda fase), prepara y lanza el tentáculo, escupe tinta, se marea y cae
  noqueado.

**3. Emperador Marciano** (25 cuadros) es el nuevo jefe final de la Luna en lugar del Dron Centinela.
- Usa la conducta del dron, pero con su propio tamaño (62 × 72 u) y una altura que deja pasar a Sofía por debajo.
- Su orbe es magenta y más grande. En segunda fase dispara un abanico de tres orbes, siempre después de la misma
  carga avisada.
- La misión de la Luna ahora dice «El Emperador Marciano custodia el módulo de regreso».

**4. El Maestro Enojón en su moto roja** (20 cuadros) es el jefe del tramo 2 de La Calzada.
- **Duelo al final del tramo.** La avenida se despeja: lo que sigue de la ruta se aparta y, al vencerlo, vuelve
  delante a la misma distancia. La ruta no avanza durante el duelo, así que las rampas nunca se mezclan con la pelea.
- **Barra de vida:** 4 en Fácil, 6 en Normal y 7 en Difícil.
- **Ataques, todos avisados:**
  - **Reglazo:** alcanza su carril y los dos vecinos.
  - **Embestida:** marca tu carril y llega desde atrás.
  - **Caballito:** solo con media vida. Salta y cae en el carril marcado.
- **Cuándo se le puede pegar:** se cubre con la regla, salvo mientras la levanta, mientras golpea o cuando frena
  aturdido. Entonces se le patea de lado o se le embiste por detrás. Las gatas siempre le pegan.
- **Contacto:** los roces de lado ya no hieren a Sofía; solo hieren sus ataques avisados.
- **Al vencerlo:** +1 de reparación y nitro.
- Durante los duelos (el del maestro y el del tráiler), los demás perseguidores se retiran y ya no estorban.

## QA

- **Node: 152/152.** Dos pruebas nuevas confirman:
  - las pieles de Poseidón y del Pulpo Rey;
  - que el jefe de la Luna es el Emperador, con su tamaño, su texto y su abanico solo en segunda fase;
  - que en el duelo del maestro, sin reaccionar, solo pegan sus tres ataques avisados;
  - que se cubre fuera de sus ventanas;
  - que la ruta se detiene durante el duelo y regresa delante al vencerlo.
- **Bot en las tres dificultades y tres semillas:** gana siempre.
  - Duración del duelo: 17 s en Fácil, 21 s en Normal y 34 s en Difícil.
  - Ninguno de sus ataques avisados lo alcanza.
- **Ruta grabada de la Luna:** se desviaba unos 60 u porque el Emperador tiene otra caja de golpe que el dron (Sofía
  quedaba en x 306 y la meta está en 166–234). Alargué su último tramo a la izquierda de 81 a 100 fotogramas. Sigue
  ganando sin daño, con el jefe nuevo y con el anterior.
- **Chromium (1280 × 720):**
  - los cuatro jefes cambian de animación según su estado;
  - el Pulpo Rey se ve dentro del Santuario;
  - el Maestro en moto en todos sus estados, incluidos el caballito en el aire con su sombra y la derrota;
  - sin errores ni archivos faltantes.

## No verificado

- El equilibrio de los cuatro jefes con jugadores reales (el bot reacciona perfecto).
- La barra del Maestro durante los primeros segundos: la tarjeta del capítulo la tapa en la captura de QA (en el
  juego esa tarjeta se va sola).

# V58.8.30 · Historia consolidada, Sofía igual que al jugar y llantas que giran en la Calzada

## 1. La historia de principio a fin

Revisé todas las escenas en el orden real del juego: escuela → Guadalajara → Calzada → mar → Luna → Parafalls → epílogo.

**Huecos que llené**
- **De la Luna a Parafalls:** nueva escena puente «EL REGRESO». El módulo de regreso cae en un bosque lleno de cascadas
  y Papito Estoker llega por Sofía. Le trae su ropa rosa, que es la que lleva en el arte del portal. Antes, Sofía
  pasaba de la Luna a caminar con su papá por un bosque sin explicación.
- **Cada misión termina donde empieza la siguiente.** Los textos de victoria del mar, la Luna y Parafalls ahora
  enlazan con la escena que sigue:
  - mar: «la escotilla… una cápsula de la Toxifamilia»;
  - Luna: «el módulo… despegan rumbo a la Tierra»;
  - Parafalls: Papito Estoker espera en la reja de Puente Grande.

  Conservé el título «¡MISIÓN COMPLETADA!», porque esas misiones no tienen objetos de mochila.
- **Guadalajara:** su final decía «lo importante es que van a casa» y «mañana con luz de día». Ahora termina en la
  Ruta 6 y anuncia la Calzada. Antes, además, con 3 de 3 objetos decía que había recuperado los seis.
- **El jefe de la Luna se presenta antes de la misión:** Doña Tóxica avisa por radio que el Emperador Marciano tomó la
  base. Tiene su propia presentación de jefe (como Poseidón) y el capítulo de la Luna lo nombra.

**Contradicciones de hora.** El prólogo dice «antes de la medianoche», pero tres tramos decían «AL AMANECER» o «AL
ATARDECER» («el mercado despierta con el amanecer»). Cambié esos textos por otros sin hora. El arte tiene el sol en el
horizonte y se lee bien como atardecer.

**Jefes en las cinemáticas.** El recuerdo del templo y la presentación de Poseidón todavía mostraban al Poseidón
anterior (humano, con capa). Ahora muestran el mismo Poseidón con el que se pelea. Usé 6 cuadros del arte nuevo, en
lienzo uniforme para que no salten.

**Epílogo**
- La caja de texto tapaba a los tres personajes. Ahora el texto va arriba y los personajes quedan a la vista.
- Estoker sale con su arte real, el mismo Papito Estoker de Parafalls.
- Doña Tóxica sigue en silueta hasta integrar su arte, como pediste.

## 2. Sofía con la misma ropa en la cinemática y al jugar

Así se viste Sofía al jugar: uniforme en la escuela, ropa de calle en Guadalajara y la isla (ORIGINAL o ROSA, la
opción del menú), buzo dentro del mar, astronauta en la Luna y Roblox en Parafalls. Las cinemáticas ahora siguen la
misma regla:
- **Llegada a Guadalajara:** antes Sofía llegaba en uniforme y al tomar el control aparecía con otra ropa. Ahora llega
  con su ropa de calle y la narración lo explica: «en el camión cambió el uniforme por su ropa de calle».
- **Mercado del prólogo y epílogo:** siguen la ropa elegida (antes, siempre la original).
- **Error corregido:** el reproductor de cinemáticas dejaba «pegado» el último vestuario que se le pasaba. Por eso la
  llegada al mar, repetida desde el menú, podía salir en uniforme.

## 3. La Calzada: llantas que giran y efectos en movimiento

**Llantas que giran**
- **Cómo medí las llantas:** en los 50 cuadros de motos que la tienen (Sofía, el niño, el Maestro jinete y el Maestro
  jefe). Busqué el anillo oscuro de la llanta con transparencia afuera y verifiqué cada cuadro a ojo.
- **Moto de Sofía:** tiene rines de rayos. Con la mitad de abajo de cada rin (sin escape ni bota) se arma una vez una
  textura limpia, repitiendo el periodo de los rayos (7 y 8). El juego la gira en esa mitad.
  - Velocidad: gira según la velocidad real, sin pasar de un tercio de rayo por cuadro, para que nunca parezca ir hacia
    atrás.
  - A más velocidad deja una estela de giro.
  - En cámara lenta también gira lento.
- **Jinetes y Maestro jefe:** tienen rines lisos. Giran las marcas de la llanta y un brillo del rin.
- **Temblor corregido:** cada cuadro de los jinetes ahora se ancla a sus propias llantas. Antes la moto se corría hasta
  20 px entre cuadros y temblaba.

**Efectos (solo de dibujo: no cambian la simulación, así que el bot y las pruebas siguen valiendo)**
- polvo de la llanta trasera (azul con nitro), también en los perseguidores;
- marcas de derrape al cambiar de carril o frenar;
- aro y nube de polvo al aterrizar, más un golpe breve de cámara (respeta la opción TEMBLOR);
- estela fantasma y estallido de rayos al encender el nitro;
- viento detrás de Sofía a alta velocidad;
- grietas y manchas del asfalto que pasan con la velocidad.

**Corrección.** Las líneas de velocidad usaban un desplazamiento con signo sobre un número sin signo, y algunas salían
al revés.

## 4. Pulido nivel por nivel

Recorrí en Chromium los 23 tramos y las 5 secciones de la Calzada, con capturas: sin errores de consola ni archivos
faltantes.
- **Centro Histórico, Los Portales y el primer Guadalajara:** a los lados del panel pintado, en la mitad alta, quedaba
  un bloque gris plano. Ahora se ven el cielo y la ciudad lejana del mismo paquete.
- **Rótulos de zona:** isla, bosque de algas, fosa y las tres cascadas mostraban el rótulo de respaldo «RUTA ALTERADA».
  Ahora tienen el suyo: «BOSQUE DE ALGAS», «SANTUARIO DE POSEIDÓN», «CASCADAS DEL CIELO»…
- **Resultado de la Calzada:** menciona al Maestro. Los motivos de derrota «regla», «embestida», «caballito» y
  «piedra» tienen texto propio (antes caían en «La moto ya no aguanta»).

## QA

- **Node: 157/157.** Pruebas nuevas:
  - **Historia consolidada:** vestuario por escena, jefes con el arte con que se pelean, enlaces entre misiones y
    textos sin horas contradictorias.
  - **Calzada dibujada completa:** el bot la juega mientras se dibuja sobre un contexto falso que, como el navegador,
    rechaza radios negativos. Comprobé que atrapa el error que encontré: con el desplazamiento con signo, la prueba
    falla.
  - **Tablas de llantas:** cada cuadro tiene datos, las llantas caen dentro del cuadro, son del mismo tamaño y la
    distancia entre ejes es estable.
- **Pruebas actualizadas:**
  - la de Parafalls, por la escena puente nueva (busca las escenas por id y conserva todas sus comprobaciones);
  - la de Guadalajara, que fijaba el texto exacto del fondo;
  - las que fijan versiones.
- **Chromium:**
  - **Giro de las llantas:** con la simulación congelada y solo el reloj del dibujo avanzando, dentro de las llantas
    cambian 800–1.500 px por cuadro.
  - **Efectos:** los capturé andando, al cambiar de carril, con nitro, en el aire y al aterrizar, en 1280 × 720 y en
    teléfono vertical.
  - **Cinemáticas cambiadas:** las revisé una por una, al igual que las presentaciones del Emperador y de Poseidón.

## Pendiente o no verificado

- **Parafalls tiene dos Sofía Roblox distintas.** La de tu hoja de transformación (pelo rizado, moño azul, ropa rosa)
  y la del atlas de 30 poses con que se juega (cola de caballo, lentes, mochila). Para que coincidan hace falta decidir
  cuál es la oficial. Si es la de la transformación, se necesita su hoja de animaciones: caminar, correr, saltar,
  caer, patada, golpe y celebrar.
- **La Calzada con la ropa ROSA:** el arte de la moto solo existe con la ropa original. Quien elige ROSA juega
  Guadalajara de rosa y la Calzada sale con la original.
- **Arte pendiente:** Doña Tóxica sigue en silueta en el epílogo, y falta la imagen del tráiler blindado.
- **Rendimiento de los efectos:** no lo medí en un teléfono real; en Chromium de escritorio no hubo problemas.

# V58.8.31 · Rendimiento, motor de la moto y presentación de jefes

## Rendimiento (medido en Chromium)

**Coste de los efectos de V58.8.30.** Medí el tiempo real entre cuadros, con un cuadro por `requestAnimationFrame` y
el rasterizado incluido. El navegador de pruebas no tiene GPU.
- **Sin limitar el procesador:** las dos versiones van a 60 fps (16,8–17,2 ms de media). En teléfono, el percentil 95
  sube de 17 a 21 ms.
- **Con el procesador 4 veces más lento:** el dibujo en JavaScript sigue siendo barato (1,2 → 1,7 ms de media). Lo que
  pesa es el rasterizado (61–68 ms por cuadro sin GPU), y los efectos suman alrededor de un 12 %.
- Una primera medición mostraba cuadros de 2 a 5 s, pero era un artefacto de medir sin devolverle el control al
  navegador. Lo comprobé repitiendo la medición cuadro por cuadro.

**Dos errores que encontré**
- **La Calzada nunca adaptaba la resolución.** El ciclo salía antes del ajuste de calidad. Ahora la baja con equipos
  lentos: en la prueba, el lienzo bajó de 680 a 374 px de ancho.
- **En todo el juego, la calidad nunca volvía a subir en pantallas de 60 Hz.** Solo subía con cuadros de menos de
  14,5 ms, y a 60 Hz el navegador entrega uno cada 16,7 ms. Tras cualquier tirón pasajero, el juego quedaba con menos
  resolución toda la sesión.
  - Ahora sube un 5 % tras tres tramos seguidos a 60 fps.
  - Espera 8 s después de cada bajada, para no oscilar.
  - En la prueba volvió de 374 a 680 px.

**Efectos según la calidad.** Por debajo del 80 % de calidad se recortan los efectos de la Calzada: la mitad del
polvo, una sola estela fantasma y sin estela de giro en las llantas.

## Motor de la moto

Sonido continuo sintetizado:
- diente de sierra y cuadrada por un filtro, con pulso de cilindros;
- el tono y el filtro siguen la velocidad, y con nitro suben;
- respeta la opción EFECTOS y su volumen;
- se apaga al pausar, perder, ganar, salir o cuando entra una cinemática;
- en el salto final suena hasta el chapuzón.

En el navegador: con el audio activo, el tono sube de 0,57 a 1,0 al acelerar, se apaga en la pausa y vuelve al
reanudar.

## Presentación de los jefes de la Calzada

Cuando aparecen el Maestro en su moto roja o el tráiler, entra una franja inclinada con su nombre («DUELO EN LA
CALZADA · EL MAESTRO ENOJÓN · MOTO ROJA») y se desvanece en 2 s de tiempo real. Revisada en escritorio y en teléfono.

## Guía

La guía presentaba Parafalls como «una misión adicional», pero en el juego es la continuación directa de la Luna: al
ganarla aparece «CONTINUAR · PARAFALLS», y la escena final exige terminarla. Ahora la guía cuenta la historia completa
hasta Puente Grande, y su título es «LLEGA ANTES DE LA MEDIANOCHE». Actualicé la prueba que fijaba el texto anterior.

## Pulido revisado

Capturé la zona del jefe o la salida de los 23 tramos. No encontré defectos nuevos.

## QA

- Node: 157/157.
- Chromium: 23 tramos y la Calzada sin errores ni archivos faltantes.

## Pendiente

Sigue lo mismo de V58.8.30: la Sofía Roblox oficial de Parafalls, la Calzada con la ropa rosa, el arte de Doña Tóxica y
la imagen del tráiler. Tampoco medí en un teléfono real.

# V58.8.32 · La Sofía Roblox oficial y una promesa que se cumple

**Sofía Roblox oficial.** Decidiste que la oficial es la de tu hoja de transformación: pelo rizado, moño azul y ropa
rosa.
- La cinemática de Parafalls ya la muestra después de transformarse, también en «LA PRIMERA CASCADA». Antes esa escena
  usaba el diseño del atlas jugable (cola de caballo, lentes y mochila).
- Saqué esos tres cuadros del precache, porque ya no se usan. Los archivos siguen en el proyecto.
- **Al jugar** se sigue usando el atlas anterior hasta que llegue la hoja de animaciones del diseño oficial. Tiene que
  traer:
  - reposo (3–4 cuadros);
  - correr (6, en ciclo);
  - saltar (2);
  - caer (2);
  - aterrizar (1–2);
  - patada (3);
  - golpe (1–2);
  - derrota (2);
  - celebrar (3);
  - trepar (2, en ciclo);
  - planear, que sirve para el dash, la tirolesa y el columpio (2).

  Con fondo transparente, mirando a la derecha, a la misma escala y con los pies en la misma línea en todos los
  cuadros.

**Doña Tóxica.** Prometía «Te espero del otro lado de la barranca», pero Sofía cae a la presa y su mamá no vuelve a
aparecer hasta Puente Grande. Ahora dice «Cruza la barranca y sigue hacia Puente Grande: ahí te espero», y lo cumple en
el epílogo. La tarjeta del último tramo de la Calzada ya no repite la promesa. Cuando la moto cae al agua, se oye su
llamada por radio, entrecortada: «¿Sofía…? ¡Sofíaaa…!».

**QA.** Node 157/157. En Chromium: las escenas de Parafalls después de transformarse y los 23 tramos, sin errores ni
archivos faltantes.

# V58.8.33 · La Sofía cúbica oficial ya se juega en Parafalls

Integré el paquete **SOFIA_CUBICA_ATLAS_MAESTRO**: 30 poses del diseño oficial (el de tu hoja de transformación), en un
atlas de 2048 × 1024 con celdas de 256 px, Sofía mirando a la derecha y el ancla fija en los pies (128, 240).

- **Limpieza.** El propio paquete avisaba de bordes de color por el recorte. Quité 24 514 píxeles de halo tenue (alfa
  menor a 90); no había motas sueltas. Las celdas y el ancla quedaron sin cambios.
- **Animaciones por estado del juego:**
  - reposo (4 cuadros);
  - correr (ciclo completo de 6; caminar usa el mismo ciclo, más lento);
  - salto, caída y aterrizaje;
  - trepar;
  - planear, que sirve para el dash, la tirolesa y el columpio;
  - patada (3);
  - derrota (cae y se queda tendida);
  - celebrar.

  El puñetazo del paquete queda disponible, aunque el juego todavía no lo usa.
- **Sin pose de daño.** El paquete entendió «golpe» como dar un puñetazo, no como recibirlo. Para el daño uso el
  agachado del aterrizaje; el juego además hace parpadear a Sofía al recibir daño.
- **Duraciones por cuadro.** El adaptador ahora respeta la duración propia de cada cuadro (por ejemplo, la derrota: 180
  ms y luego 450 ms). Si una animación no las trae, usa su velocidad fija, como antes.
- **Mismos archivos.** El atlas reemplaza al anterior en las mismas rutas. El anterior queda en el historial de git.

Las tres hojas sueltas que mandaste con el paquete son las referencias con las que se generó:
- la del niño y la del Maestro en moto son idénticas, byte por byte, a las ya integradas;
- la de la transformación es el mismo diseño que ya usa la cinemática, pero con un halo de colores más marcado, así que
  dejé la versión limpia que ya estaba.

**QA**
- **Node:** 157/157. La prueba del atlas ahora exige el diseño oficial, el ciclo de correr completo, una animación para
  cada estado del juego y las duraciones.
- **Chromium:** en Parafalls la vi parada, corriendo, saltando, cayendo, pateando, con dash y celebrando. Los 23 tramos
  sin errores ni archivos faltantes.

# V58.8.34 · La transformación a Roblox con tu exportación nueva

En la 58.8.33 traté como solo referencia la hoja de la transformación que mandaste con el atlas, y mantuve los
cuadros anteriores. La revisé a fondo y ahora la uso.
- **Mismo dibujo, más nítido.** Son los mismos 12 dibujos y la misma secuencia (camina, mira el portal, toca la luz y
  se vuelve cúbica): los colores difieren apenas 5–7 de 255 en los píxeles comunes. Esta exportación es un 16 % más
  grande: cada figura mide unos 343 px de alto, contra 296 en la anterior.
- **Recorte.** La hoja es una cuadrícula exacta de 4 × 3 celdas de 362 px. Corté cada cuadro con su celda y luego todos
  con el mismo recuadro (lienzo común de 284 × 355). Así se conserva la posición que les diste y la animación no salta;
  los pies caen en la misma línea.
- **Limpieza.** Quité el halo tenue (alfa menor a 90) y las motas sueltas, y dejé las chispas de la transformación.
- **Mismos archivos.** Reemplacé los archivos en las mismas rutas. Subí la versión de la caché del service worker para
  que el navegador descargue los nuevos.

**QA**
- **Node:** 157/157.
- **Chromium:** revisé la cinemática del portal (caminando, mirando el portal y transformándose) y las dos escenas
  siguientes; sin errores ni archivos faltantes.

# V58.8.35 · Cascadas más fluidas, combo de Sofía y avisos sin taparse

- **Rendimiento real, medido en el bucle del juego.** En las cascadas, las dos capas de ambiente (atmósfera y
  vegetación frontal) se amplían de 3 a 6 veces desde lienzos a media resolución. Se dibujaban con suavizado bicúbico,
  y en un dispositivo sin aceleración eso costaba unos 15 ms por cuadro. Ahora esas capas difusas, igual que el
  plancton y las burbujas del canal, usan suavizado bilineal. Los fondos de Guadalajara que se dibujan casi a 1:1 o
  ampliados también lo usan, así el navegador ya no recalcula sus reducciones en cada cuadro. Las capas nítidas
  (estrellas de la Luna, láminas pintadas y personajes) conservan el suavizado alto. Cuadros por segundo con la
  resolución fija, antes → ahora:
  - Cascadas medias: 39–42 → 56–57 (con CPU ×4: 6–7 → 12–13).
  - Plataforma final: 31–43 → 59 (con CPU ×4: 8,5–10,5 → 13–14,5).
  - Descenso inicial: 44–49 → 51–57; isla del canal con CPU ×4: 10–11 → 13–14,5.
  - Metro de Guadalajara: casi igual (su costo es la linterna de la noche).
  Comparé capturas antes y después a densidad de teléfono: la diferencia p99 es de 2 a 3 niveles de 255, y las únicas
  manchas son las partículas aleatorias.
- **Una medición que descarté.** Probé también reducir por niveles los atlas grandes de las gatitas Roblox. El tiempo
  de JavaScript bajaba de 21 a 0,3 ms, pero solo porque Chrome deja el pintado para el final del cuadro. En el bucle
  real los cuadros por segundo no cambiaban (43–44 en ambos casos), así que no lo incluí.
- **Combo de la Sofía cúbica.** Si encadenas un segundo golpe en menos de 0,8 s después de la patada, sale un puñetazo
  (el atlas ya lo traía). Después de una pausa vuelve la patada. La primera patada de cada nivel siempre es patada,
  aunque el reloj del mundo se reinicie.
- **Daño visible en Parafalls.** Al recibir un golpe, la Sofía cúbica destella en rojo durante la primera parte del
  aturdimiento, como en los demás mundos.
- **Avisos sin taparse.** Con la tarjeta del capítulo a la vista, el aviso se coloca justo debajo de su borde real.
  Antes bajaba a una altura fija, y con títulos de dos líneas (p. ej. «CASCADAS DEL CIELO · TRAMO MEDIO») la tarjeta lo
  tapaba.

**QA**
- **Node:** 159/159. La prueba nueva `rendimiento_capas` fija qué capas son suaves y que el suavizado se restaure;
  comprobé que falla si se quita la marca o la condición.
- **Chromium:** recorrí los 23 tramos sin errores ni archivos faltantes. Verifiqué el combo (patada, puñetazo
  encadenado, patada tras una pausa) y el destello de daño en capturas.

# V58.8.36 · La Sofía cúbica ya tiene sus propias poses de daño

Integré las tres poses de daño que mandaste. Antes, al recibir un golpe, la Sofía cúbica usaba un cuadro de aterrizaje
como sustituto.
- **Secuencia:** golpe (puños arriba y ojos cerrados), empujón hacia atrás (inclinada, con un pie en el aire) y
  recuperación (encorvada, manos en las rodillas), en el orden de tu hoja. Duran 100, 140 y 180 ms. Suman 0,42 s, lo
  mismo que el estado de daño del juego, y la última pose se mantiene hasta que Sofía recupera el control. El destello
  rojo cubre el golpe y el inicio del empujón.
- **Mismo tamaño que el resto:** medí la escala con el área de la silueta, los zapatos y una comparación directa con el
  reposo (cabeza, moño y zapatos). Quedó en 0,315: Sofía no crece ni se encoge al recibir el golpe.
- **Ancla en los pies:** como en el atlas, la suela queda en y = 239 de la celda de 256. Las poses de pie se centran en
  ambos pies; el empujón, en el pie de apoyo.
- **Limpieza:** la hoja traía un halo tenue y un borde cian grueso en el pelo (unos 20 px en el original). Quité el halo
  (alfa < 90, como en el resto del atlas). El borde cian lo teñí con el color del pelo o de la piel vecinos y conservé el
  sombreado de los cubos. Así el contorno queda con el mismo morado sutil del atlas: color medio del borde (72–79,
  75–83, 122–132) contra (84, 84, 143) en el reposo. El moño y el morado de la falda a cuadros no se tocaron.
- **Atlas:** los 30 cuadros anteriores no se movieron ni cambió un solo píxel (verificado). Las poses nuevas van en una
  fila nueva, y el atlas pasa de 2048 × 1024 a 2048 × 1280 en la misma ruta. La caché nueva del service worker lo
  renueva.

**QA**
- **Node:** 159/159. La prueba del atlas ahora exige las tres poses propias, que duren 0,42 s como el daño del juego y
  que tengan el ancla en los pies.
- **Chromium:**
  - Provoqué un golpe en Parafalls y capturé la secuencia: golpe con destello, empujón, recuperación, final y vuelta al
    reposo; también mirando a la izquierda.
  - Recorrí los 23 tramos sin errores ni archivos faltantes.


# V58.8.37 · La Señora de la Cuchara: el scooter rosa no es Doña Tóxica

**Corrección.** El paquete «RECURSOS_CURADOS_V1» traía la hoja del scooter rosa rotulada como «Doña Tóxica», y yo
repetí ese nombre al preguntarte. Me aclaraste que no es ella: Doña Tóxica es la Viridiana, la mamá de Sofía (la del
panel de la moto azul: pelo negro, playera negra y jeans). La señora de tubos, vestido rosa floreado, delantal y
cuchara de palo es otro personaje. Antes me habías pedido meterla «como otro personaje, en vez de carrera», y yo solo
había entendido «dejar a Doña Tóxica para después». Ahora sí entra al juego.

- **Nombre provisional:** «La Señora de la Cuchara». Va en una sola constante, así que se cambia en un momento si le
  tienes otro nombre.
- **Papel:** jefa de duelo al final de las rampas (tramo 3 de la Calzada), antes de Los Zopilotes. Usa la misma
  mecánica avisada que el Maestro:
  - el cucharazo alcanza su carril y los vecinos: patéala mientras levanta la cuchara;
  - la embestida va por tu carril: cámbiate, y cuando frene aturdida, embístela por detrás;
  - con media vida, salta con el scooter y cae en el carril marcado.
  - Fuera de esas ventanas se cubre con la cuchara. Mientras dura el duelo la avenida se despeja y la ruta no avanza.
  - Al vencerla te da +1 reparación y 40 de nitro.
- **Duración del duelo (bot):** 15,5 s en fácil, 21,4 s en normal y 34,9 s en difícil, parecida a la del Maestro. La
  Calzada completa sigue ganándose en las tres dificultades (157, 171 y 206 s).
- **Historia y textos:**
  - Doña Tóxica la presenta por radio en el retén («Y en la obra te espera la Señora de la Cuchara en su scooter rosa:
    cuídate de sus cucharazos»), así queda claro que son personas distintas.
  - La línea del tramo de las rampas la menciona y la cortinilla dice «DUELO EN LA CALZADA».
  - Tiene sus propias causas de derrota (cucharazo, embestida con el scooter, salto) y aparece en el texto de victoria.
- **Arte:**
  - Esta hoja no tenía fondo transparente: era gris semiopaco (alfa 128–200) con un borde blanco tipo calcomanía. La
    recorté por su contorno negro y suavicé la orilla descontando el gris del fondo.
  - Conservé el polvo, el destello del golpe, las estrellas del mareo y el vapor. Quité una nube de polvo que había
    quedado hueca.
  - Usa la misma escala de arte que el Maestro (0,864 unidades por píxel).
  - **Llantas que giran:** la delantera se detecta limpia en todos los cuadros. La trasera la tapa la carrocería, así que
    tomé su centro y su borde de abajo con el radio de la delantera. En el aterrizaje el polvo la cubre: ahí apoya,
    pero no se dibuja el giro.
- **Código:** el duelo del Maestro pasó a ser genérico (tabla `DUELS` en `chase.js`). Las dos hojas tienen el mismo
  orden de cuadros, así que se dibujan con la misma función.

**QA**
- **Node:** 161/161.
  - Prueba nueva del duelo: sus tres ataques con sus propias causas, que se cubra fuera de sus ventanas, la ruta en pausa
    y luego la llegada de Los Zopilotes, y que su nombre no sea Doña Tóxica.
  - La partida completa con bot comprueba el orden Maestro → rampas → Señora → Zopilotes.
  - Prueba de su hoja: los 20 cuadros dentro de la imagen y las llantas coherentes.
- **Chromium:**
  - Capturé la cortinilla, la línea del tramo y sus ocho poses en el juego (maneja, aviso, cucharazo, embestida, salto,
    mareo, golpe, derrota), y la comparé lado a lado con el Maestro en escritorio y teléfono.
  - Sin errores ni archivos faltantes.

# V58.8.38 · Pulido integral: menú de inicio, historia de punta a punta y fondos de cada mundo

## 1. Menú de inicio
- **Nada se encima.** En teléfono horizontal (844 × 390, 740 × 360, 667 × 375) y en tabletas de 1024 × 600, las
  tarjetas de los mundos se montaban de 33 a 125 px sobre la fila de botones. Tapaban «Historia» y «Cómo jugar» y
  encimaban el texto del banco. Ahora el cuerpo del menú no se encoge por debajo de su contenido y, si no cabe, el
  panel hace scroll. La altura de las tarjetas y de la portada se ajusta a la pantalla, y los cuatro botones de abajo
  van en una fila en horizontal. Medí 13 tamaños, del teléfono pequeño al de 1920 × 1080: ninguno se encima. En los
  dos horizontales más bajos queda un scroll de 5–19 px.
- **Nombres y textos coherentes.** La tarjeta, la portada y el HUD usan el mismo nombre: la portada de las cascadas
  decía «PARAFALLS» y su tarjeta «CASCADAS DEL CIELO». Cada portada dice el objetivo y el jefe del mundo. Por ejemplo, la
  Calzada nombra al Maestro y a la Señora de la Cuchara, y el Espacio, al Emperador Marciano.
- **Portada del Espacio:** la imagen traía franjas laterales difuminadas que se veían como una banda oscura. Recorté su
  parte nítida.

## 2. Historia de principio a fin
Recorrí en orden las 43 escenas de los 8 conjuntos (prólogo, Guadalajara, Calzada, fin de la Calzada, mar, espacio,
cascadas y epílogo), sin errores ni archivos faltantes. La cadena está conectada. Corregí lo que no cuadraba:
- **Salida de la escuela:** el recuadro grande del título tapaba a Sofía y a Luna. Ahora usa el formato de diálogo,
  con el texto arriba.
- **Panel maestro (epílogo):** Estoker volvía a ser la silueta provisional. Ahora lleva su arte real, como en la escena
  anterior. Doña Tóxica sigue en silueta hasta que llegue su arte.
- **El final:** la escena de Puente Grande exige las seis llaves USB, como en tu guion (Estoker conecta las seis USB).
  Si terminas sin todas, la pantalla final dice cuáles faltan y en qué parada están: en el cuarto secreto de las paradas
  1–3 de la Escuela y 1–3 de Guadalajara.

## 3. Nivel por nivel
Recorrí cada tramo en varios puntos, de arriba abajo: los 3 de la Escuela, los 13 de Guadalajara, los 3 del mar, la
Luna y los 3 de las cascadas.
- **Guadalajara, fondos.** La «ciudad lejana» del paquete es una viñeta: una ciudad dentro de una nube, con sombra negra
  translúcida y un fleco magenta del recorte. Repetida en espejo dejaba columnas moradas y bordes rosas en los tramos
  que la usan (Centro Histórico, Azoteas, Zapopan…). Recorté una franja limpia de su interior, de 576 × 524 px. Al
  repetirse forma una ciudad continua de jacarandas y catedrales que se funde arriba con el cielo. El primer tramo
  también la usa en su mitad baja, la arena del jefe, que antes era lila liso.
- **La Luna:** su meta es el módulo de regreso, pero junto a él había una parada «RUTA 6» que al acercarse decía
  «¡AHÍ ESTÁ EL CAMIÓN!». Ahora el letrero habla del módulo de regreso.
- **Final de Guadalajara:** la calle donde espera la Ruta 6 estaba rotulada «TERMINAL ARCADAS» (el tramo 7). Ahora dice
  «PLAZA DE LAS JACARANDAS», como el último tramo y la cinemática.

**QA**
- **Node:** 163/163.
  - Pruebas nuevas: llaves que faltan al final y dónde están; meta de la Luna sin parada de camión; Plaza de las
    Jacarandas al final de Guadalajara.
  - Actualicé la prueba de los fondos de Guadalajara.
- **Chromium:**
  - Recorrí los 23 tramos sin errores ni archivos faltantes y las 43 escenas de la historia.
  - Revisé el menú en 13 tamaños, las portadas de los 6 mundos y los finales de 4 misiones.

# V58.8.39 · Acabado visual premier, detalle a detalle

Revisé con lupa (a 2×) el juego en escritorio, en teléfono horizontal y en teléfono vertical, y corregí lo que se veía
poco pulido.
- **Paneles pintados con borde suave.** En los tramos de Guadalajara, el panel ilustrado terminaba en un corte recto
  y duro contra el cielo de los lados. Ahora el fondo de los lados entra 64 u en el panel con un degradado y la unión
  se funde. No repite el arte del panel a los lados, porque sus cornisas parecerían pisos. Si el juego detecta un
  equipo lento y baja la calidad, se omite.
- **Brillo de los cristales.** Llevaban un disco plano con un aro fino que parecía de depuración. Ahora tienen un
  resplandor suave del color del mundo y, de vez en cuando, cada uno titila a su ritmo con un destello de cuatro
  puntas.
- **Letrero de zona.** En 10 de los 13 tramos de Guadalajara, el poste verde de la parada tapaba el nombre de la zona
  («ECOS DEL C…»). Ahora, si chocan, el letrero se recorre a la derecha del poste.
- **Avisos en teléfono vertical.** El aviso de cada enemigo nuevo salía en una caja angosta de 3–4 renglones: con
  `left:50%` el navegador solo le dejaba la mitad de la pantalla (195 de 390 px). Ahora mide lo que su texto, hasta
  el 88 % de la pantalla.
- **Acentos del HUD.** En teléfono, el recorte del objetivo se comía la tilde: «MISION» en vez de «MISIÓN». Ahora la
  línea tiene aire arriba.
- **Formato de los consejos.** El del guardián de las cascadas era una oración suelta. Ahora sigue el formato de los
  demás: «GUARDIÁN · levanta el brazo antes de cargar: salta o espera a que se canse».
- **Panel pintado más ligero.** El panel se dibuja casi a tamaño real (0,9–1,4 px de pantalla por px). Ahí el
  suavizado bilineal se ve igual que el alto (diferencia p99 de 5 sobre 255) y evita trabajo extra en cada cuadro.
  Tiempo por cuadro en el Centro Histórico, mediana de 200 cuadros contra la 58.8.38:
  - Teléfono vertical: 44 → 32 ms (27 % menos).
  - Teléfono horizontal y escritorio: igual que antes, aunque ahora también se pintan el difuminado y el brillo.

**QA**
- **Node:** 163/163. La prueba de suavizado fija la regla nueva (solo cerca de 1:1, y se restaura).
- **Chromium:**
  - Recorrí los 23 tramos sin errores ni archivos faltantes.
  - Comparé las capturas contra la 58.8.38 con mapa de diferencias: solo cambian el borde del panel, el letrero y el
    brillo de los cristales.
  - Revisé teléfono horizontal y vertical a 2×, y las pantallas de pausa, derrota, opciones, guía y mejoras.
- **Medición honesta.** El bucle real variaba ±5 cuadros/s entre corridas, así que medí el tiempo de pintar cada
  cuadro, alternando variantes. Así encontré qué ahorra y qué cuesta cada cambio, en vez de adivinar.

# V58.8.40 · Doña Tóxica con su arte

Integré la hoja de Doña Tóxica que mandaste (30 poses: reposo, correr, saltar, agacharse, patadas, puñetazo, caída,
festejo y vuelo). Hasta ahora era una silueta SVG provisional.
- **Recorte.** Separé las 30 poses y quité el halo oscuro del recorte (alfa < 90). Cada grupo de cuadros que se anima
  junto va en un lienzo común, con la cadera (el centro del cinturón) al centro y los pies en la misma línea. Así no
  saltan al animarse.
- **Dónde aparece:**
  - **Prólogo, la cuenta regresiva:** en la penumbra junto a Estoker; se ilumina cuando habla. Respira en reposo, y
    a veces sonríe con los ojos cerrados o con su sonrisa de medio lado.
  - **Epílogo, «Justo a tiempo»:** el guion dice que «despacha a dos guardias de élite con un combo devastador», y
    ahora lo hace: guardia, patada alta, patada lateral, puñetazo, defensa y vuelta al reposo, en bucle.
  - **Epílogo, el panel maestro:** con su sonrisa de medio lado del guion.
  - **Por radio** (el retén, «¡Vámonos!», la corriente del río y la órbita lunar): su retrato aparece en la esquina con
    marco rosa y una etiqueta RADIO que se enciende mientras ella habla. Cuando habla otro, el retrato se atenúa.
  - **La tienda de mejoras** («La tienda de Doña Tóxica»): ella atiende en la esquina del panel.
- **Estoker también.** En el prólogo seguía siendo la silueta provisional; ahora usa su arte real, como en el resto de
  la historia. Retiré las dos siluetas SVG.
- **Detalles que encontré y corregí:**
  - La pose de ojos cerrados de tu hoja tiene la cabeza 4 px más abajo (está inclinada). Usada como parpadeo rápido,
    la cabeza daba un tirón. En el retrato alineé la cabeza de ese cuadro con la del reposo: la diferencia del contorno
    del pelo bajó de 0,055 a 0,009. En el cuerpo completo esa pose se sostiene un segundo como gesto, no como parpadeo.
  - Los dos cuadros del retrato medían 121 y 119 px. La prueba nueva lo detectó; ahora miden igual.
  - La opción «fitWidth» de los actores de las cinemáticas no tenía efecto: la caja interna no se estiraba. Solo la
    usan estas dos escenas.
- **Nadie queda bajo el texto en las cinemáticas.** Medí todas las escenas en 5 tamaños de pantalla. En teléfono
  horizontal, el recuadro de texto tapaba la cabeza de algún personaje en 15 casos; el peor era el epílogo, con 57 de
  183 px tapados. Ahora el reproductor mide el recuadro con la línea más larga de cada escena, incluido el nombre de
  quien habla, y limita la altura de los personajes que quedarían debajo. Los actores no cambian de tamaño entre
  líneas, y las animaciones de entrada no alteran la medida porque usa la posición de diseño. Resultado: 0 casos en
  las 43 escenas × 5 tamaños.
- **La tienda en teléfono horizontal.** Había que desplazar todo el panel 106 px para llegar a «VOLVER AL MENÚ». Ahora
  la lista de mejoras se desplaza por dentro y el botón siempre se ve, en los 7 tamaños que probé.

**QA**
- **Node:** 165/165. Pruebas nuevas:
  - Doña Tóxica: nunca una silueta SVG; donde habla, se le ve; sus cuadros existen, están en precache y los de un
    mismo grupo miden igual.
  - El ajuste de actores bajo el recuadro de texto queda fijado.
- **Chromium:**
  - Las 43 escenas en escritorio y teléfono horizontal, y los 23 tramos, sin errores ni archivos faltantes.
  - Una tira de su combo en el epílogo, y la tienda en 7 tamaños.
  - Las escenas de Doña Tóxica en teléfono vertical y horizontal.

# V58.8.41 · La Escuela en 2.5D

Elegiste «2.5D: profundidad visual». La Escuela (sus tres tramos y sus cuartos) se ve con volumen, pero se juega igual:
la física, las colisiones, los controles y el arte no cambiaron. Todo vive en `js/app/render.js` y solo se activa en
la misión 1.

- **Cámara que se acerca y se inclina:**
  - Si Sofía se queda quieta, la cámara se acerca poco a poco, hasta un 4 %, alrededor de ella.
  - Al correr rápido, al caer o con un jefe cerca vuelve al plano abierto: en la pelea se ve todo.
  - Al patear o recibir daño, la cámara da un empujón breve.
  - Con el dash o una caída fuerte se inclina un instante (unos 0,2°) y vuelve a quedar derecha en menos de medio
    segundo.
  - El acercamiento nunca es menor que 1. Así lo visible siempre cabe en el recorte de dibujo y nunca asoma el borde de
    la lámina, ni con la inclinación.
  - La opción SACUDIDA en NO apaga el empujón y la inclinación. «Reducir movimiento» del sistema apaga además el
    acercamiento.
  - Los efectos de pantalla de los contratos (la linterna de noche, los ojos de las gatas) usan la misma matriz de
    cámara, para que no se despeguen.
- **Primer plano que pasa delante de Sofía:** ramas con hojas, columnas azules como las de los andadores y un barandal.
  - Están en un plano más cercano, con paralaje 1,25: se mueven más rápido que la fachada, y ahí está la sensación de
    profundidad.
  - Están desenfocadas, como cerca de la cámara.
  - Donde una pieza cruza a Sofía o a un enemigo se abre un hueco suave a su alrededor: nunca esconden el juego.
  - El primer tramo arranca sin piezas cercanas, para que la toma del letrero «Escuela Benito Juárez» quede limpia.
  - En teléfono vertical las piezas son más chicas y no sale el barandal.
- **Sombras sobre la pared:** Sofía, Luna y Morita proyectan una silueta difusa sobre la pared de atrás, como si el sol
  viniera de arriba a la izquierda. Así se despegan del fondo.
  - Contra el cielo (la azotea) no hay pared, así que la sombra se apaga. Lo decide un mapa grueso de cada lámina que
    distingue el cielo azul y las nubes.
  - Con lluvia la sombra es más tenue y en los cuartos más corta.
- **Luz y bruma:**
  - Rayos de sol diagonales con polvo en el aire, un poco más cerca que la fachada.
  - Bruma de distancia arriba del cuadro.
  - En el tramo con lluvia, un velo frío y bancos de neblina que derivan despacio detrás de la acción.
  - En el archivo, el almacén y el laboratorio, luz por las ventanas: el vidrio se enciende, un haz baja hacia el
    frente con motas y hay una mancha de sol en el piso. Medí la posición de las ventanas en el propio arte.
- **Lo que probé y quité:**
  - Una franja de luz y sombra en el filo de cada losa pintada, para darle más grosor. En las jardineras rayaba los
    arbustos pintados delante de la orilla: se veía como un error. Las losas quedan como en el arte, que ya trae su
    grosor.
  - Una neblina también en primer plano: costaba casi 3 ms y la de atrás basta.
- **Rendimiento:**
  - Medí cada efecto por separado en un teléfono simulado sin aceleración gráfica, el peor caso. La primera versión
    costaba hasta 14 ms por cuadro con lluvia.
  - Bruma, rayos y neblina se pintan ahora en una capa a media resolución. Se componen sin suavizado y solo en la parte
    del cuadro que tiene luz: son difusos y no se nota la diferencia.
  - Las piezas cercanas y las sombras usan suavizado bilineal. Costo actual a calidad completa: unos 3 ms el fondo,
    0,6 ms las sombras y de 0 a 1,4 ms el primer plano.
  - Con aceleración gráfica (la mayoría de los teléfonos) el costo es mínimo.
  - Si la calidad automática baja, el 2.5D entra en modo ligero: sin capa de luz, sombras ni huecos. Ahí cuesta unos
    0,3 ms.
  - En el bucle real, en teléfono horizontal, va a 60 cuadros/s, igual que antes.
  - Con un teléfono lento simulado (procesador 4× más lento y sin aceleración), el primer tramo promedia 43
    cuadros/s contra 47 antes, en tres corridas de cada uno. Las corridas varían ±4, así que la diferencia es
    pequeña pero existe.

**QA**
- **Node:** 176/176. Prueba nueva `escuela_25d.test.js`, que ejecuta el código real de la cámara:
  - Quieta se acerca y corriendo se abre.
  - Con un jefe cerca no se acerca.
  - El dash inclina menos de 0,6° y vuelve a cero.
  - La caída fuerte da empujón; la corta, no.
  - SACUDIDA y «reducir movimiento» se respetan.
  - La cámara se reinicia al cambiar de partida.
  - Quedan fijados los cuadros, las sombras, las capas y las ventanas de los cuartos.
- **Chromium:**
  - Capturas antes y después en escritorio, teléfono horizontal y vertical: tres tramos y un cuarto.
  - Carrera por un balcón con piezas cruzando, dash y quieta.
  - Una captura con cada pieza cercana.
  - Los 23 tramos sin errores ni archivos faltantes.
  - El precache completo: 316 rutas, ninguna falta.

# V58.8.42 · El mar vuelve a sus escenarios y Sofía maneja la moto azul

## 1. El mar (misión 3) con la isla, la ciudad hundida y el abismo
Las tres imágenes que mandaste ya estaban en el proyecto, idénticas byte por byte: carpeta
`assets/parallax/marino/abyss_v7`. El menú las usa como portada de la misión. Se usaron como niveles hasta la V58.9;
la compilación «Santuario de Poseidón» (V58.8.23) las cambió por el canal inundado, el bosque de algas y la fosa azul.
Ahora vuelven:
- **Un tramo por imagen**: **La isla** (cascadas, escaleras, puente de cuerda, mirador y palmeras), **La ciudad
  hundida** (la orilla, el mar abierto, la casa-piña con sus puentes de coral y las cúpulas) y **El abismo** (la
  estatua de Poseidón, columnas, los barcos hundidos con su cadena, cuevas y arrecifes). Se apilan sin cortes: la isla
  baja al agua y la estatua sigue de una imagen a la otra.
- **El trazado original** de esas imágenes (V58.1–V58.9), repartido por tramo:
  - Repisas, las 17 escaleras de piedra y el puente de cuerda.
  - Las dos tirolesas (del mirador a las palmeras y de la repisa baja a la roca grande) y la liana.
  - La roca grande y la meseta son sólidas, con sus dos brechas.
  - Carriles de nado y estelas de cristales.
  - Antes de usarlo, lo comprobé encima de cada imagen.
- **La isla se camina** (sin agua): cangrejos y el niño de las piedras. El mar empieza en la orilla de la roca grande.
  - El tramo 2 empieza sobre esa roca.
  - El tramo 3 empieza en el pedestal del tridente. El hombro de Poseidón quedaba a 14 px del borde y el juego creía
    que Sofía seguía en el tramo 2.
- **Poseidón sigue en su arena**: al fondo del abismo va el santuario de la compilación V58.8.23, recortado al tamaño
  de estas imágenes. Una bruma oscura une el arrecife con la arena.
- **Textos**: el HUD, los objetivos, la historia, los contratos y la presentación del jefe dicen «La isla», «La ciudad
  hundida» y «El abismo».
- **Corrección**: en la isla, la grieta del santuario secreto caía encima de la trampilla de la zona escondida (dos
  puertas en el mismo punto). Ahora va a la cornisa libre más cercana.
- **Rendimiento**: el plancton y las burbujas van solo en el agua clara bajo la superficie, pintados a media
  resolución. Medido en un teléfono simulado sin aceleración gráfica, frente a la versión anterior:
  - La isla: 12–14 ms (antes, el canal: 19 ms).
  - El abismo: 11–13 ms (antes, la fosa: 14 ms).
  - La ciudad hundida junto a la superficie: unos 22 ms (antes, el bosque: 15–16 ms). La diferencia viene de que ahí
    se ve la superficie del mar y el bosque nunca la mostraba. Con aceleración gráfica (la mayoría de los teléfonos) es
    mínima, y la calidad automática se ajusta sola si hace falta.

## 2. Sofía en la moto azul (La Calzada): 21 poses
La hoja que mandaste trae 21 poses (no 20).
- **Recorte**: quité el fondo naranja y también el filo naranja que la hoja trae pegado a cada figura. Los huecos entre
  los rayos de las llantas quedaron transparentes, el rin dorado se conserva y las chispas y el humo también.
- **Alineación**: las poses van en un atlas, alineadas por sus llantas, para que la moto no brinque al cambiar de
  pose. Medí cada llanta sobre su arco de abajo; los rines tienen unos 7 rayos atrás y 8 adelante.
- **Cuándo sale cada pose**:
  - Arranque quemando llanta, con humo.
  - Manejo normal, animado.
  - A toda velocidad, con llantas barridas.
  - El nitro arranca en caballito y sigue con el barrido fuerte.
  - Giro hacia el carril de abajo.
  - Bamboleo.
  - Golpe con chispas y luego cara de dolor.
  - En el aire.
  - El gran salto final a la presa, en caballito.
  - Al perder, la moto se cae.
- **Llantas**: siguen girando en las poses de lado; en las barridas solo queda la estela de giro.
- **Golpe**: el destello de daño ahora es una silueta roja de la pose, no el óvalo rojo de antes.
- **Gatas**: Luna y Morita van en la cola de la moto.
- **Cinemática**: «El vuelo» usa la misma pose de caballito que el salto final del juego.
- **Pose sin usar**: la pose de frente que gira a la izquierda iría contra el sentido de la carrera.

**QA**
- **Node:** 178/178. Pruebas nuevas o renovadas:
  - El mar: imágenes y medidas, trazado por tramo, la isla sin agua, la arena, que cada inicio quede en su tramo y que
    dos puertas no se encimen.
  - Un robot juega el mar completo en fácil, normal y difícil: baja la isla, bucea, vence a Poseidón y abre la
    escotilla (en unos 70 s de juego).
  - La moto: datos de las 21 poses y sus llantas, y qué pose va en cada estado.
- **Chromium:**
  - Capturas de la isla, la ciudad hundida, el abismo, la arena y las uniones entre imágenes.
  - La Calzada completa en horizontal y vertical, sin errores.
  - Cada pose de la moto en su estado y la cinemática del vuelo.
  - Los 23 tramos sin errores ni archivos faltantes; el precache completo (305 archivos).

# V58.8.43 · Interfaz: nada cortado ni escondido, y la pausa dice tu misión

Recorrí 20 pantallas de la interfaz en 5 tamaños: escritorio 1280×720, teléfono vertical 390×844 y teléfonos
horizontales 844×390, 667×375 y 640×360. Una auditoría automática buscó en cada captura textos recortados, botones
fuera de la pantalla o escondidos, y botones de menos de 30 px. Esto es lo que encontró y cómo quedó.

## 1. Nada importante se corta ni se esconde
- **El objetivo del HUD ya no se corta con «…»**. Antes se leía «MISIÓN: RECUPERA AUDÍFONOS (ZO…», «VENCE AL
  EMPERADOR MAR…» o «VENCE A POSEIDÓN, REY…». Si no cabe, ahora pasa a un segundo renglón (máximo dos).
- **Los botones de cada resultado siempre se ven**: victoria, derrota, misión fallida y la Calzada.
  - En teléfono horizontal (844×390) quedaban debajo del texto y había que desplazar el panel para encontrarlos.
  - Ahora el título va en un renglón, el panel es más ancho y los botones van en fila.
  - En cualquier tamaño, el pie con los botones queda fijo abajo aunque el texto sea largo.
  - En escritorio, el resultado es un poco más ancho y cabe sin desplazarse.
- **La pausa cabe entera**, de 640×360 a 1280×720. Antes, en horizontal, la fila de música, efectos, vibración y
  opciones quedaba cortada.
  - En horizontal, los tres botones van en fila.
  - Las opciones rápidas van en una cuadrícula pareja: 2×2 en escritorio y vertical, y una fila de 4 en horizontal.
- **Opciones y guía**: «LISTO», «JUGAR HISTORIA» y «VOLVER AL MENÚ» quedan fijos abajo mientras la lista se desplaza.
  Un degradado avisa que hay más texto debajo. «BORRAR PROGRESO» sigue dentro de la lista, lejos de «LISTO».
- **Cinemáticas en teléfonos horizontales bajitos** (la del jefe y la de historia). En 640×360 sus botones
  «SALTAR / SIGUIENTE» quedaban fuera de la pantalla o cortados, porque la escena exigía 310 y 280 px de alto. Ahora la
  escena se ajusta al alto disponible.
- **El menú cabe sin desplazarse** en 640×360, 667×375, 740×360 y 812×375. Ya se pasaba de 5 a 19 px desde antes de
  esta versión. Lo que cambió en pantallas de 380 px de alto o menos:
  - El contador de objetos va en una línea.
  - Las tarjetas de mundo ya no llevan el renglón secundario («3 PARADAS»).
  - La descripción del mundo va en un renglón, con «…».
- **Cada panel abre desde arriba**. Antes conservaba el desplazamiento de la vez anterior.

## 2. La pausa dice tu misión
- Antes solo explicaba que existe la línea MISIÓN. Ahora muestra el tramo actual con datos concretos:
  - Dónde vas, por ejemplo «CASCADAS DEL CIELO · TRAMO 1/3».
  - La misión con su avance, por ejemplo «MISIÓN: CRISTALES 7/30».
  - El opcional, por ejemplo «OPCIONAL: SIN RECIBIR DAÑO».
- En la Calzada muestra el tramo de la persecución y qué pasa en él.
- Si no hay misión que mostrar, vuelve la explicación general.

## 3. Más claro y más cómodo
- **Una sola acción principal por pantalla**. Cuando hay «CONTINUAR · …» (o la escena post-créditos), «JUGAR OTRA VEZ»
  pasa a botón secundario. Antes los dos eran amarillos.
- **Botones de dedo en el menú horizontal**: los de parada miden 34 px de alto (antes 28) y el de dificultad 32 px
  (antes 24).
- **El juego se oscurece detrás de los paneles**, así el panel destaca y no se ve el letrero de la escuela recortado
  en las orillas. Medido en las orillas de la pantalla: un 55 % más oscuro detrás de los paneles y un 31 % detrás del
  menú principal, donde el mundo es parte de la portada. Sin desenfoque ni filtros, que son caros en teléfonos.
- **Teclado (PC)**:
  - ENTER activa el botón principal del panel abierto: jugar, continuar, reintentar o siguiente escena.
  - Si juegas con teclado, ese botón muestra el anillo de foco y TAB sigue desde ahí. Con toques o ratón no aparece
    ningún anillo.
  - Espacio y las flechas siguen siendo del juego: saltar justo cuando aparece un resultado no pulsa nada.
  - Con el prólogo o el epílogo de la Toxifamilia encima, ENTER sigue siendo de esa cinemática (siguiente línea).
    No pulsa el botón que queda debajo.

**QA**
- **Node:** 181/181. Prueba nueva `interfaz_v58_8_43`:
  - El marcado de los pies de acciones y de la tarjeta de la pausa.
  - Los estilos clave.
  - El comportamiento con un DOM mínimo:
    - La tarjeta de la pausa con una partida real y con una Calzada real.
    - El oscurecimiento y que el panel abra desde arriba.
    - La jerarquía de botones.
    - ENTER sí; Espacio, la tecla repetida y ENTER con la cinemática de la Toxifamilia encima, no.
    - El foco solo con teclado.
  - En el DOM mínimo, ENTER no sigue el mismo camino que en el navegador. Por eso lo comprobé también en Chromium.
- **Chromium:**
  - El recorrido de la interfaz: 20 pantallas en 5 tamaños, sin errores.
    - No quedan objetivos recortados, botones de menos de 30 px, ni botones escondidos en la pausa o en los
      resultados.
    - Lo único que se desplaza son las listas largas (opciones, guía y tienda), con su botón de salida siempre a la
      vista.
  - Teclado:
    - ENTER juega desde el menú y ESC pausa con el foco en «CONTINUAR».
    - Espacio no pulsa nada y ENTER continúa.
    - En un resultado, Espacio da 0 clics y ENTER da 1.
    - Con el prólogo abierto sobre el menú, 4 veces ENTER avanzan el prólogo y el juego no arranca detrás.
  - Los 23 tramos sin errores ni archivos faltantes.
  - El precache completo: 417 rutas escritas más 3 que se arman en código (las del Emperador); todas existen. Los 31
    scripts y estilos del HTML tienen la misma versión en el service worker.
- **No probado**: teléfonos reales. Las capturas son de Chromium con teléfonos simulados.
