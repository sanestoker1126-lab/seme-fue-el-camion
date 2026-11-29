// V58.8.30 · La Calzada se dibuja completa sin errores (contexto falso que, como el navegador, rechaza radios negativos)
// y las tablas de llantas que giran son coherentes con cada cuadro.
const test = require('node:test');
const assert = require('node:assert/strict');
const { load } = require('./helpers');
const NS = load();
const { chaseBot } = require('./chase_bot');

function fakeCanvas(W, H) {
  const grad = { addColorStop() {} };
  let alpha = 1;
  const calls = { ellipse: 0, arc: 0, drawImage: 0, clip: 0 };
  const ctx = new Proxy({}, {
    get(t, k) {
      if (k === 'calls') return calls;
      if (k === 'globalAlpha') return alpha;
      if (k === 'createLinearGradient' || k === 'createRadialGradient') return () => grad;
      if (k === 'measureText') return (s) => ({ width: String(s).length * 7 });
      if (k === 'getTransform') return () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 });
      if (k === 'ellipse') return (x, y, rx, ry) => { calls.ellipse++; if (!(rx >= 0 && ry >= 0)) throw new RangeError('IndexSizeError: radio negativo ' + rx + ',' + ry); };
      if (k === 'arc') return (x, y, r) => { calls.arc++; if (!(r >= 0)) throw new RangeError('IndexSizeError: radio negativo ' + r); };
      if (k === 'drawImage' || k === 'clip') return () => { calls[k]++; };
      if (k in t) return t[k];
      return () => {};
    },
    set(t, k, v) { if (k === 'globalAlpha') { alpha = v; if (!(v >= 0 && v <= 1.0001)) throw new RangeError('globalAlpha fuera de rango ' + v); } t[k] = v; return true; }
  });
  return { canvas: { width: W, height: H, clientWidth: W, clientHeight: H, getContext: () => ctx }, ctx };
}

test('La Calzada se dibuja de principio a fin (con jefes, saltos y final) sin errores de dibujo', () => {
  NS.Render = { image: () => ({}), ready: () => false };   // sin arte: se ejercitan caminos, efectos y HUD
  require('../js/app/chase_render.js');
  for (const [W, H] of [[1280, 720], [390, 844]]) {
    const { canvas, ctx } = fakeCanvas(W, H);
    NS.ChaseRender.init(canvas);
    const S = NS.Chase.createChase({ seed: 6, difficulty: 'normal' });
    S.newRun({ section: 0 });
    let T = 0, frames = 0;
    for (let i = 0; i < 60 * 60 * 6 && S.state !== 'won'; i++) {
      S.step(1 / 60, chaseBot(S)); S.drainEvents();
      if (S.state === 'lost') S.retry();
      T += 1 / 60;
      if (i % 2 === 0) { NS.ChaseRender.draw(S, T); frames++; }
    }
    assert.equal(S.state, 'won', 'el bot termina la Calzada');
    assert.ok(frames > 1000 && ctx.calls.ellipse > 1000, 'se dibujaron ' + frames + ' cuadros');
  }
});

test('llantas que giran: datos para cada cuadro, dentro del cuadro y del mismo tamaño en cada moto', () => {
  const { RIDER_WHEELS, MJEFE_WHEELS } = NS.ChaseRender.WHEELS;
  const pair = (W, name, rMin = 24, rMax = 46) => {
    assert.equal(W.length, 2, name);
    const [rear, front] = W;
    assert.ok(rear[0] < front[0], name + ': la trasera va a la izquierda');
    assert.ok(Math.abs(rear[2] - front[2]) <= 4, name + ': llantas del mismo tamaño');
    for (const w of W) assert.ok(w[2] >= rMin && w[2] <= rMax && w[0] - w[2] >= -3 && w[1] - w[2] >= 0, name + ': llanta dentro del cuadro');
  };
  // V58.8.42 · Sofía en la moto azul (hoja de 21 poses): llantas de cada pose de lado, dentro de su celda.
  const SM = NS.ChaseRender.SOFIA_MOTO, [CW, CH] = SM.cell, [aw, ah] = webpSize(SM.src);
  assert.equal(SM.frames.length, 21);
  assert.equal(SM.wheels.length, 21);
  SM.frames.forEach(([x, y], i) => assert.ok(x >= 0 && y >= 0 && x + CW <= aw && y + CH <= ah, 'pose ' + i + ' dentro de la hoja'));
  const ground = [1, 2, 3, 4, 6, 7, 8, 9, 16, 17, 19], bases = [];
  SM.wheels.forEach((W, i) => {
    if (!W) { assert.ok([10, 11, 12, 15, 20].includes(i), 'sin llantas solo de frente, con humo o en el choque: ' + i); return; }
    pair(W, 'sofía ' + i, 16, 28);
    for (const w of W) {
      const [cx, cy, r, a1, a2, per] = w;
      assert.ok(cx + r <= CW + 3 && cy + r <= CH + 3, 'sofía ' + i + ': llanta dentro de la celda');
      assert.ok(a1 >= 0 && a2 <= 180 && a2 - a1 >= per && per >= 30 && per <= 95, 'sofía ' + i + ': rayos plausibles');
    }
    if (ground.includes(i)) {
      bases.push(W[1][0] - W[0][0]);
      // apoyada en el suelo: el punto medio entre llantas cae en el ancla (no brinca al cambiar de pose)
      assert.ok(Math.abs((W[0][0] + W[1][0]) / 2 - SM.anchor[0]) <= 1.5, 'sofía ' + i + ': centrada entre las llantas');
      assert.ok(Math.abs(Math.max(W[0][1] + W[0][2], W[1][1] + W[1][2]) - SM.anchor[1]) <= 1.5, 'sofía ' + i + ': llantas sobre el suelo');
    }
  });
  assert.ok(Math.max(...bases) - Math.min(...bases) <= 12, 'sofía: distancia entre ejes estable ' + Math.min(...bases) + '–' + Math.max(...bases));
  for (const rider of ['nino', 'maestro']) {
    for (const row of '1234') for (const col of '123') pair(RIDER_WHEELS[rider][row + col], rider + row + col);
    // Anclar por las llantas quita el corrimiento entre cuadros: los puntos de apoyo quedan a la misma distancia.
    const bases = Object.values(RIDER_WHEELS[rider]).map((W) => W[1][0] - W[0][0]);
    assert.ok(Math.max(...bases) - Math.min(...bases) <= 16, rider + ': distancia entre ejes estable');
  }
  assert.equal(MJEFE_WHEELS.length, 20);
  MJEFE_WHEELS.forEach((W, i) => { if (i < 18) pair(W, 'maestro jefe ' + i); else assert.equal(W, null); });
});

// V58.8.37 · La Señora de la Cuchara (scooter rosa): 20 cuadros dentro de su hoja y llantas coherentes con cada uno.
function webpSize(file) {
  const b = require('fs').readFileSync(require('path').join(__dirname, '..', file));
  assert.equal(b.toString('ascii', 0, 4) + b.toString('ascii', 8, 12), 'RIFFWEBP', file + ' es WEBP');
  const chunk = b.toString('ascii', 12, 16);
  if (chunk === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
  if (chunk === 'VP8L') { const v = b.readUInt32LE(21); return [1 + (v & 0x3fff), 1 + ((v >> 14) & 0x3fff)]; }
  return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
}
test('la Señora de la Cuchara: cuadros dentro de su hoja y llantas del scooter coherentes', () => {
  const { SENORA_WHEELS } = NS.ChaseRender.WHEELS, A = NS.ChaseRender.SENORA;
  const [w, h] = webpSize(A.src);
  assert.equal(A.frames.length, 20);
  A.frames.forEach((f, i) => assert.ok(f[0] >= 0 && f[1] >= 0 && f[0] + f[2] <= w && f[1] + f[3] <= h, 'cuadro ' + i + ' dentro de la hoja'));
  assert.equal(A.ride, A.frames[0][2], 'ancho de referencia = cuadro de manejo');
  assert.equal(SENORA_WHEELS.length, 20);
  const bases = [];
  SENORA_WHEELS.forEach((W, i) => {
    if (i === 19) { assert.equal(W, null, 'el choque no apoya en llantas'); return; }
    const [rear, front] = W, fr = A.frames[i];
    assert.ok(rear[0] < front[0] && Math.abs(rear[2] - front[2]) <= 2, 'cuadro ' + i + ': trasera a la izquierda y del mismo tamaño');
    for (const q of W) assert.ok(q[2] >= 20 && q[2] <= 30 && q[0] - q[2] >= -3 && q[0] + q[2] <= fr[2] + 3 && q[1] + q[2] <= fr[3] + 3, 'cuadro ' + i + ': llanta dentro del cuadro');
    bases.push(front[0] - rear[0]);
  });
  assert.ok(Math.max(...bases) - Math.min(...bases) <= 22, 'distancia entre ejes estable: ' + Math.min(...bases) + '–' + Math.max(...bases));
  assert.equal(SENORA_WHEELS[15][0][3], 0, 'en el aterrizaje la trasera (tapada por el polvo) no dibuja giro');
});

// V58.8.42 · Qué pose de Sofía va en cada momento de la persecución.
test('Sofía en la moto: la pose sigue al estado (arranque, manejo, nitro, golpe, aire y choque)', () => {
  const SM = NS.ChaseRender.SOFIA_MOTO, pose = NS.ChaseRender.sofiaPose, TU = NS.Chase.TUNE;
  const P = (o = {}) => Object.assign({ v: TU.cruise, hurtT: 0, ramT: 0, wobbleT: 0, air: false, boostT: 0, tilt: 0, vz: 0 }, o);
  const S = (o = {}) => Object.assign({ state: 'playing', t: 5, finale: null }, o);
  assert.equal(pose(S({ t: 0.3 }), P(), 1), SM.burnout, 'arranca quemando llanta');
  assert.ok(SM.ride.includes(pose(S(), P(), 1.23)), 'manejo normal');
  assert.ok(SM.fast.includes(pose(S(), P({ v: TU.vMax }), 2)), 'a toda velocidad, llantas barridas');
  assert.equal(pose(S(), P({ boostT: TU.boostTime - 0.05 }), 1), SM.wheelie[0], 'el nitro arranca en caballito');
  assert.ok(SM.boost.includes(pose(S(), P({ boostT: 0.6 }), 1)), 'con nitro, barrido fuerte');
  assert.equal(pose(S(), P({ air: true }), 1), SM.air);
  assert.equal(pose(S(), P({ hurtT: 0.44 }), 1), SM.impact, 'golpe con chispas');
  assert.equal(pose(S(), P({ hurtT: 0.1 }), 1), SM.hurt, 'después, cara de dolor');
  assert.ok(SM.wobble.includes(pose(S(), P({ wobbleT: 0.5 }), 1)));
  assert.equal(pose(S(), P({ tilt: 0.12 }), 1), SM.turnDown, 'gira hacia el carril de abajo');
  assert.equal(pose(S({ state: 'lost' }), P(), 1), SM.crash, 'al perder, la moto se cae');
  assert.equal(pose(S({ state: 'finale', finale: { splash: false } }), P({ air: true }), 1), SM.wheelie[1], 'gran salto en caballito');
});
