// V58.8.41 · La Escuela en 2.5D: profundidad visual sin tocar el juego.
// La cámara (acercamiento e inclinación) se prueba ejecutando su código real con un mundo mínimo; el resto (capas,
// sombras, primer plano y luz de los cuartos) se comprueba en el código de render.js.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'app', 'render.js'), 'utf8');

// Extrae el bloque de la cámara 2.5D y lo ejecuta con dependencias mínimas.
function camara({ reduced = false, shake = 1 } = {}) {
  const a = src.indexOf('  const REDUCED = '), b = src.indexOf('  // Mapa grueso pared/cielo');
  assert.ok(a > 0 && b > a, 'bloque de la cámara 2.5D');
  const code = src.slice(a, b);
  const root = { matchMedia: () => ({ matches: reduced }) };
  const hash = (x, y) => (((x * 73856093) ^ (y * 19349663)) >>> 0) % 997;
  const NS = { CONFIG: { phys: { move: 365 } } };
  const ropt = { shake };
  return new Function('root', 'hash', 'ropt', 'NS', 'wallAt', code + '\nreturn { cam25, CAM25, school25 };')(root, hash, ropt, NS, () => 1);
}
const mundo = (over = {}) => ({
  state: 'playing', room: null,
  world: { schoolMission: true, foes: [] },
  P: Object.assign({ x: 0, y: 0, vx: 0, vy: 0, ground: {}, state: 'idle', face: 1 }, over)
});
const correr = (K, G, desde, segundos, cada) => {
  let t = desde, C;
  for (let i = 0; i < Math.round(segundos * 60); i++) { t += 1 / 60; if (cada) cada(G, i); C = K.cam25(G, t); }
  return { t, C };
};

test('solo en La Escuela y nunca en el menú', () => {
  const K = camara();
  assert.strictEqual(K.school25(mundo()), true);
  assert.strictEqual(K.school25(Object.assign(mundo(), { state: 'menu' })), false);
  const otro = mundo(); otro.world.schoolMission = false;
  assert.strictEqual(K.school25(otro), false);
});

test('quieta se acerca poco a poco (≤ 4 %) y al correr vuelve al plano abierto', () => {
  const K = camara(), G = mundo();
  K.cam25(G, 0);
  let { t, C } = correr(K, G, 0, 0.5);
  assert.ok(Math.abs(C.z - 1) < 1e-6, 'el primer medio segundo no se mueve');
  ({ t, C } = correr(K, G, t, 4));
  assert.ok(C.z > 1.03 && C.z <= 1.04 + 1e-9, 'acercamiento al quedarse quieta: ' + C.z);
  G.P.vx = 365; G.P.state = 'run';
  ({ t, C } = correr(K, G, t, 2));
  assert.ok(C.z < 1.002, 'corriendo vuelve a 1: ' + C.z);
});

test('con un jefe cerca no se acerca (hay que ver la pelea)', () => {
  const K = camara(), G = mundo();
  G.world.foes.push({ isBoss: true, dead: false, x: 300, y: 0 });
  K.cam25(G, 0);
  const { C } = correr(K, G, 0, 4);
  assert.ok(C.z < 1.001, 'jefe a 300 u: ' + C.z);
});

test('el dash inclina la cámara un instante (< 0,6°) y vuelve a quedar derecha', () => {
  const K = camara(), G = mundo({ face: -1 });
  K.cam25(G, 0);
  let t = 0, pico = 0;
  G.P.state = 'dash';
  ({ t } = correr(K, G, t, 0.5, () => { pico = Math.max(pico, Math.abs(K.CAM25.roll)); }));
  assert.ok(pico > 0.002 && pico < 0.0105, 'inclinación máxima en radianes: ' + pico);
  G.P.state = 'idle';
  const { C } = correr(K, G, t, 1.5);
  assert.strictEqual(C.roll, 0, 'se asienta en cero');
});

test('caída fuerte: empujón e inclinación al aterrizar; caída corta: nada', () => {
  const K = camara(), G = mundo();
  K.cam25(G, 0);
  G.P.ground = null; G.P.vy = 900; G.P.state = 'fall';
  let { t } = correr(K, G, 0, 0.3);
  G.P.ground = {}; G.P.vy = 0; G.P.state = 'land';
  ({ t } = correr(K, G, t, 0.1));
  assert.ok(K.CAM25.punch > 0.005 && Math.abs(K.CAM25.roll) > 0.001, 'aterrizaje duro');
  const K2 = camara(), G2 = mundo();
  K2.cam25(G2, 0);
  G2.P.ground = null; G2.P.vy = 300; G2.P.state = 'fall';
  let r = correr(K2, G2, 0, 0.3);
  G2.P.ground = {}; G2.P.vy = 0; G2.P.state = 'land';
  correr(K2, G2, r.t, 0.1);
  assert.strictEqual(K2.CAM25.roll, 0, 'caída corta sin inclinación');
});

test('«reducir movimiento» y SACUDIDA = NO apagan la inclinación y el empujón (reducir movimiento, también el acercamiento)', () => {
  for (const opts of [{ reduced: true }, { shake: 0 }]) {
    const K = camara(opts), G = mundo({ face: 1 });
    K.cam25(G, 0);
    let { t } = correr(K, G, 0, 4);
    G.P.state = 'dash';
    let pico = 0;
    correr(K, G, t, 0.5, () => { pico = Math.max(pico, Math.abs(K.CAM25.roll), K.CAM25.punch); });
    assert.strictEqual(pico, 0, JSON.stringify(opts) + ': sin inclinación ni empujón');
    if (opts.reduced) assert.ok(Math.abs(K.CAM25.z - 1) < 1e-9, 'sin acercamiento con reducir movimiento');
  }
});

test('se reinicia al cambiar de partida o si el reloj retrocede', () => {
  const K = camara(), G = mundo();
  K.cam25(G, 0);
  correr(K, G, 0, 4);
  assert.ok(K.CAM25.z > 1.03);
  K.cam25(mundo(), 0.1);
  assert.strictEqual(K.CAM25.z, 1, 'otra partida (otro G)');
  const G3 = mundo(); K.cam25(G3, 5); correr(K, G3, 5, 4); K.cam25(G3, 1);
  assert.strictEqual(K.CAM25.z, 1, 'reloj hacia atrás');
});

test('el cuadro: acercamiento ≥ 1 alrededor de Sofía, inclinación acotada y matriz para los efectos de pantalla', () => {
  assert.match(src, /const z = Math\.max\(C25\.z \+ C25\.punch, need\);/);
  assert.match(src, /if \(need > 1\.035\) \{ roll \*= 0\.035 \/ \(need - 1\); need = 1\.035; \}/);
  assert.match(src, /ox = Math\.round\(z \* ox \+ \(1 - z\) \* px\); oy = Math\.round\(z \* oy \+ \(1 - z\) \* py\);/);
  assert.match(src, /roll = qScale >= 0\.8 \? C25\.roll : 0;/, 'sin inclinación en modo ligero');
  assert.match(src, /const WM = ctx\.getTransform\(\);/);
  assert.match(src, /drawContractFx\(G, T, WM\);/);
  assert.match(src, /function drawContractFx\(G, T, M\) \{/);
  // El recorte V sigue siendo el de la cámara del juego (lo visible con z ≥ 1 cabe dentro).
  assert.match(src, /const V = \{ x1: G\.cam\.x - 40, x2: G\.cam\.x \+ v\.w \+ 40, y1: G\.cam\.y - 60, y2: G\.cam\.y \+ v\.h \+ 60 \};/);
});

test('sombras sobre la pared: pasada propia, se apaga en el cielo y no deja el modo encendido', () => {
  assert.match(src, /if \(C25 && qScale >= 0\.7 && !G\.P\.dead\) \{\s+SHADOW25 = shadowCfg\(G, C25\);/);
  assert.match(src, /SHADOW25 = null;\s+\}/);
  assert.match(src, /if \(SHADOW25\) return;   \/\/ V58\.8\.41: en la pasada de sombras, solo las siluetas/);
  assert.match(src, /if \(SH && \(robloxMode \|\| catId\.includes\('_'\)\)\) return;/);
  assert.match(src, /if \(SH\) return;\s+if \(outfit === 'astronauta'/, 'la sombra no dibuja los efectos de Sofía');
  assert.match(src, /m\[i\] = \(b > 200 && b >= r \+ 15\) \|\| \(r > 225 && g > 225 && b > 225 && b >= r\) \? 0 : 1;/, 'cielo azul o nube = sin pared');
});

test('capas: luz a media resolución, primer plano con huecos y la toma inicial limpia', () => {
  assert.match(src, /const w = Math\.max\(1, Math\.ceil\(cw \/ 2\)\), h = Math\.max\(1, Math\.ceil\(ch \/ 2\)\);/);
  assert.match(src, /ctx\.imageSmoothingEnabled = false;\s+ctx\.drawImage\(lightCv, 0, 0, w, h, 0, 0, w \* 2, h \* 2\); ctx\.restore\(\);/);
  assert.match(src, /blitLight\(rain \? 1 : 0\.8\);/, 'con sol solo se compone la parte de arriba (bruma y rayos)');
  assert.match(src, /if \(s25 && !G\.room\) drawSchoolDepth\(G, V, T\);/);
  assert.match(src, /if \(s25 && !G\.room\) drawSchoolNear\(G, V, T\);/);
  assert.match(src, /sc\.startY \+ \(sc\.index === 0 \? 720 : 320\)/, 'sin piezas cercanas sobre el letrero de la escuela');
  assert.match(src, /const keep = \[\[P\.x, P\.y - 6, 74\]\];/, 'hueco alrededor de Sofía');
  assert.match(src, /if \(holes\.length && it\.kind !== 'columna' && qScale >= 0\.8\) drawNearCut\(/);
  // Modo ligero (equipo lento): sin capa de luz (bruma, rayos, neblina) ni recortes; quedan cámara, cornisas y primer plano.
  assert.match(src, /if \(qScale >= 0\.8\) \{   \/\/ modo ligero/);
});

test('cuartos: luz por las ventanas medidas en el arte (1520×800)', () => {
  const m = src.match(/const ROOM_WINDOWS = (\{[^\n]+\});/);
  assert.ok(m, 'ventanas de los cuartos');
  const W = Function('return ' + m[1])();
  assert.deepStrictEqual(Object.keys(W).sort(), ['archivo', 'conserjeria', 'laboratorio']);
  for (const list of Object.values(W)) for (const [x1, y1, x2, y2] of list) {
    assert.ok(x1 >= 0 && x2 <= 1520 && y1 >= 0 && y2 <= 800 && x2 > x1 && y2 > y1);
  }
  assert.match(src, /drawSchoolFurniture\(r,V\);drawRoomLight\(r,T\);return;/);
});
