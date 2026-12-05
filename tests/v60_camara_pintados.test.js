// V60.1 · En los mundos pintados de una pieza (mar, Luna, Parafalls) la cámara no pasa de los muros ni del borde de
// la lámina, igual que en la escuela (school_pro.test.js). Antes se asomaba 50 u más allá y se veía el muro: una franja
// oscura lisa de 64–77 px a 1280 × 720 al empezar casi todos sus tramos. Si la vista es más ancha que el mundo
// (Parafalls con el teléfono acostado), la cámara queda centrada y el dibujo rellena los lados (render.js · mirrorSides).
const test = require('node:test');
const assert = require('node:assert/strict');
const { load } = require('./helpers');
const N = load();

const SIZES = [[1280, 720], [844, 390], [390, 844], [1920, 1080]];

test('mar, Luna y Parafalls: la cámara se queda entre los muros y dentro de la lámina en los dos extremos', () => {
  let checked = 0, centered = 0;
  for (const mi of [2, 3, 4]) {
    for (let t = 0; t < N.LEVELS.MISSIONS[mi].levels.length; t++) {
      const G = N.Game.createGame({}); G.setView(1280, 720);
      G.newRun({ mission: mi, startTramo: t, difficulty: 'normal', seed: 3 });
      const W = G.world, B = W.bounds;
      assert.ok(W.scenes.every((S) => S.map && S.map.worldArt), `misión ${mi}: mundo pintado`);
      let lo = B.x1, hi = B.x2;
      for (const S of W.scenes) {
        const A = S.map.worldArt, k = S.scale * A.px, l = S.x0 - (A.x0 || 0) * k;
        lo = Math.max(lo, l); hi = Math.min(hi, l + A.width * k);
      }
      for (const [w, h] of SIZES) {
        G.setView(w, h);
        const v = G.view;
        for (const x of [B.x1 + 1, B.x2 - 1]) {
          Object.assign(G.P, { x, vx: 0 });
          G.updateCamera(0, true);
          const where = `misión ${mi}, tramo ${t + 1}, ${w}×${h}, Sofía en x=${Math.round(x)}`;
          if (hi - lo <= v.w) {
            assert.ok(Math.abs(G.cam.x + v.w / 2 - (lo + hi) / 2) < 0.01, `${where}: centrada`);
            centered++;
          } else {
            assert.ok(G.cam.x >= lo - 0.01, `${where}: asoma por la izquierda (${G.cam.x} < ${lo})`);
            assert.ok(G.cam.x + v.w <= hi + 0.01, `${where}: asoma por la derecha (${G.cam.x + v.w} > ${hi})`);
          }
          checked++;
        }
      }
    }
  }
  assert.equal(checked, 7 * SIZES.length * 2);
  assert.ok(centered > 0, 'Parafalls con el teléfono acostado es más angosto que la vista: queda centrada');
});

test('los demás mundos conservan el margen de 50 u de la cámara (Guadalajara)', () => {
  const G = N.Game.createGame({}); G.setView(1280, 720);
  G.newRun({ mission: 1, startTramo: 0, difficulty: 'normal', seed: 3 });
  const B = G.world.bounds;
  Object.assign(G.P, { x: B.x1 + 1, vx: 0 });
  G.updateCamera(0, true);
  assert.ok(Math.abs(G.cam.x - (B.x1 - 50)) < 0.01, `cámara en ${G.cam.x}, esperado ${B.x1 - 50}`);
});

// V60.1 (segunda parte), solo dibujo. Ver render.js · drawSolids y drawTopCap.
const fs = require('node:fs'), path = require('node:path');
const RSRC = fs.readFileSync(path.join(__dirname, '..', 'js', 'app', 'render.js'), 'utf8');

test('Guadalajara: el muro ya no se pinta como losa lisa fuera de los cuartos (sombra sobre el fondo)', () => {
  // Medido en capturas a 1280 × 720: antes, 77 px de losa en los dos extremos de los 13 tramos.
  assert.match(RSRC, /if \(!G\.room\) \{ if \(s\.side < 0\) edgeShade\(G, s\.x2, Infinity, y1, y2, V, WALL_SHADE\); else edgeShade\(G, -Infinity, s\.x1, y1, y2, V, WALL_SHADE\); continue; \}\s+fillRect\(x1, y1, x2 - x1, y2 - y1, '#0c151d'\);/);
  assert.match(RSRC, /const WALL_SHADE = 50;/);
});

test('Parafalls: cielo arriba de la primera lámina, pintado después de las capas de ambiente', () => {
  assert.match(RSRC, /clouds: true,[^\n]*\n\s+topCap: true/);
  const fx = RSRC.indexOf('if (lx) blitLightRows(yy1, yy2);'), cap = RSRC.indexOf('drawTopCap(G, sc, cfg, V);');
  assert.ok(fx > 0 && cap > fx, 'drawTopCap va después de las capas de ambiente (si no, queda el escalón contra el dibujo)');
  // La fila del perfil se estira sin suavizado: con él, el borde de abajo quedaba con alfa ~0,8.
  assert.match(RSRC, /x\.imageSmoothingEnabled = false;\s+x\.drawImage\(c, 0, 0, TOP_COLS, 1, 0, 0, TOP_COLS, TOP_ROWS\);/);
});
