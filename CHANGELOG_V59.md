# V59.0.8 · Regreso lunar jugable y continuidad de campaña

El Emperador Marciano conserva su papel de jefe final obligatorio, pero ahora existe un regreso físico desde el módulo a su arena; el jefe secreto sigue siendo opcional.

## Cambios

- La repisa celeste de retorno se integra a las colisiones y al render del mundo espacial. Dos saltos normales llevan de la calle a la arena; la salida explica cómo volver.
- La prueba de campaña recorre el acceso, derrota al Emperador con impactos de combate reales y vuelve al módulo para cerrar la misión. No exige el jefe secreto.
- Se conserva el replay de llegada y cierre de La Calzada sin iniciar otra misión; los rótulos de victoria nombran el destino narrativo siguiente.
- El descarte de partida invalida el retry antiguo y no escribe en un perfil recién seleccionado. El retry de la secuencia completa sin misión explícita vuelve a conservar su checkpoint.
- Runtime/build, URLs modificadas del HTML/Service Worker y caché pasan a `59.0.8`; V59.0.7 y sus artefactos se conservan.

## QA y entrega

- Pruebas focales de campaña: **10/10 correctas**; prueba combinada de juego y campaña: **25/25 correctas**.
- Suite completa `node --test tests/*.test.js`: **217/217 correctas**.
- `node --check` en los JavaScript modificados, `bash -n tools/empaquetar.sh` y `git diff --check`: correctos. `zip -T` y `unzip -tq`: correctos.
- ZIP y carpeta contienen **753 archivos idénticos**; se verificaron 14 recursos esenciales y la guía empaquetada. V59.0.7 se conserva sin cambios.
- SHA-256 del ZIP: `15319fb1de066f0ee7333650ab815d55f48f5f4e96154580e2e05949a22eb4ea`.

---

# V59.0.7 · Guadalajara: persecución con propósito y estilos por mundo

Guadalajara se presenta como la Ruta 6: una persecución que avanza por 13 paradas y conduce al camión; la selección también deja más claros los estilos de juego distintivos de cada mundo.

## Cambios

- Se enlazan introducción, capítulos y razones de los contratos en el recorrido Arcadas → Línea 3 → Mercado → Parque → Tlaquepaque → Andén → Plaza de las Jacarandas → La Calzada, explicando por qué cada parada sigue a la anterior.
- El HUD de Guadalajara muestra `RUTA 6 · NN/13`; el avance se limita a las 13 paradas y no aparece en otros mundos.
- Las tarjetas de mundo nombran los estilos presentes: exploración/rescate, persecución urbana, conducción arcade, buceo, combate de baja gravedad y recolección/construcción.
- Se conservan las condiciones de contratos y bonus, la física y el flujo de checkpoints. No se añade una regla que bloquee el progreso.
- Runtime/build y caché pasan a `59.0.7`. HTML y Service Worker versionan `config.js`, `story.js`, `contracts.js` y `ui.js`; los tokens de recursos intactos se conservan. El LEEME del paquete resume la ruta.

## QA y entrega

- `node --test tests/*.test.js`: **212/212 correctas**.
- `node --check` para los JavaScript de `js/`, `tests/` y `tools/`; `bash -n tools/empaquetar.sh`; `git diff --check`: correctos.
- ZIP V59.0.7: **753 archivos**, 120,279,905 bytes (114.71 MiB); carpeta expandida: **121,863,139 bytes**. `zip -T` y `unzip -tq` correctos. SHA-256 `4ec5a35f39222439d4fc8dbf2feb24ce677f6a0da1dfe24c6fc2b5a79dc0571c`.
- V59.0.5 y V59.0.6 siguen intactas: SHA-256 `0876b5646e9490991b0d55f0454b378dab14976f8cfd0775d2d0a455f19e096e` y `bf157c69120367b13b2b95499f0e021df102ba5b63718b143d192d381e7980b4`, respectivamente.

---

# V59.0.6 · Recolección de studs y resortes Roblox en Parafalls

Se expande la actividad del nivel Roblox con un bucle de botín y un objeto construible de impulso que se integra a la física 2D existente.

## Cambios

- Romper cajas, cristales, mena y ladrillos genera studs coleccionables en el mundo; el jugador los recoge al acercarse. Los studs tienen tope de inventario, se puntúan y actualizan el HUD.
- Se construye un resorte Roblox en una repisa ancha con 3 de madera, 1 de piedra y 2 studs. Máximo dos. La plataforma usa `kind: 'bounce'` para activar el rebote, la velocidad y la recarga de salto aéreo nativos.
- Entrada de teclado N y nuevo botón táctil RESORTE; B/V siguen colocando puentes. El HUD incluye studs y resortes disponibles, y el tutorial describe las acciones.
- El resorte se dibuja proceduralmente sobre Canvas; los studs tienen brillo y animación flotante. No se agregan dependencias ni se modifica el arte fuente.
- El registro, pickups y construcción solo se inicializan en Parafalls. Caché, URLs HTML/Service Worker, documentación y paquete suben a `59.0.6`; V59.0.5 queda sin modificar.

## QA

- `node --test tests/*.test.js`: **208/208 correctas**; incluye recolección y tope de studs, costes y límite de resortes, rebote real de `Physics` y aislamiento fuera de Parafalls.
- `node --check` en los módulos y pruebas modificados, `bash -n tools/empaquetar.sh`, `git diff --check` y revisión de whitespace: correctos.
- ZIP V59.0.6: **753 archivos, 114.71 MiB comprimidos** (116.22 MiB expandidos); `zip -T` y `unzip -tq` correctos, módulo Roblox y cinco sprites presentes. SHA-256 `bf157c69120367b13b2b95499f0e021df102ba5b63718b143d192d381e7980b4`.
- V59.0.5 no se sobrescribió; conserva SHA-256 `0876b5646e9490991b0d55f0454b378dab14976f8cfd0775d2d0a455f19e096e`.

---

# V59.0.5 · Caché runtime coherente y entrega segura

Se corrigen dos puntos de fiabilidad de la actualización PWA y del empaquetador, sin modificar las reglas de juego.

## Cambios

- La versión pasa a `59.0.5`; los recursos runtime modificados reciben tokens de URL `59.0.5` en el HTML y en el precache del Service Worker. Se evita que una caché HTTP/CDN entregue el mismo URL con contenido viejo aunque cambie el nombre del caché PWA.
- El empaquetador deja de ejecutar `rm -rf` sobre el ZIP/carpeta de salida. Rechaza destinos existentes, arma en staging temporal, limpia temporales si falla y publica solo al completar el ZIP.
- Se agregan pruebas de contrato para sincronización HTML/Service Worker y para la política no destructiva del empaquetador.

## QA

- `node --test tests/*.test.js`: **204/204 correctas**; `node --check` en los módulos runtime y pruebas modificados, `bash -n tools/empaquetar.sh` y `git diff --check`: correctos.
- Reempaquetar V59.0.4 fue rechazado como se esperaba; su ZIP conserva SHA-256 `79b79a5fbacdb2a6920602b2f87b7386bf3cee717ee3c70512d540012652bf48` y su carpeta conserva los 753 archivos.
- Fallo ZIP inyectado en una versión de prueba: staging y temporales se limpiaron, sin publicar salida parcial.
- V59.0.5: ZIP de 753 archivos (115 MiB), `zip -T` y `unzip -t` correctos; 11 tokens de runtime alineados entre HTML/SW y cinco sprites presentes. SHA-256 `0876b5646e9490991b0d55f0454b378dab14976f8cfd0775d2d0a455f19e096e`.

---

# V59.0.4 · Objetos Roblox rompibles y puentes construibles en Parafalls

Se integran los recortes de la hoja de objetos Roblox en las tres láminas del nivel Parafalls, con recolección de materiales y puentes que participan en la física existente.

## Cambios

- Ocho props (cajas, cristales, mena de oro y ladrillos) aparecen sobre las superficies pintadas. PATADA los rompe y entrega madera o piedra; el inventario limita cada material a 12.
- La colocación consume 2 de madera y 1 de piedra, requiere estar sobre una repisa y orientarse hacia el borde, evita superficies ocupadas y respeta los límites del mundo. Máximo de seis puentes.
- Las plataformas construidas se insertan en la lista física como superficies ocultas, dibujadas con `wood_bridge.png`; no se vuelven rectángulos opacos del pintor genérico.
- HUD de materiales/puentes y botón táctil PUENTE solo en Parafalls; en PC se puede construir con B o V. Los demás mundos quedan aislados.
- Los cinco PNG se recortan de `43750.jpg`; procedencia y coordenadas fuente en `assets/scenes/waterfalls/parafalls_v2/roblox/README.md`.
- Se ajustan caja, mena y puente para eliminar fragmentos de objetos vecinos sin modificar la hoja original.
- Las cajas y la mena de la primera página se recolocan en repisas laterales accesibles para no bloquear las caídas, checkpoints ni salidas de la ruta normal.
- HTML, caché del Service Worker, precarga offline, empaquetador y documentos de versión se sincronizan en `59.0.4`.

## QA

- `node --test tests/*.test.js`: **202/202 correctas**, incluida la ruta de campaña de las tres páginas.
- Pruebas focalizadas de Parafalls y entradas de teclado/táctiles: **11/11 correctas**; patada real, recolección, inventario, coste/límite de puentes y aterrizaje/tránsito con la física existente.
- `node --check` en los módulos modificados, `bash -n tools/empaquetar.sh` y `git diff --check`: correctos.
- `bash tools/empaquetar.sh 59.0.4`: ZIP íntegro de 753 archivos; `unzip -t` correcto y módulo más cinco PNG incluidos.

---

# V59.0.3 · Arco narrativo de La Toxi Familia

El recorrido conecta el prólogo con los mundos jugables y ahora concluye con el epílogo de Puente Grande en el flujo real de victoria.

## Cambios

- Al completar la última misión con las seis llaves, la escena post-créditos se reproduce automáticamente la primera vez que se desbloquea.
- Si se omite o termina, no vuelve a interrumpir victorias posteriores; permanece disponible para replay desde el menú y desde el resultado.
- El reinicio de progreso borra también el registro de esa primera visualización.
- El último plano se rotula explícitamente «FIN DEL ARCHIVO 01 · LEGEND OF PRESOS» y conserva su gancho de continuación.
- Versión, URL de `main.js` y caché del Service Worker se sincronizan en `59.0.3`.

## Sin cambios de historia o mecánica

Las seis llaves siguen siendo necesarias para desbloquear el epílogo. No se reescriben diálogos ni se altera el orden de misiones.

## QA

- Pruebas focalizadas de continuidad, desbloqueo y replay: 20/20 correctas.
- `node --test tests/*.test.js`: 193/193 correctas.
- `node --check` en `main.js`, `toxifamilia.js`, `config.js` y `sw.js`; `git diff --check`: correctos.

---

# V59.0.2 · Guadalajara, mejora visual por tramo

Revisión completa de las trece paradas de la misión Guadalajara. Se conservan identidad, mapas, colisiones y funcionamiento.

## Cambios

- Fondos laterales cacheados con perfiles procedurales propios para colonia, centro histórico, portales, Zapopan, terminal, mercado, parque, Tlaquepaque, andén y plaza; los tonos corresponden al horario y al lugar.
- No se activan las capas auxiliares antiguas de Guadalajara: sus franjas de recorte siguen fuera del juego.
- Azoteas recupera su pintor procedural visible, con skyline nocturno, ventanas, tinacos, antenas y papel picado; deja de depender de recortes que excedían el atlas.
- Tlaquepaque refuerza la silueta de su parroquia y segmenta las sombrillas; Metro gana legibilidad en carteles y destino del tren.
- El fondo de la Terminal adopta un tinte cálido acorde con el amanecer.
- Cache del Service Worker y URLs modificadas se sincronizan en `59.0.2`.

## Sin cambios de mecánica

No se modificaron mapas, geometría, hitboxes, controles, enemigos, balance, daño ni reglas de combate. La Terminal conserva el mapa base; su cambio se limita al tratamiento de color.

## QA

- Pruebas estructurales de identidad/cobertura de los 13 tramos, perfiles de escena y autonomía de los pintores.
- `node --test tests/*.test.js`: 191/191 correctas.
- `node --check` en render, niveles, configuración y Service Worker; `git diff --check`: correctos.

---

# V59.0.1 · Integración visual y correcciones de sistemas

Revisión de `release/v59` para completar la integración del atlas de espada y corregir cuatro defectos de estado/feedback sin introducir mecánicas nuevas.

## Cambios

- El astronauta usa el atlas de espada en reposo y en el corte visual asociado a la patada existente; caminar, saltar, caer, daño y demás estados continúan con el atlas base.
- El atlas espacial se prepara antes de iniciar la misión. Si no carga dentro del límite o falla, el render conserva el fallback durante la partida y no cambia de aspecto a mitad de animación.
- La copia de guardado de práctica clona los registros de contratos; completar objetivos ya no filtra medallas a la campaña ni provoca escrituras persistentes.
- Teclado y controles táctiles mantienen fuentes separadas y se combinan por OR; liberar una fuente no apaga otra que siga presionada.
- `ropeGrab`, `ropeJump` y `ropeDrop` pasan del núcleo del juego a los consumidores de audio ya existentes.
- Se documenta por qué `astronauta_arma.png` (disparo no contemplado por los controles) y `protagonista_poses.png` (diseño distinto) siguen como referencias no activas.
- `tools/empaquetar.sh` agrega el PNG y los metadatos del atlas al ZIP jugable aunque sigan siendo archivos locales no rastreados.
- Versión de desarrollo, cache del Service Worker y URL versionadas de los módulos modificados se sincronizan en `59.0.1`.

## Sin cambios de mecánica

No se modificaron hitboxes, balance, controles, daño, temporizadores ni reglas de combate. La patada conserva el comportamiento actual; el atlas solo cambia la presentación visual. Los clips de ataque fuerte de espada quedan preparados, no activados.

## QA

- Pruebas focalizadas de entrada, campaña, contratos, columpio y atlas espacial: 15/15 correctas.
- `node --test tests/*.test.js`: 187 de 187 correctas.

---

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
