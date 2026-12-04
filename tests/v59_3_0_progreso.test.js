// V59.3.0 (en curso) · js/core/progress.js: continuar la historia, misiones terminadas, estadísticas y logros.
// El módulo todavía no está conectado al juego (ver docs/CONTINUAR_V59_3_0.md); estas pruebas fijan su comportamiento.
const test = require('node:test');
const assert = require('node:assert/strict');
const { load } = require('./helpers');
const N = load();
const P = N.Progress;

test('Las zonas secretas y los jefes secretos del módulo son los del mundo', () => {
  const sec = new Set(), bosses = new Set();
  N.LEVELS.MISSIONS.forEach((M, mi) => {
    const G = N.Game.createGame({}); G.setView(1280, 720); G.newRun({ mission: mi, seed: 5 });
    for (const r of G.world.rooms) if (r.secret) sec.add(r.secret);
    for (const f of G.world.foes) if (f.isBoss && f.secret) bosses.add(f.kind);
  });
  assert.deepEqual([...sec].sort(), [...P.SECRETS].sort());
  assert.deepEqual([...bosses].sort(), [...P.SECRET_BOSSES].sort());
  assert.deepEqual(P.ORDER, ['escuela', 'guadalajara', 'calzada', 'submarino', 'espacial', 'parafalls']);
  assert.equal(P.tramoIds().length, 23, 'los 23 tramos tienen objetivo opcional');
});

test('Partida nueva: nada desbloqueado y la historia empieza en La Escuela', () => {
  const s = N.Game.defaultSave();
  P.ensure(s);
  assert.equal(P.nextStory(s), 'escuela');
  assert.equal(P.resume(s, 'escuela'), 0);
  assert.equal(P.resume(s, 'guadalajara'), 0);
  assert.deepEqual(P.check(s), []);
  assert.equal(P.completion(s).pct, 0);
});

test('Partida de antes de V59.3.0: se reconoce lo terminado y se continúa en la parada más lejana', () => {
  const s = { unlocked: 1, items: { credencial: true }, wins: 1, missions: { escuela: 3, guadalajara: 5, submarino: 0, espacial: 0 },
    secrets: { aula_escolar: true }, ranks: { escuela: 'S' }, bank: 120, upgrades: { vida: 1 } };
  P.ensure(s);
  assert.deepEqual(s.cleared, { escuela: 1 }, 'la calificación prueba que se terminó');
  assert.equal(s.stats.gems, 420, 'banco (120) + lo gastado en mejoras (300)');
  assert.equal(P.nextStory(s), 'guadalajara');
  assert.equal(P.resume(s, 'guadalajara'), 4, 'continúa en la parada 5');
  assert.equal(P.resume(s, 'escuela'), 0, 'un mundo terminado vuelve a empezar desde el inicio');
  assert.deepEqual(P.check(s).map((a) => a.id), ['escuela', 'llave', 'secreto', 'rangoS', 'mejora']);
  assert.deepEqual(P.check(s), [], 'cada logro se desbloquea una sola vez');
  // Sin calificación: la misión completa abierta junto con la siguiente también cuenta (ganar abre la siguiente).
  const t = { missions: { escuela: 3, guadalajara: 1 } };
  P.ensure(t);
  assert.deepEqual(t.cleared, { escuela: 1 });
  const u = { missions: { escuela: 2, guadalajara: 1 } };
  P.ensure(u);
  assert.deepEqual(u.cleared, {}, 'sin haber llegado a la última parada no cuenta');
});

test('La Calzada: el tráiler cuenta como derribo y los duelos no se cuentan dos veces', () => {
  const s = {}; P.ensure(s);
  P.chaseEvent(s, { type: 'takedown' });                     // patrulla
  P.chaseEvent(s, { type: 'bossDefeated', mini: true });     // duelo: también emite su propio «takedown»
  P.chaseEvent(s, { type: 'takedown' });
  P.chaseEvent(s, { type: 'bossDefeated' });                 // tráiler: no emite «takedown»
  P.chaseEvent(s, { type: 'cats' }); P.chaseEvent(s, { type: 'gameover' });
  assert.equal(s.stats.takedowns, 3);
  assert.equal(s.stats.bosses, 2);
  assert.equal(s.stats.cats, 1);
  assert.equal(s.stats.deaths, 1);
});

test('Victoria: las hazañas solo cuentan desde la parada 1; el porcentaje solo llega a 100 con todo', () => {
  const s = {}; P.ensure(s);
  P.win(s, 'escuela', { fullRun: false, hits: 0, deaths: 0, difficulty: 'dificil' });
  assert.deepEqual(s.feats, {}, 'empezando en un tramo intermedio no hay hazaña');
  P.win(s, 'escuela', { fullRun: true, hits: 1, deaths: 0, difficulty: 'normal' });
  assert.deepEqual(s.feats, {});
  P.win(s, 'escuela', { fullRun: true, hits: 0, deaths: 0, difficulty: 'dificil' });
  assert.deepEqual(s.feats, { intacta: 1, dificil: 1 });
  assert.equal(s.cleared.escuela, 3);
  assert.equal(P.nextStory(s), 'guadalajara');
  // Todo hecho → 100 %.
  const all = { items: {}, secrets: {}, ach: {} };
  for (const it of N.STORY.ITEMS) all.items[it.id] = true;
  for (const id of P.SECRETS) all.secrets[id] = true;
  P.ensure(all);
  for (const id of P.ORDER) all.cleared[id] = 1;
  for (const a of P.ACHIEVEMENTS) all.ach[a.id] = 1;
  assert.equal(P.completion(all).pct, 100);
  delete all.ach.banco;
  assert.equal(P.completion(all).pct, 97, 'redondeo hacia abajo: falta uno → no es 100');
  assert.equal(P.nextStory(all), null, 'historia completa');
});
