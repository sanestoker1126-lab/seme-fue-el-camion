// V60 · Fluidez: el dibujo se interpola entre los dos últimos pasos de la simulación (js/core/interp.js).
// Se comprueba que (1) se dibuja en el punto intermedio y se devuelve el valor exacto, (2) el juego da el mismo resultado
// con y sin interpolar, (3) los teletransportes no se barren y (4) medido, el movimiento por cuadro queda parejo a
// 60 Hz con tirones, 90 Hz, 120 Hz y 144 Hz.
const test = require('node:test');
const assert = require('node:assert/strict');
const { load, miniWorld, input } = require('./helpers');
const N = load();
const DT = N.CONFIG.sim.fixedDt;

/** Math.random determinista durante fn (las partículas usan azar; así dos corridas son idénticas). */
function seeded(seed, fn) {
  const orig = Math.random; let s = seed >>> 0;
  Math.random = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
  try { return fn(); } finally { Math.random = orig; }
}
const play = (G, i) => input({ right: i % 240 < 170, left: i % 240 >= 200, jumpPressed: i % 37 === 0, jumpHeld: i % 37 < 12, dashPressed: i % 97 === 50 });

test('Punto intermedio y valor exacto de vuelta: Sofía, cámara, enemigos y partículas', () => {
  const G = N.Game.createGame({}); G.setView(1280, 720);
  G.newRun({ mission: 1, difficulty: 'normal', seed: 3 });
  for (let i = 0; i < 90; i++) G.step(DT, play(G, i));
  const I = N.Interp.createInterp();
  I.captureGame(G);
  const before = { x: G.P.x, y: G.P.y, cx: G.cam.x, cy: G.cam.y, foes: G.world.foes.map((f) => [f.x, f.y]) };
  G.step(DT, input({ right: true }));
  const after = { x: G.P.x, y: G.P.y, cx: G.cam.x, cy: G.cam.y, foes: G.world.foes.map((f) => [f.x, f.y]) };
  assert.notEqual(after.x, before.x, 'Sofía se movió en el paso');
  assert.ok(I.applyGame(G, 0.25));
  assert.ok(Math.abs(G.P.x - (before.x + (after.x - before.x) * 0.25)) < 1e-9);
  assert.ok(Math.abs(G.cam.y - (before.cy + (after.cy - before.cy) * 0.25)) < 1e-9);
  G.world.foes.forEach((f, i) => {
    const [x0] = before.foes[i], [x1] = after.foes[i];
    if (Math.abs(x1 - x0) <= N.Interp.SNAP.x) assert.ok(Math.abs(f.x - (x0 + (x1 - x0) * 0.25)) < 1e-9, 'enemigo ' + f.id);
  });
  I.restore();
  assert.equal(G.P.x, after.x); assert.equal(G.P.y, after.y);
  assert.equal(G.cam.x, after.cx); assert.equal(G.cam.y, after.cy);
  G.world.foes.forEach((f, i) => { assert.equal(f.x, after.foes[i][0]); assert.equal(f.y, after.foes[i][1]); });
  // alfa = 1 es el paso actual: no hay nada que mover.
  assert.equal(I.applyGame(G, 1), false);
  // Con otro mundo (partida nueva) lo guardado ya no aplica.
  G.newRun({ mission: 1, difficulty: 'normal', seed: 3 });
  assert.equal(I.applyGame(G, 0.5), false);
});

test('La simulación no cambia: mismas posiciones, puntos y vidas con y sin interpolar', () => {
  const runOnce = (withInterp) => seeded(77, () => {
    const G = N.Game.createGame({ assist: { contracts: true } }); G.setView(844, 390);
    G.newRun({ mission: 1, difficulty: 'normal', seed: 5 });
    const I = N.Interp.createInterp();
    for (let i = 0; i < 1500; i++) {
      if (withInterp) I.captureGame(G);
      G.step(DT, play(G, i));
      G.drainEvents();
      if (withInterp && I.applyGame(G, (i % 7) / 7)) I.restore();   // como si se dibujara a mitad de paso
    }
    return JSON.stringify({ P: [G.P.x, G.P.y, G.P.vx, G.P.vy], cam: [G.cam.x, G.cam.y], run: [G.run.score, G.run.gems, G.run.lives, G.run.kills, G.tramo],
      foes: G.world.foes.map((f) => [f.x, f.y, f.dead ? 1 : 0, f.hp]), fx: G.fx.map((f) => [f.x, f.y]) });
  });
  assert.equal(runOnce(true), runOnce(false));
});

test('Teletransporte (reaparecer, puerta): se dibuja donde está, sin barrido', () => {
  const G = N.Game.createGame({}); G.setView(1280, 720);
  G.newRun({ mission: 1, difficulty: 'normal', seed: 3 });
  G.step(DT, input());
  const I = N.Interp.createInterp();
  I.captureGame(G);
  G.P.x += 900; G.P.y += 600;   // como lo hace rescue() o una puerta
  const x = G.P.x, y = G.P.y;
  I.applyGame(G, 0.5);
  assert.equal(G.P.x, x); assert.equal(G.P.y, y);
  I.restore();
  I.reset();
  assert.equal(I.applyGame(G, 0.5), false, 'después de reset no queda nada guardado');
});

test('La Calzada: moto, tráfico y cámara en el punto intermedio; valores exactos de vuelta', () => {
  const S = N.Chase.createChase({ difficulty: 'normal', seed: 6 });
  S.newRun({ section: 0 });
  for (let i = 0; i < 120; i++) S.step(DT, { right: true });
  const I = N.Interp.createInterp();
  I.captureChase(S);
  const x0 = S.P.x, c0 = S.cam.x;
  S.step(DT, { right: true });
  const x1 = S.P.x, c1 = S.cam.x;
  assert.ok(x1 > x0);
  assert.ok(I.applyChase(S, 0.5));
  assert.ok(Math.abs(S.P.x - (x0 + x1) / 2) < 1e-9);
  assert.ok(Math.abs(S.cam.x - (c0 + c1) / 2) < 1e-9);
  I.restore();
  assert.equal(S.P.x, x1); assert.equal(S.cam.x, c1);
});

/* Medición: Sofía corre sobre un piso largo y se dibuja con cuadros de pantalla a distintas tasas. Se compara cuánto
   avanza en pantalla en cada cuadro contra lo que debería avanzar (velocidad × duración del cuadro). */
function measure(hz, jitterMs, withInterp) {
  const W = miniWorld({ platforms: [{ x1: -100, x2: 200000, y: 400 }] });
  const P = N.Physics.createPlayer(0, 400 - 31);
  P.ground = W.platforms[0];
  const G = { world: W, P, cam: { x: 0, y: 0 }, fx: [] };
  const I = N.Interp.createInterp();
  let acc = 0, s = 12345;
  const rnd = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
  const shown = [], dts = [];
  for (let f = 0; f < 900; f++) {
    const real = 1 / hz + (jitterMs ? (rnd() - 0.5) * 2 * jitterMs / 1000 : 0);
    acc += real;
    const steps = Math.min(5, Math.floor(acc / DT));
    for (let i = 0; i < steps; i++) {
      if (i === steps - 1) I.captureGame(G);
      W.t += DT; N.Physics.updatePlatforms(W, W.t, DT);
      N.Physics.stepPlayer(P, W, input({ right: true }), DT, []);
      acc -= DT;
    }
    if (steps === 5) acc = 0;
    const on = withInterp && I.applyGame(G, acc / DT);
    shown.push(P.x); dts.push(real);
    if (on) I.restore();
  }
  // Velocidad de crucero ya alcanzada: se miden los últimos 600 cuadros.
  const v = P.vx; let err = 0, n = 0, repeats = 0;
  for (let i = 300; i < shown.length; i++) {
    const d = shown[i] - shown[i - 1], want = v * dts[i];
    err += (d - want) * (d - want); n++;
    if (d === 0) repeats++;
  }
  return { rms: Math.sqrt(err / n), rel: Math.sqrt(err / n) / (v / hz), repeats, v };
}

test('Medido: el avance por cuadro queda parejo a 60 Hz con tirones, 90, 120 y 144 Hz', () => {
  const rows = [];
  for (const [hz, jit] of [[60, 1.5], [90, 0], [120, 0.3], [144, 0]]) {
    const a = measure(hz, jit, false), b = measure(hz, jit, true);
    rows.push({ hz, jit, antes: +a.rel.toFixed(3), ahora: +b.rel.toFixed(4), repetidos: [a.repeats, b.repeats] });
    // Antes: errores del tamaño de un paso entero (cuadros repetidos o con doble paso). Ahora: casi nada.
    assert.ok(b.rel < a.rel / 8 || b.rel < 0.02, hz + ' Hz: ' + JSON.stringify(rows[rows.length - 1]));
    assert.ok(b.rel < 0.06, hz + ' Hz: error relativo ' + b.rel);
    assert.equal(b.repeats, 0, hz + ' Hz: ningún cuadro repite posición');
  }
  console.log('# avance por cuadro, error relativo (antes → ahora):', JSON.stringify(rows));
});
