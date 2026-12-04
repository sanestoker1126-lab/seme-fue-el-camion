// V60 · La carrera de Sofía conectada al juego (js/core/progress.js en game.js, chase.js y main.js): continuar, la
// práctica sin fugas al guardado, los contadores, la misión terminada con sus logros y La Calzada.
const test = require('node:test');
const assert = require('node:assert/strict');
const { load, input } = require('./helpers');
const N = load();
const DT = N.CONFIG.sim.fixedDt, PR = N.Progress;

/** Gana la misión mi desde la parada startTramo (por defecto la última): jefes vencidos y Sofía en la meta. */
function win(G, mi, o = {}) {
  const n = N.LEVELS.MISSIONS[mi].levels.length;
  G.newRun({ mission: mi, startTramo: o.startTramo == null ? n - 1 : o.startTramo, difficulty: o.difficulty || 'normal', seed: 3, practice: !!o.practice });
  const W = G.world;
  for (const f of W.foes) if (f.isBoss) f.dead = true;
  const plat = W.portal ? W.portal.plat : W.street, g = W.goal;
  Object.assign(G.P, { x: (g.x1 + g.x2) / 2, y: plat.y - G.P.h / 2, ground: plat, vx: 0, vy: 0, invuln: 99 });
  for (let k = 0; k < 600 && G.state !== 'won'; k++) G.step(DT, input());
  return G.drainEvents().find((e) => e.type === 'victory');
}

test('Continuar: sigue desde la parada más lejana; al terminar el mundo vuelve a empezar y la historia avanza', () => {
  const G = N.Game.createGame({}); G.setView(1280, 720);
  assert.equal(PR.nextStory(G.save), 'escuela');
  G.newRun({ mission: 1, startTramo: 4, difficulty: 'normal', seed: 3 });   // llegar a la parada 5 de Guadalajara
  assert.equal(G.save.missions.guadalajara, 5);
  assert.equal(PR.resume(G.save, 'guadalajara'), 4);
  const e = win(G, 0);
  assert.ok(e, 'hubo victoria');
  assert.equal(G.save.cleared.escuela, 1);
  assert.equal(PR.resume(G.save, 'escuela'), 0, 'un mundo terminado se juega desde el inicio');
  assert.equal(PR.nextStory(G.save), 'guadalajara');
});

test('Práctica: la partida no toca el guardado real (tampoco las medallas de los contratos)', () => {
  // V60: antes la copia era de un nivel y runSave.contracts era el mismo objeto que G.save.contracts.
  const G = N.Game.createGame({ assist: { contracts: 'opcional' } }); G.setView(1280, 720);
  G.save.contracts = {};
  const before = JSON.stringify(G.save);
  const e = win(G, 1, { practice: true });
  assert.ok(e && e.achievements.length === 0, 'en práctica no hay logros');
  G.newRun({ mission: 1, practice: true, difficulty: 'normal', seed: 3 });
  for (let i = 0; i < 900; i++) G.step(DT, input({ right: i % 240 < 170, jumpPressed: i % 37 === 0, jumpHeld: i % 37 < 12 }));
  G.catCommand();
  assert.equal(JSON.stringify(G.save), before);
});

test('Contadores: tiempo jugado, enemigos, ayudas de las gatas, golpes y caídas', () => {
  const G = N.Game.createGame({}); G.setView(1280, 720);
  G.newRun({ mission: 1, difficulty: 'normal', seed: 3 });
  const W = G.world, f = W.foes.find((x) => !x.isBoss && x.scene === 0 && x.region === 'main');
  // Sofía junto al enemigo (y la cámara con ella: las gatas solo atacan lo que está a la vista).
  Object.assign(G.P, { x: f.x - 60, y: f.y, ground: null });
  for (let i = 0; i < 30; i++) G.step(DT, input());
  G.P.x = f.x - 50;
  assert.equal(G.catCommand(), 'luna');
  for (let k = 0; k < 200 && !f.dead; k++) G.step(DT, input());
  assert.ok(f.dead, 'Luna venció al enemigo');
  const s = G.save.stats;
  assert.equal(s.cats, 1); assert.equal(s.kills, 1);
  assert.ok(Math.abs(s.time - G.run.t) < 1e-9 && s.time > 0, 'el tiempo jugado es el de la partida');
  G.P.invuln = 0; G.P.shield = false;
  assert.ok(G.hurt(G.P.x + 10, G.P.y));
  assert.equal(G.run.hits, 1);
  G.P.invuln = 0; G.run.lives = 1;
  G.hurt(G.P.x + 10, G.P.y);
  assert.equal(G.state, 'dying'); assert.equal(s.deaths, 1);
  assert.equal(G.run.hits, 2);
});

test('Victoria: la misión cuenta como terminada y sus logros viajan en el evento', () => {
  const G = N.Game.createGame({}); G.setView(1280, 720);
  const e = win(G, 3);   // El Espacio tiene una sola parada: es partida completa
  assert.ok(e.fullRun);
  const ids = e.achievements.map((a) => a.id);
  assert.ok(ids.includes('espacial') && ids.includes('intacta'), JSON.stringify(ids));
  assert.equal(G.save.ach.espacial, 1);
  assert.equal(G.save.feats.intacta, 1);
  // Desde una parada intermedia no hay hazañas.
  const G2 = N.Game.createGame({}); G2.setView(1280, 720);
  const e2 = win(G2, 1);
  assert.ok(!e2.fullRun && !G2.save.feats.intacta);
  assert.deepEqual(e2.achievements.map((a) => a.id), ['guadalajara']);
});

test('La Calzada: golpes y dificultad en el resumen; la victoria cuenta la misión, los cristales y las hazañas', () => {
  const S = N.Chase.createChase({ difficulty: 'dificil', seed: 6 });
  S.newRun({ section: 0 });
  S.P.invT = 0;
  assert.ok(S.hurt('traffic'));
  const sum = S.summary();
  assert.equal(sum.hits, 1); assert.equal(sum.difficulty, 'dificil');
  const save = PR.ensure(N.Game.defaultSave());
  N.Chase.applyVictory(save, { score: 100, takedowns: 6, gems: 40, startSection: 0, hits: 0, deaths: 0, t: 300, hp: 4, maxHp: 4, difficulty: 'dificil' });
  assert.equal(save.cleared.calzada, 1);
  assert.equal(save.stats.gems, 40);
  assert.equal(save.feats.intacta, 1); assert.equal(save.feats.dificil, 1);
  const got = PR.check(save).map((a) => a.id);
  for (const id of ['calzada', 'derribos', 'intacta', 'dificil']) assert.ok(got.includes(id), id + ' en ' + got);
});

test('Partida de antes de V60: deduce las misiones terminadas y reconoce sus logros una sola vez', () => {
  const old = { unlocked: 3, bestTime: 410, bestScore: 5200, wins: 2, items: { credencial: true, tarjeta: true },
    missions: { escuela: 3, guadalajara: 13, calzada: 2 }, secrets: { aula_escolar: true }, ranks: { escuela: 'A', guadalajara: 'S' }, bank: 340, upgrades: { vida: 1 } };
  const G = N.Game.createGame({ save: JSON.parse(JSON.stringify(old)) });
  assert.deepEqual(G.save.cleared, { escuela: 1, guadalajara: 1 });
  assert.equal(PR.nextStory(G.save), 'calzada');
  assert.equal(PR.resume(G.save, 'calzada'), 1);
  const first = PR.check(G.save).map((a) => a.id).sort();
  assert.deepEqual(first, ['escuela', 'guadalajara', 'llave', 'mejora', 'rangoS', 'secreto']);
  assert.deepEqual(PR.check(G.save), [], 'la segunda vez no hay nada nuevo');
  assert.equal(PR.completion(G.save).pct, 26);   // (2 + 2 + 1 + 6) de (6 + 6 + 3 + 26) = 26,8 %
});
