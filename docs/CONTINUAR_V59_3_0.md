# Continuar V59.3.0 · «de demo a juego terminado»

> **Estado (V60.0.0):** este plan quedó hecho en V60.0.0 (ver `CHANGELOG_V60.md`), con la versión 60.0.0 en vez de
> 59.3.0. Siguen abiertas las dos preguntas del final para el usuario. Se conserva como registro del diseño.

Documento de traspaso para seguir en otro chat. Léelo completo antes de tocar código.

## Estado al guardar

- **Última versión entregada: V59.2.0** (commit `ce57369`). `release/v59` y `main` apuntan a ese commit en GitHub.
  Su ZIP fue `SE_ME_FUE_EL_CAMION_V59_2_0.zip` (882 archivos, sha256
  `0860d3d2ad5740bbe0129062edacae147c7169e69ef856cf60b7aadf2f51603a`).
- **Esta rama: `feature/v59-3-0-juego-completo`**, que sale de `ce57369`. Guarda el trabajo en curso de V59.3.0 y
  **no cambia nada del juego todavía**: el módulo nuevo no se carga en el HTML.
- Pruebas: las 189 de antes más 5 nuevas (`tests/v59_3_0_progreso.test.js`). Comando: `node --test tests/*.test.js`.

## Lo que pidió el usuario

> «Agrégale lo necesario, lo que aún le haga falta para ser un verdadero juego premier: todo lo que le falte para pasar
> de ser un demo a ser un verdadero juego.»

## Auditoría: qué le falta frente a un juego terminado

1. **No hay CONTINUAR.** El botón grande del menú siempre empieza el mundo elegido desde la parada 1
   (`paintStart` dice «▶ JUGAR DESDE EL INICIO»). El menú está libre desde V58.8.20 (`free = true` en `paintMenu`).
2. **No hay logros.**
3. **Casi no hay estadísticas.** Solo la línea `#records`, con el mejor tiempo y los puntos globales, las llegadas y el
   banco. No hay tiempo jugado, totales ni porcentaje completado.
4. **No hay créditos**, aunque el juego ya tiene una «escena post-créditos» (`postCredits` en `ui.showVictory`).
5. **Fuga en práctica (error de antes).** En práctica, `newRun` copia el guardado solo un nivel
   (`{ ...G.save, missions: {...}, items: {...}, secrets: {...} }`). Pero `recordContract` escribe en
   `runSave.contracts[levelId]`, que es el mismo objeto que `G.save.contracts`. Las medallas de práctica se cuelan al
   guardado real la siguiente vez que algo guarda `G.save` (la tienda o la Calzada).
   **Arreglo:** en práctica, hacer `runSave = JSON.parse(JSON.stringify(G.save))`. El guardado es JSON puro.
6. Revisado: la interfaz no tiene textos de «demo», «beta» ni «próximamente».

## Lo que ya está hecho en esta rama

- `js/core/progress.js` → `NS.Progress`. Es lógica pura sobre el guardado, como `upgrades.js`.
  - `ORDER` es el orden de la historia: escuela, guadalajara, calzada, submarino, espacial, parafalls.
    `WORLD` tiene los nombres de cada mundo.
  - `ensure(save)`: crea `stats`, `cleared`, `ach`, `feats` y `beaten`.
    - Con una partida de antes de V59.3.0, deduce `cleared` (`migrateCleared`).
    - Rellena `stats.gems` con el banco más lo gastado en mejoras (`bankedSoFar`), que es exactamente lo que pasó por
      el banco.
  - `add(save, key, n)` suma a una estadística. `STATS` = time, kills, bosses, deaths, gems, cats, takedowns.
  - `win(save, id, {fullRun, hits, deaths, difficulty})` cuenta la misión como terminada y anota hazañas.
    Las hazañas son `feats.intacta` y `feats.dificil`, y solo cuentan con `fullRun`.
  - `bossBeaten(save, kind, secret)` suma un jefe; si es secreto, lo anota en `beaten[kind]`.
  - `chaseEvent(save, e)` cuenta los sucesos de la Calzada:
    - `takedown` suma 1 a `takedowns`.
    - `bossDefeated` suma 1 a `bosses`. Si no es duelo (`!e.mini`), también suma 1 a `takedowns`, porque el tráiler
      no emite su propio `takedown`.
    - `cats` suma 1 a `cats`; `gameover` suma 1 a `deaths`.
  - `resume(save, id)` da la parada (índice) desde la que se continúa un mundo: la más lejana alcanzada
    (`save.missions[id] - 1`). Si el mundo ya está terminado, devuelve 0.
  - `nextStory(save)` da el primer mundo de `ORDER` que falta terminar, o `null` si la historia está completa.
  - `ACHIEVEMENTS` son 26 logros (lista abajo). Cada uno tiene `ok(save)`, o `goal` + `value(save)` cuando muestra
    avance.
  - `check(save)` desbloquea en `save.ach` los logros que ya se cumplen y devuelve solo los nuevos.
  - `progressOf(save, a)` da `{have, of}` para dibujar el avance.
  - `completion(save)` da `{pct, parts}`: misiones (6) + llaves USB (6) + zonas secretas (3) + logros (26), todos con el
    mismo peso. El porcentaje se redondea hacia abajo, así que 100 % solo llega con todo.
- `tests/v59_3_0_progreso.test.js` fija ese comportamiento. `tests/helpers.js` carga `progress` después de `upgrades`.
- `tools/qa/`: los scripts de QA del navegador que antes solo estaban en la carpeta temporal (ver abajo).

## Diseño decidido (y por qué)

### Continuar

- **No hay un campo nuevo de «historia».** Cada mundo ya guarda su parada más lejana en `save.missions`, y ahora
  `save.cleared` dice si se terminó.
- **Al abrir el juego**, el menú elige `Progress.nextStory(save)`. Si la historia está completa, se queda en La Escuela.
  Después respeta lo que la jugadora elija.
- **Botón principal del mundo elegido:**
  - Si `resume(save, id) > 0`, dice «▶ CONTINUAR · PARADA n» y llama `cb.start(mundo, resume)`. En la Calzada dice
    «TRAMO n», que es como la llama el menú.
  - Si no, sigue diciendo «▶ JUGAR DESDE EL INICIO».
  - Empezar desde el principio ya lo hace el botón «1» de las paradas, así que no hace falta un botón más. Esto
    importa en horizontal a 844×390: el menú ya no tiene espacio vertical.
- **Marca en las paradas.** El botón de la parada desde la que se continúa lleva una marca (clase `.here`).
- **«▶ JUGAR» de la guía** (`guidePlay`) hace lo mismo que el botón principal: compartir una función `playSelected()`.
- **Historia completa.** Cuando las 6 misiones están terminadas, la línea `#records` agrega «HISTORIA COMPLETA ✓».
- **Por qué `cleared` es nuevo:** `missions[id]` también sube con solo llegar a la última parada, y el menú libre deja
  empezar cualquier mundo (eso ya abre `missions[next]`). Ninguno de los dos prueba que se terminó.

### Estadísticas: dónde se cuentan

Siempre con `runSave`, salvo en la Calzada. Con la copia profunda de la práctica, nada de eso llega al guardado.

| Dato | Dónde |
|---|---|
| `kills` y `bosses` | `game.js`, `case 'foeKilled'`. Los jefes van con `Progress.bossBeaten(runSave, foe.kind, foe.secret)`. |
| `cats` | `game.js`, `catCommand()`, en las dos ramas (Luna y Morita). |
| `deaths` | `game.js`, `die()`. |
| `gems` | `game.js`, `bankGems()`: `add(runSave, 'gems', n)`. Calzada: `Chase.applyVictory`. |
| `time` | `game.js`, `step()`, mientras el estado es `'playing'` o `'transition'`. Calzada: `main.js`, en el bucle, `n*DT` por los pasos dados con `chase.state === 'playing'` y fuera de práctica. |
| Golpes de la partida | `game.js`: `G.run.hits++` en `hurt()`, después del escudo (la caída de `rescue()` pasa por `hurt('fall')`). `chase.js`: `S.stats.hits++` en `hurt()`. |
| Calzada en vivo | `main.js`, `handleChaseEvents`: `Progress.chaseEvent(G.save, e)` si `!chase.practice`. |

### Victorias

- **Plataformas.** En `finishVictory`, si no es práctica, llamar
  `Progress.win(runSave, G.missionId, { fullRun, hits: r.hits, deaths: r.deaths, difficulty: G.difficulty })`.
- **Calzada.** En `Chase.applyVictory`, llamar
  `Progress.win(save, 'calzada', { fullRun: stats.startSection === 0, hits: stats.hits, deaths: stats.deaths, difficulty: stats.difficulty })`
  y `Progress.add(save, 'gems', stats.gems)`. Agregar `difficulty: S.difficulty` a `summary()` y `hits: 0` a
  `S.stats` en `newRun`.

### Logros (26)

| Categoría | Logros |
|---|---|
| Historia | Terminar cada uno de los 6 mundos (`cleared`). |
| Colección | 1 llave · las 6 llaves · epílogo · 1 zona secreta · las 3 zonas secretas. |
| Combate | 1 jefe · 20 jefes · los 2 jefes secretos (`beaten`) · 200 enemigos · 30 ayudas de las gatas · 6 derribos en una Calzada ganada (`chase.bestTakedowns`). |
| Habilidad | 1 S · S en las 6 misiones · «sin un rasguño» · «difícil» (desde la parada 1) · opcional en 10 tramos · opcional en los 23 tramos. |
| Tienda | 1 mejora · todas al máximo (cuestan 3 800 cristales en total) · 1 000 cristales al banco en total. |

**Calibración medida en normal.**

- Cristales: la historia tiene 2 516, y cada enemigo vencido da +1.
- Enemigos: 301. Jefes: 18 de plataformas más 3 de la Calzada.
- Secretos: 2 jefes secretos (`pulpo_abismo`, `marciano`) y 3 zonas secretas (`aula_escolar`, `santuario`, `estacion`).
- Los 23 tramos tienen contrato con objetivo opcional.

**Dónde revisar `check()`, siempre fuera de práctica.**

- En `game.js`, una función `award()` después de `foeKilled`, `item`, `secretFound`, `activateCheckpoint` (no
  silencioso) y `catCommand`. Emite `emit('achievement', { a })` y hace `persist()` si desbloqueó algo.
- En `finishVictory`, **no emitir eventos sueltos**: el panel de resultado llama `clearOverlays()` y los avisos no se
  verían. Pasar la lista en el evento `victory` (`achievements: [...]`) y mostrarla en `showVictory`.
- En `main.js`:
  - Después de comprar en la tienda (`buy`).
  - En los sucesos de la Calzada.
  - En la victoria de la Calzada: la lista va a `showChaseResult`.
  - Al arrancar (`boot`): desbloquear en silencio lo que ya se cumplía con la partida vieja, mostrar un solo aviso
    («🏆 N LOGROS DESBLOQUEADOS CON TU PROGRESO») y guardar.

### Avisos de logro en juego

- Reutilizar la tarjeta `#card` con su cola (`enqueue`). Así nunca se encima con el letrero del tramo ni con la tarjeta
  de objeto.
- Función nueva `ui.achievement(a)` que muestra:
  - Etiqueta «🏆 LOGRO DESBLOQUEADO».
  - Título `icono + nombre`.
  - Texto `a.text`.
- Agregarle la clase `ach` a `#card` (dorado) y quitarla en `itemCardNow`. Sonido: `audio.sfx('key')` o `'item'`.

### Panel LOGROS / PROGRESO

- Botón nuevo en el pie del menú (`.menuFoot`), por ejemplo «🏆 LOGROS», junto a «🛒 MEJORAS».
  - En vertical, el pie ya tiene una fila de 3 más «MEJORAS» abajo; agregar el botón a esa segunda fila.
  - Revisar 844×390: el menú está justo.
- Panel nuevo `progressPanel`:
  - Agregarlo a `panels` (ui.js, línea ~12), a `PRIMARY` y a `BACK` (`progressBack`).
  - Contenido:
    - «COMPLETADO n %» con barra y el desglose de `completion().parts`.
    - Estadísticas: tiempo jugado, misiones x/6, llaves x/6, zonas x/3, enemigos, jefes, cristales al banco, caídas,
      llegadas (`wins` + `chase.wins`), mejor calificación de cada mundo y el récord.
    - Rejilla de los 26 logros: los bloqueados en gris con su descripción y su avance («12 / 20»).
  - Tiene que verse bien a 1280×720, 844×390 y 390×844, con texto normal y grande.
  - Probar con la cruceta del mando (`padNav`) y con el teclado (ENTER/ESC).

### Créditos

- Panel `credits` (rodillo que sube solo; se puede saltar).
  - Se abre con un botón «CRÉDITOS» (en el panel de logros o en el pie del menú).
  - Sale al terminar la última misión: en `showVictory`, si `e.lastMission`, antes de la escena post-créditos.
    Por ejemplo, un botón principal «▶ CRÉDITOS» que al terminar ofrece la escena post-créditos si `e.postCredits`.
- **Solo datos comprobables del repositorio. No inventar nombres.**
  - Reparto: Sofía, Luna y Morita, Papito Estoker, Doña Tóxica, el Maestro Enojón, la Señora de la Cuchara,
    Los Zopilotes, el Dueño del Perro, Poseidón, el Emperador Marciano y los demás jefes de `BOSS_CINEMATICS`.
  - Mundos y tramos (`ST.CHAPTERS`).
  - Música: «Chinos de Seda» (aportada por el autor; mundo marino).
  - Arte aportado por el autor: la Sofía cúbica, la hoja de Sofía en la moto azul, la hoja de 30 poses de Doña Tóxica
    y el guion de la Toxifamilia («ARCHIVO 01»).
  - Cierre: «GRACIAS POR JUGAR».
- **Nombres de las personas:** dejar `CONFIG.credits` con campos vacíos y omitir las líneas vacías.
  - No usar el nombre ni el correo del usuario.
  - No acreditar a la IA sin que el usuario lo pida.
  - Preguntarle qué nombres y roles quiere.

## Pasos que faltan (en orden)

1. `game.js`:
   - Copia profunda en práctica.
   - Contadores con `Progress` y `G.run.hits`.
   - `award()` y `Progress.win` en `finishVictory`.
   - `achievements` en el evento `victory`.
   - Llamar `Progress.ensure(G.save)` en `createGame`.
2. `chase.js`: `hits` en `S.stats`, `difficulty` en `summary()`, y `win` + `gems` en `applyVictory`.
3. `ui.js`:
   - `paintMenu` / `paintStart`: continuar, marca `.here`, «HISTORIA COMPLETA».
   - Preselección al arrancar.
   - `ui.achievement`.
   - Logros nuevos en `showVictory` y `showChaseResult`.
   - Panel de progreso, créditos y `PRIMARY` / `BACK`.
4. `main.js`:
   - Contar el tiempo de la Calzada y `chaseEvent`.
   - `check` después de comprar, en la Calzada y al arrancar.
   - Guardar al volver al menú (`toMenu`) para no perder contadores.
   - El caso `'achievement'` en `handleEvents`.
5. HTML y CSS: botones y paneles nuevos, `#card.ach`, rodillo de créditos y `bigText`.
6. Pruebas nuevas, en Node:
   - Continuar: después de una parada y de una victoria.
   - Práctica: no toca el guardado, incluidas las medallas (prueba de la fuga).
   - Logros en la victoria (`victory.achievements`).
   - Contadores de `game.js` con partidas simuladas.
   - Calzada: `applyVictory` con `win` y `gems`.
7. QA en el navegador (`tools/qa/`):
   - Recorrido de interfaz a 3 tamaños, normal y con `BIG=1`.
   - Los 23 tramos.
   - Teclado y mando, incluido el panel nuevo.
   - Una partida vieja simulada en `localStorage` para ver la migración y el aviso de logros.
8. Subir a 59.3.0:
   - `js/core/config.js`: `version` y `build`.
   - Todos los `?v=` que cambien en `Se_Me_Fue_El_Camion.html`. Agregar `<script src="js/core/progress.js?v=59.3.0">`
     después de `upgrades.js`.
   - `sw.js`: subir `CACHE` a `'59.3.0'`, agregar `js/core/progress.js?v=59.3.0` a `CODE` y actualizar cada `?v=`
     igual que el HTML. `tests/web_delivery.test.js` lo comprueba.
   - Pines de versión en las pruebas: `v58_8_21_visual` (release_visual.css, render.js y ui.js en 59.2.0) y
     `parafalls_cinematic` (main.js en 59.2.0).
9. Documentación:
   - Sección V59.3.0 en `CHANGELOG_V59.md`, incluida la fuga de práctica corregida y la honestidad sobre la migración
     de partidas viejas.
   - «Novedades V59.3.0» en `README.md`.
   - Encabezado de `LEEME.txt`.
   - El LEEME que arma `tools/empaquetar.sh`, si cambian los controles.
10. Entrega:
    - Commit con los trailers. Llevar esta rama a `release/v59` (fast-forward o merge sin reescribir) y luego
      fast-forward de `main`.
    - Revisar que pase la CI de GitHub (`.github/workflows/qa-game.yml`).
    - **Un solo ZIP:**
      `git archive --format=zip --prefix=SE_ME_FUE_EL_CAMION_V59_3_0/ -o <scratchpad>/SE_ME_FUE_EL_CAMION_V59_3_0.zip <commit>`,
      enviado con SendUserFile.

## Reglas del proyecto (no romper)

- Commits como Claude: `git -c user.name="Claude" -c user.email="noreply@anthropic.com" commit -F <archivo>`.
  - El mensaje termina con los trailers que indique la sesión (Co-Authored-By y Claude-Session).
  - Sin identificadores de modelo.
- Nunca reescribir la historia ni hacer force-push.
- No abrir PRs si no lo piden.
- Privacidad: no poner el correo ni el nombre personal del usuario en el juego, los commits ni en servicios externos.
- `js/core` es lógica pura, probada en Node. `js/app` tiene DOM, dibujo y audio.
- Cada `?v=` del HTML debe coincidir con la precarga de `sw.js`, y las listas de `sw.js` solo pueden nombrar archivos
  que existen.
- El usuario pide ser muy meticuloso y muy escéptico, pero verdadero: medir y comprobar antes de afirmar.

## Preguntas pendientes para el usuario

1. ¿Qué nombres y roles van en los créditos (creador, voces, familia, quien probó el juego…)?
2. ¿Usar `assets/audio/guadalajara_aventura_v24.mp3` como música de Guadalajara? Hoy no la usa nada y está fuera de la
   precarga y del paquete (`tools/assets_retirados.txt`).

## Scripts de QA (`tools/qa/`)

Todos sirven el juego desde el disco con Playwright (`http://camion.local/…?qa=1&manual=1`) y usan `window.CAMION_QA`.
La raíz es el repositorio (o `ROOT=`).

- `node tools/qa/tour_interfaz.js <carpeta> <AnchoxAlto> [pantalla1,pantalla2]`
  - Recorre la interfaz completa: menú, opciones, tienda, guía, el HUD de cada mundo, pausa, resultados, Calzada,
    jefe y capítulo.
  - Mide recortes, desbordes, botones chicos o tapados y paneles que se desplazan.
  - Con `BIG=1` activa el texto grande.
- `node tools/qa/qa_23_tramos.js <carpeta>`: entra a los 23 tramos y reporta errores y archivos faltantes.
- `node tools/qa/qa_teclado.js`: ENTER, ESC y ESPACIO en el menú, la pausa y los resultados.
- `node tools/qa/qa_mando.js`: mando simulado (navigator.getGamepads) en el juego y en los paneles.
- `node tools/qa/qa_mando_menu.js [AnchoxAlto] [captura.png]`: a dónde va el foco con la cruceta en el menú.
