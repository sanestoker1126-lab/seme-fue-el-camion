// V59.4 · El 2.5D de La Escuela en los demás mundos (solo render): cámara viva, luz y bruma por mundo, primer plano
// con piezas de cada paisaje y sombras solo donde la lámina permite detectar pared. La cámara se prueba ejecutando el
// código real de render.js (mismo bloque que tests/escuela_25d.test.js).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'app', 'render.js'), 'utf8');

function bloque() {
  const a = src.indexOf('  const REDUCED = '), b = src.indexOf('  // Mapa grueso pared/cielo');
  assert.ok(a > 0 && b > a);
  const root = { matchMedia: () => ({ matches: false }) };
  const hash = (x, y) => (((x * 73856093) ^ (y * 19349663)) >>> 0) % 997;
  return new Function('root', 'hash', 'ropt', 'NS', 'wallAt', src.slice(a, b) + '\nreturn { cam25, school25, world25, theme25, DEPTH25 };')(
    root, hash, { shake: 1 }, { CONFIG: { phys: { move: 365 } } }, () => 1);
}
const juego = (missionId, over = {}) => Object.assign({ state: 'playing', room: null, missionId,
  world: { schoolMission: missionId === 'escuela', foes: [] },
  P: { x: 0, y: 0, vx: 0, vy: 0, ground: {}, state: 'idle', face: 1 } }, over);

test('el 2.5D genérico va en Guadalajara, el submarino, el espacio y las cascadas; la escuela sigue con el suyo', () => {
  const K = bloque();
  for (const id of ['guadalajara', 'submarino', 'espacial', 'parafalls']) {
    assert.strictEqual(K.world25(juego(id)), true, id);
    assert.strictEqual(K.school25(juego(id)), false, id);
  }
  assert.strictEqual(K.theme25(juego('parafalls')), 'cascadas');
  assert.strictEqual(K.world25(juego('escuela')), false, 'la escuela usa school25');
  assert.strictEqual(K.school25(juego('escuela')), true);
  assert.strictEqual(K.world25(juego('guadalajara', { state: 'menu' })), false, 'nunca en el menú');
  assert.strictEqual(K.world25(juego('calzada')), false, 'La Calzada tiene su propio motor');
});

test('la misma cámara: quieta se acerca (≤ 4 %) y con un jefe cerca no', () => {
  const K = bloque(), G = juego('espacial');
  let t = 0, C;
  for (let i = 0; i < 270; i++) { t += 1 / 60; C = K.cam25(G, t); }
  assert.ok(C.z > 1.03 && C.z <= 1.04 + 1e-9, 'acercamiento: ' + C.z);
  const G2 = juego('submarino'); G2.world.foes.push({ isBoss: true, dead: false, x: 200, y: 0 });
  for (let i = 0; i < 270; i++) { t += 1 / 60; C = K.cam25(G2, t); }
  assert.ok(C.z < 1.001, 'Poseidón cerca: plano abierto');
});

test('cada mundo trae su luz y sus piezas cercanas; la isla del submarino no lleva coral', () => {
  const { DEPTH25 } = bloque();
  assert.deepStrictEqual(Object.keys(DEPTH25).sort(), ['cascadas', 'espacial', 'guadalajara', 'submarino']);
  const kinds = src.match(/const NEAR_KIND = \{([\s\S]*?)\};/)[1];
  for (const [id, D] of Object.entries(DEPTH25)) {
    const sum = D.near.reduce((a, [, w]) => a + w, 0);
    assert.ok(Math.abs(sum - 1) < 1e-9, id + ': pesos suman 1');
    for (const [k] of D.near.concat(...Object.values(D.nearAt || {}))) {
      assert.match(kinds, new RegExp(`\\b${k}: \\[`), `${id}: pieza ${k} con forma de entrar`);
      assert.ok(k === 'follaje' || k === 'helecho' || new RegExp(`kind === '${k}'`).test(src), `${id}: dibujo de ${k}`);
    }
  }
  assert.deepStrictEqual(DEPTH25.submarino.nearAt[0], [['helecho', 1]], 'la isla está sobre el agua');
  assert.strictEqual(DEPTH25.submarino.noRoll, true, 'bajo el agua la cámara no se inclina (la luz del mar va por filas)');
  assert.strictEqual(DEPTH25.espacial.rays, null, 'en el espacio no hay rayos de sol');
  assert.ok(DEPTH25.cascadas.mist > 0, 'rocío de las cascadas');
});

test('el cuadro: fondo y primer plano en los mundos, modo ligero sin capa de luz y sombras solo con pared detectable', () => {
  assert.match(src, /const s25 = school25\(G\), w25 = !s25 && world25\(G\), C25 = s25 \|\| w25 \? cam25\(G, T\) : null;/);
  assert.match(src, /if \(w25 && DEPTH25\[theme25\(G\)\]\.noRoll\) roll = 0;/);
  assert.match(src, /if \(w25 && !G\.room\) drawWorldDepth25\(G, V, T\);/);
  assert.match(src, /if \(w25 && !G\.room\) drawSchoolNear\(G, V, T\);/);
  assert.match(src, /if \(!D \|\| !sc \|\| qScale < 0\.8\) return;   \/\/ modo ligero/);
  assert.match(src, /if \(!G\.world\.schoolMission && \(G\.room \|\| theme25\(G\) !== 'cascadas'\)\) return null;/);
  assert.match(src, /if \(A\.flip\) u = 1 - u;/, 'la pared de una lámina espejada también se espeja');
  assert.match(src, /if \(D && \(!D\.dust \|\| \(sc && night25\(G, sc\)\)\)\) return;/, 'sin polvo bajo el agua ni de noche');
});
