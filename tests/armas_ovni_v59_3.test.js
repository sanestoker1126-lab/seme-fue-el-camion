// V59.3 · La espada de energía y el arma láser se encuentran y se recogen en la Luna; el OVNI dispara con aviso.
const test = require('node:test');
const assert = require('node:assert/strict');
const { load, input } = require('./helpers');
const NS = load();

function luna() {
  const G = NS.Game.createGame({ onSave: () => {} });
  G.setView(390, 844);
  G.newRun({ mission: 3, practice: true });   // MISSIONS[3] = el espacio
  return G;
}
const steps = (G, n, inp = input()) => { for (let i = 0; i < n; i++) G.step(1 / 60, typeof inp === 'function' ? inp(i) : inp); };
const standOn = (G, x, footY, plat) => { const P = G.P; P.x = x; P.y = footY - P.h / 2; P.vx = P.vy = 0; P.ground = plat || null; P.airTopFoot = footY; };
function grab(G, weapon) {
  const pk = G.world.pickups.find((p) => p.type === 'weapon' && p.weapon === weapon);
  assert.ok(pk, 'hay ' + weapon + ' en la Luna');
  standOn(G, pk.x, pk.y + 34);
  steps(G, 3);
  return pk;
}

test('la Luna trae una espada y un arma para recoger (y solo la Luna)', () => {
  const G = luna();
  const w = G.world.pickups.filter((p) => p.type === 'weapon').map((p) => p.weapon).sort();
  assert.deepEqual(w, ['blaster', 'espada']);
  assert.equal(G.world.scenes[0].theme, 'espacial');
  const E = NS.Game.createGame({ onSave: () => {} }); E.setView(390, 844); E.newRun({ mission: 0, practice: true });
  assert.equal(E.world.pickups.filter((p) => p.type === 'weapon').length, 0, 'la escuela no tiene armas');
});

test('recoger la espada: se cuenta, queda en la mano y el tajo llega más lejos que la patada', () => {
  const G = luna(); G.world.foes.length = 0;
  const pk = grab(G, 'espada');
  assert.ok(pk.got);
  assert.equal(G.run.weapon, 'espada');
  assert.deepEqual(G.run.weapons, ['espada']);
  assert.ok(G.drainEvents().some((e) => e.type === 'weapon' && e.count === 1 && e.total === 2));
  const P = G.P; P.kickCD = 0; P.face = 1;
  const foe = NS.Enemies.create('robot', { x: P.x + 92, y: P.y + P.h / 2, plat: { x1: P.x - 400, x2: P.x + 400, y: P.y + P.h / 2 }, scene: G.tramo, region: G.region, rng: () => 0.5 });
  foe.minX = foe.maxX = foe.x; G.world.foes.push(foe);
  G.step(1 / 60, input({ kickPressed: true }));
  assert.equal(P.kickReach, 100, 'tajo largo');
  assert.ok(G.vfx.some((f) => f.clip === 'espada_arco'), 'el arco del tajo es un efecto aparte');
  steps(G, 3);
  assert.ok(foe.hp < foe.maxHp, 'el tajo alcanza a 92 u (la patada llega a 64)');
});

test('recoger el arma: el botón de patada dispara un proyectil que derriba al OVNI', () => {
  const G = luna(); G.world.foes.length = 0;
  grab(G, 'espada'); grab(G, 'blaster');
  assert.equal(G.run.weapon, 'blaster', 'la última recogida es la que se usa');
  assert.deepEqual(G.run.weapons.slice().sort(), ['blaster', 'espada']);
  const P = G.P; P.face = 1;
  const ovni = NS.Enemies.create('ovni', { x: P.x + 220, y: P.y - 6, scene: G.tramo, region: G.region, rng: () => 0.5 });
  ovni.lane = { x1: ovni.x, x2: ovni.x }; ovni.cool = 99; G.world.foes.push(ovni);
  assert.equal(ovni.skin, 'ovni');
  for (let k = 0; k < 2; k++) {
    P.kickCD = 0;
    G.step(1 / 60, input({ kickPressed: true }));
    assert.equal(P.kickT, 0, 'con el arma no hay patada cuerpo a cuerpo');
    assert.ok(G.world.pshots.length >= 1 || ovni.hp < 2);
    assert.ok(G.vfx.some((f) => f.clip === 'blaster_anillo'));
    steps(G, 40);
    ovni.hitCD = 0;
  }
  assert.ok(ovni.dead, 'dos disparos derriban al OVNI (2 de vida)');
});

test('OVNI: avisa (carga) y luego dispara de lado o hacia abajo', () => {
  const G = luna(); G.world.foes.length = 0;
  const P = G.P;
  const side = NS.Enemies.create('ovni', { x: P.x + 130, y: P.y - 10, scene: G.tramo, region: G.region, rng: () => 0.5 });
  side.cool = 0; G.world.foes.push(side);
  G.step(1 / 60, input());
  assert.equal(side.state, 'aim', 'primero carga');
  assert.equal(G.world.shots.filter((s) => s.from === side.id).length, 0, 'sin disparo sorpresa');
  steps(G, 60);
  assert.ok(G.world.shots.some((s) => s.kind === 'rayo_ovni' && s.from === side.id) || side.cool > 0);
  G.world.foes.length = 0; G.world.shots.length = 0;
  const top = NS.Enemies.create('ovni', { x: P.x + 10, y: P.y - 150, scene: G.tramo, region: G.region, rng: () => 0.5 });
  top.cool = 0; top.lane = { x1: top.x, x2: top.x }; G.world.foes.push(top);
  G.step(1 / 60, input());
  assert.equal(top.state, 'aim');
  assert.equal(top.beamDown, true, 'Sofía está debajo: rayo vertical');
});

test('el arma solo se usa en la Luna y fuera del agua', () => {
  const G = luna();
  grab(G, 'blaster');
  G.world.scenes[G.tramo].theme = 'guadalajara';
  G.P.kickCD = 0;
  G.step(1 / 60, input({ kickPressed: true }));
  assert.equal(G.world.pshots.length, 0);
  assert.ok(G.P.kickT > 0, 'fuera de la Luna vuelve la patada');
});

test('las armas nunca quedan sobre una plataforma con asteroides', () => {
  const G = luna();
  const rocky = new Set(G.world.hazards.filter((h) => h.type === 'asteroid').map((h) => h.plat));
  for (const pk of G.world.pickups.filter((p) => p.type === 'weapon')) {
    const pl = G.world.platforms.find((p) => Math.abs(p.y - (pk.y + 34)) < 1 && pk.x >= p.x1 && pk.x <= p.x2);
    assert.ok(pl, pk.weapon + ' está sobre una plataforma');
    assert.ok(!rocky.has(pl), pk.weapon + ' sin asteroides');
  }
});

test('mira del arma: apuntar con el botón manda el disparo a donde apunta la mira', () => {
  const G = luna(); G.world.foes.length = 0;
  grab(G, 'blaster');
  const P = G.P; P.face = 1; P.kickCD = 0; G.world.pshots.length = 0;
  const up = { x: 0.6, y: -0.8 };
  G.step(1 / 60, input({ kickPressed: true, aim: up }));
  assert.ok(G.aim && G.aim.manual, 'la mira está activa mientras se apunta');
  const s = G.world.pshots[0];
  assert.ok(s, 'salió un disparo');
  assert.ok(Math.abs(Math.atan2(s.vy, s.vx) - Math.atan2(up.y, up.x)) < 0.01, 'el disparo sigue el ángulo de la mira (sin blanco no hay ajuste)');
  P.kickCD = 0; G.world.pshots.length = 0;
  G.step(1 / 60, input({ kickPressed: true, aim: { x: -1, y: 0 } }));
  assert.equal(P.face, -1, 'apuntar hacia atrás voltea a Sofía');
  assert.ok(G.world.pshots[0].vx < 0);
});

test('mira del arma: asistencia suave hacia el enemigo cercano a la línea, autoapuntado al tocar', () => {
  const G = luna(); G.world.foes.length = 0;
  grab(G, 'blaster');
  const P = G.P; P.face = 1;
  const ovni = NS.Enemies.create('ovni', { x: P.x + 200, y: P.y - 90, scene: G.tramo, region: G.region, rng: () => 0.5 });
  ovni.lane = { x1: ovni.x, x2: ovni.x }; ovni.cool = 99; G.world.foes.push(ovni);
  // Apuntando ~10° desviado del OVNI: la mira se pega a él.
  const b = NS.Enemies.hitBox(ovni), tx = (b.x1 + b.x2) / 2, ty = (b.y1 + b.y2) / 2;
  const a = Math.atan2(ty - (P.y - 6), tx - P.x) + 0.17;
  G.step(1 / 60, input({ aim: { x: Math.cos(a), y: Math.sin(a) } }));
  assert.equal(G.aim.target, ovni, 'candado sobre el OVNI');
  // Apuntando a 60° del OVNI: no hay candado (la asistencia no roba la puntería).
  const far = a + 1.0;
  G.step(1 / 60, input({ aim: { x: Math.cos(far), y: Math.sin(far) } }));
  assert.equal(G.aim.target, null);
  // Toque rápido con el OVNI DETRÁS de Sofía: el autoapuntado lo encuentra igual.
  P.face = -1; P.kickCD = 0; G.world.pshots.length = 0;
  G.step(1 / 60, input({ kickPressed: true, aimAuto: true }));
  const s = G.world.pshots[0];
  assert.ok(s && s.vx > 0 && s.vy < 0, 'el disparo va hacia el OVNI (derecha y arriba)');
  assert.equal(P.face, 1);
});
