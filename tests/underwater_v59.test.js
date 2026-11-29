// V58.8.42 · El mar vuelve a sus escenarios (la portada de la misión): la isla, la ciudad hundida y el abismo, con el
// trazado original de esas láminas, y al fondo la arena de Poseidón. (Antes, V59: canal, bosque de algas y fosa.)
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { load, input } = require('./helpers');
const NS = load();

const ROOT = path.join(__dirname, '..');
const marineMission = NS.LEVELS.MISSIONS.find((mission) => mission.id === 'submarino');
const ART = NS.LEVELS.MARINE_ART;

function builtMarine(difficulty = 'normal') {
  const G = NS.Game.createGame({ assist: { relaxed: true } });
  G.setView(1280, 720);
  G.newRun({ mission: 2, difficulty, seed: 7231 });
  return G;
}

test('Misión submarina: tres escenarios, uno por lámina de la portada (abyss_v7)', () => {
  assert.ok(marineMission, 'existe la misión submarina');
  assert.equal(marineMission.levels.length, 3);
  assert.deepEqual(marineMission.levels.map((level) => level.label), ['LA ISLA', 'LA CIUDAD HUNDIDA', 'EL ABISMO']);
  assert.equal(ART.dir, 'assets/parallax/marino/abyss_v7/');
  assert.deepEqual(ART.pages, ['01_marino_base_isla.webp', '02_marino_base_ciudad.webp', '03_marino_base_abismo.webp']);
  assert.deepEqual(marineMission.levels.map((level) => level.file), ART.pages.map((p) => ART.dir + p));
  // Las láminas son las mismas de la portada del menú y miden lo que dice el trazado (971 × 976 cada una).
  const css = fs.readFileSync(path.join(ROOT, 'css/release_visual.css'), 'utf8');
  assert.ok(css.includes('abyss_v7/02_marino_base_ciudad.webp'), 'la portada de la misión usa la misma ciudad hundida');
  for (const p of [...ART.pages, NS.LEVELS.MARINE_SANCTUARY.page]) {
    const buf = fs.readFileSync(path.join(ROOT, ART.dir, p));
    assert.equal(buf.toString('ascii', 0, 4), 'RIFF');
    assert.equal(buf.toString('ascii', 8, 12), 'WEBP');
    const chunk = buf.toString('ascii', 12, 16);
    const [w, h] = chunk === 'VP8X' ? [1 + buf.readUIntLE(24, 3), 1 + buf.readUIntLE(27, 3)]
      : chunk === 'VP8L' ? [1 + (buf.readUInt32LE(21) & 0x3fff), 1 + ((buf.readUInt32LE(21) >> 14) & 0x3fff)]
      : [buf.readUInt16LE(26) & 0x3fff, buf.readUInt16LE(28) & 0x3fff];
    assert.deepEqual([w, h], [ART.width, ART.pageH], p + ' mide 971 × 976');
  }
});

test('Mapas: la isla se camina, el agua empieza en la roca grande y el abismo termina en la arena', () => {
  const [isla, ciudad, abismo] = marineMission.levels.map((level) => level.map);
  assert.ok(!isla.shore, 'la isla es la propia lámina (sin la imagen de llegada aparte)');
  assert.equal(isla.water.length, 0, 'la isla no lleva agua');
  assert.ok(isla.surfaces.find((s) => s.start).y < isla.surfaces.find((s) => s.exit).y);
  assert.ok(isla.stairs.length >= 17 && isla.planks.length === 3 && isla.zips.length === 2 && isla.ropes.length === 1,
    'escaleras de piedra, puente de cuerda, dos tirolesas y la liana');
  const sea = ciudad.water[0], start = ciudad.surfaces.find((s) => s.start);
  assert.ok(sea && start.y < sea.y, 'la ciudad empieza en la roca grande, sobre el agua');
  assert.equal(ciudad.breaches.length, 2, 'las dos brechas de los puentes de la meseta');
  assert.ok(ciudad.blocks.length >= 11, 'la roca grande, su base y la meseta son sólidas');
  assert.deepEqual(abismo.worldArt.pages, ['03_marino_base_abismo.webp', '04_santuario_poseidon.webp']);
  assert.ok(abismo.water[0].toStreet, 'el agua del último tramo llega hasta la escotilla');
  const a = abismo.poseidonArena, exit = abismo.surfaces.find((s) => s.exit);
  assert.ok(a && exit && Math.abs(exit.y - a.bottom) < 2, 'la salida es el piso de la arena');
  // Plancton y burbujas: nada en la isla; en la ciudad, la franja clara bajo la superficie; en el abismo, solo arriba.
  assert.equal(isla.worldArt.fxZone, null);
  const [c0, c1] = ciudad.worldArt.fxZone, [a0, a1] = abismo.worldArt.fxZone;
  assert.ok(c0 > 0.1 && c0 < 0.3 && c1 - c0 <= 0.3 && a0 === 0 && a1 <= 0.2, 'ambiente solo en el agua clara');
  assert.ok(isla.worldArt.joinNext && ciudad.worldArt.joinNext && !abismo.worldArt.joinNext, 'las láminas se unen sin bruma');
});

test('Runtime: tres escenas, Poseidón en el abismo y la grieta del santuario secreto lejos de la trampilla', () => {
  const G = builtMarine(), W = G.world;
  assert.equal(W.scenes.length, 3);
  assert.equal(W.waters.filter((z) => z.sea && !z.room && (z.region || 'main') === 'main').length, 1, 'un solo mar continuo');
  // Cada parada de inicio queda dentro de su propio tramo (con el centro de Sofía): si no, el juego la regresaría al
  // tramo anterior y le mostraría su objetivo.
  for (const sc of W.scenes) assert.equal(W.sceneAt(sc.startPlatform.y - G.P.h / 2), sc.index, 'inicio del tramo ' + sc.index);
  const boss = W.foes.find((foe) => foe.kind === 'poseidon' && foe.isBoss);
  assert.ok(boss && boss.scene === 2 && boss.y < W.scenes[2].exitPlatform.y);
  // La isla no lleva peces ni pulpos (no hay agua): solo cangrejos y el niño de las piedras.
  assert.ok(W.foes.filter((f) => f.scene === 0 && f.region === 'main').every((f) => f.kind === 'crab' || f.kind === 'kid'));
  const doors = W.doors.filter((d) => d.region === 'main' && d.scene === 0);
  for (const d of doors) for (const e of doors) if (d !== e) assert.ok(Math.abs(d.x - e.x) >= 60 || Math.abs(d.y - e.y) > 1, 'dos puertas no se enciman');
});

test('Se juega completa: baja la isla, bucea la ciudad y el abismo, vence a Poseidón y abre la escotilla', () => {
  const { playSea } = require('./sea_route.js');
  for (const difficulty of ['facil', 'normal', 'dificil']) {
    const G = builtMarine(difficulty);
    const r = playSea(G, input, NS.CONFIG.sim.fixedDt);
    assert.deepEqual(r.visited, [0, 1, 2], difficulty);
    assert.ok(r.boss.dead, difficulty + ': Poseidón vencido');
    assert.equal(G.state, 'victory', difficulty);
  }
});

test('UI: el HUD y la cinemática del jefe nombran la isla, la ciudad hundida, el abismo y a Poseidón', () => {
  const ui = fs.readFileSync(path.join(ROOT, 'js/app/ui.js'), 'utf8');
  for (const tag of ['LA ISLA', 'LA CIUDAD HUNDIDA', 'EL ABISMO', 'POSEIDÓN, REY DEL MAR']) assert.ok(ui.includes(tag), `la UI contiene ${tag}`);
  for (const old of ['ISLA DEL CANAL', 'BOSQUE DE ALGAS', 'FOSA AZUL']) assert.ok(!ui.includes(old), `sin el nombre viejo ${old}`);
  assert.ok(ui.includes('assets/cinematica/marino/fondo_santuario.webp'), 'la cinemática del jefe usa el fondo marino');
  const main = fs.readFileSync(path.join(ROOT, 'js/app/main.js'), 'utf8');
  assert.match(main, /e\.foe\.kind === 'poseidon'/, 'main.js permite la cinemática de Poseidón');
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  for (const p of [...ART.pages, NS.LEVELS.MARINE_SANCTUARY.page]) assert.ok(sw.includes(ART.dir + p), 'precache de ' + p);
});
