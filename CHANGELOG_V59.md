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
