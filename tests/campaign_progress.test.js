// Partidas y victorias a través de Game.step, con la misma frecuencia que el navegador.
const test = require('node:test');
const assert = require('node:assert/strict');
const { load, input } = require('./helpers');
const route = require('./fixtures/parafalls-route.json');
const NS = load();
const dt = NS.CONFIG.sim.fixedDt;

function standAtGoal(G, frames = 155) {
  // Prueba localizada de la meta, comienza con los pies delante de la puerta.
  const { street, portal, goal } = G.world;
  const support = portal ? portal.plat : street;
  Object.assign(G.P, { x: (goal.x1 + goal.x2) / 2, y: support.y - G.P.h / 2, vx: 0, vy: 0, ground: support });
  for (let frame = 0; frame < frames; frame++) G.step(dt, input());
}

function boardFromDoor(G) {
  standAtGoal(G);
  assert.equal(G.state, 'won');
  return G.drainEvents().find(event => event.type === 'victory');
}

function defeatStoryBoss(G, name) {
  const boss = G.world.foes.find(foe => foe.isBoss && !foe.secret && foe.bossName === name);
  assert.ok(boss, 'existe el jefe principal: ' + name);
  boss.dead = true;
  return boss;
}

test('práctica: iniciar por una parada bloqueada, reintentar y ganar conserva la campaña', () => {
  const writes = [];
  const G = NS.Game.createGame({ onSave: s => writes.push(JSON.stringify(s)) });
  const before = structuredClone(G.save);
  G.newRun({ mission: 4, startTramo: 2, practice: true });
  assert.deepEqual(G.save, before);
  G.retry();
  assert.equal(G.tramo, 2);
  assert.equal(G.run.practice, true);
  const win = boardFromDoor(G);
  assert.equal(win.summary.practice, true);
  assert.equal(win.newTime, false);
  assert.equal(win.newScore, false);
  assert.equal(win.postCredits, false);
  assert.deepEqual(G.save, before);
  assert.equal(writes.length, 0);
});

test('práctica: los objetos de la partida se cuentan sin alterar la colección guardada', () => {
  const G = NS.Game.createGame({ onSave: () => assert.fail('escritura durante práctica') });
  G.newRun({ mission: 1, practice: true, seed: 821 });
  const pickup = G.world.pickups.find(p => p.type === 'item');
  G.P.x = pickup.x; G.P.y = pickup.y; G.P.ground = null;
  G.step(dt, input());
  assert.ok(pickup.got);
  assert.ok(G.run.items.includes(pickup.itemIndex));
  assert.equal(G.save.items[pickup.itemId], undefined);
});

test('práctica: completar un contrato no filtra medallas al guardado persistente', () => {
  const save = NS.Game.defaultSave();
  save.contracts = { escuela: { main: false, bonus: false } };
  const before = structuredClone(save), writes = [];
  const G = NS.Game.createGame({ save, assist: { contracts: true }, onSave: s => writes.push(structuredClone(s)) });
  G.newRun({ mission: 0, practice: true, seed: 821 });
  const contract = G.run.contract;
  const gem = G.world.pickups.find(p => p.type === 'gem' && p.scene === 0);
  assert.ok(gem, 'hay un cristal en el tramo');
  contract.main = { type: 'cristales', n: 1 };
  G.P.x = gem.x; G.P.y = gem.y; G.P.ground = null;
  G.step(dt, input());
  assert.equal(contract.mainDone, true, 'el suceso real de recoger cristal completó el objetivo');
  assert.deepEqual(G.save.contracts, before.contracts);
  assert.equal(writes.length, 0, 'la práctica no escribe guardado');
});

test('la meta de Espacio abre Parafalls y la campaña se recupera después de practicar', () => {
  let saved;
  const G = NS.Game.createGame({ save: { missions: { escuela: 3, guadalajara: 13, submarino: 1, espacial: 1 } },
    onSave: s => { saved = JSON.stringify(s); } });
  G.newRun({ mission: 3, practice: true });
  defeatStoryBoss(G, 'EMPERADOR MARCIANO');
  boardFromDoor(G);
  assert.equal(saved, undefined);
  G.newRun({ mission: 3 });
  defeatStoryBoss(G, 'EMPERADOR MARCIANO');
  const win = boardFromDoor(G);
  assert.equal(win.nextMission, 4);
  assert.equal(win.summary.practice, false);
  const recovered = NS.Game.createGame({ save: JSON.parse(saved) });
  assert.equal(recovered.save.missions.parafalls, 1);
  assert.equal(recovered.save.wins, 1);
});

test('Espacial: el Emperador siempre custodia el módulo, pero el jefe secreto no bloquea la salida', () => {
  for (const contracts of [false, 'opcional']) {
    const G = NS.Game.createGame({ assist: { contracts } });
    G.newRun({ mission: 3, difficulty: 'normal' });
    const emperor = G.world.foes.find(foe => foe.isBoss && !foe.secret && foe.bossName === 'EMPERADOR MARCIANO');
    const secretBoss = G.world.foes.find(foe => foe.isBoss && foe.secret);
    assert.ok(emperor, 'el Emperador principal está en la Luna');
    assert.ok(secretBoss, 'la zona secreta conserva su jefe opcional');

    standAtGoal(G);
    assert.equal(G.state, 'playing', 'contratos ' + contracts + ': la puerta no permite escapar del jefe principal');
    assert.ok(G.drainEvents().some(event => event.type === 'message' && event.key === 'lunarModuleLocked'));

    emperor.dead = true;
    standAtGoal(G);
    assert.equal(G.state, 'won', 'contratos ' + contracts + ': al vencer al Emperador se abre la salida');
    assert.equal(secretBoss.dead, false, 'no se exige derrotar al jefe secreto');
  }
});

test('descartar una partida invalida el run y su retry sin escribir sobre el perfil nuevo', () => {
  const writes = [];
  const G = NS.Game.createGame({ onSave: save => writes.push(structuredClone(save)) });
  G.newRun({ mission: 3 });
  writes.length = 0;
  const previousRun = G.run;
  const freshSave = NS.Game.defaultSave();
  freshSave.bank = 17;
  G.save = freshSave;

  G.discardRun();
  assert.equal(G.state, 'menu');
  assert.equal(G.run, null);
  assert.equal(G.runMission, null);
  assert.equal(G.retry(), false, 'no puede reiniciarse el run abandonado');
  G.step(dt, input());
  assert.equal(G.run, null);
  assert.equal(G.save.bank, 17);
  assert.notEqual(G.run, previousRun);
  assert.equal(writes.length, 0, 'abandonar no persiste progreso de la sesión anterior');
});

test('Espacial: la repisa celeste permite volver desde la calle hasta la arena con dos saltos reales', () => {
  const G = NS.Game.createGame({});
  G.setView(1280, 720);
  G.newRun({ mission: 3, difficulty: 'normal', seed: 821 });
  const P = G.P, W = G.world;
  const emperor = W.foes.find(foe => foe.isBoss && !foe.secret && foe.bossName === 'EMPERADOR MARCIANO');
  const step = emperor && emperor.returnStep;
  assert.ok(step && step.lunarReturn, 'el jefe tiene una repisa de retorno marcada para el render');
  assert.ok(W.platforms.includes(step), 'la repisa usa la lista normal de colisiones');
  assert.ok(step.y < W.street.y && step.x1 < W.street.x2 && step.x2 > W.street.x1, 'la repisa queda sobre la calle y es alcanzable desde ella');

  P.x = (step.x1 + step.x2) / 2;
  P.y = W.street.y - P.h / 2;
  P.vx = 0; P.vy = 0; P.ground = W.street;
  for (let frame = 0; frame < 70 && P.ground !== step; frame++) {
    G.step(dt, input({ jumpPressed: frame === 0, jumpHeld: frame < 7 }));
  }
  assert.equal(P.ground, step, 'un salto desde la calle aterriza en la repisa');

  // La lluvia de proyectiles puede causar un breve aturdimiento al tocar la repisa; esperar que pase
  // mantiene el segundo salto dentro de la ventana de control normal del juego.
  for (let frame = 0; frame < 45 && P.stunT > 0.1; frame++) G.step(dt, input());
  for (let frame = 0; frame < 70 && P.ground !== emperor.arena; frame++) {
    G.step(dt, input({ jumpPressed: frame === 0, jumpHeld: frame < 7 }));
  }
  assert.equal(P.ground, emperor.arena, 'el segundo salto llega a la plataforma real del Emperador');
  assert.equal(emperor.dead, false, 'la ruta no derrota ni omite al jefe');
});

test('Parafalls: recorrido continuo de tres páginas, dos paradas nuevas y victoria desde el inicio', () => {
  let saved;
  const G = NS.Game.createGame({ save: { missions: { parafalls: 1 } }, onSave: s => { saved = JSON.stringify(s); } });
  G.setView(390, 844);
  G.newRun({ mission: 4, difficulty: 'normal', seed: 821 });
  const checkpoints = [G.checkpoint.scene], exits = new Set(), victories = [];
  for (const {direction, frames, jump} of route) {
    for (let i = 0; i < frames; i++) {
      G.step(dt, input({left: direction === 'left', right: direction === 'right', jumpPressed: !!jump && i === 0, jumpHeld: !!jump && i === 0}));
      const scene = G.world.scenes[G.tramo];
      if (G.P.ground === scene.exitPlatform) exits.add(scene.index);
      for (const event of G.drainEvents()) {
        if (event.type === 'checkpoint' && !event.cp.mid) checkpoints.push(event.cp.scene);
        if (event.type === 'victory') victories.push(event);
      }
    }
  }
  assert.deepEqual([...exits], [0, 1, 2]);
  assert.deepEqual(checkpoints, [0, 1, 2]);
  assert.equal(G.state, 'won');
  assert.equal(G.run.deaths, 0);
  assert.equal(G.run.lives, G.run.maxLives);
  assert.equal(victories.length, 1);
  assert.equal(victories[0].summary.totalBosses, 0);
  assert.equal(victories[0].stars, 1);
  const restored = NS.Game.createGame({ save: JSON.parse(saved) });
  assert.equal(restored.save.missions.parafalls, 3);
  assert.equal(restored.save.wins, 1);
});

// Los botones son pulsos a 60 Hz. Cada rango sostenido guarda el primer fotograma y la duración.
function playRoute(G, route) {
  const buttons = {};
  for (const name of ['jump', 'kick', 'cats', 'dash', 'down', 'holdJump', 'holdDown']) {
    buttons[name] = new Set();
    for (const event of route[name] || []) {
      if (Array.isArray(event)) {
        const [start, frames] = event;
        for (let i = 0; i < frames; i++) buttons[name].add(start + i);
      } else buttons[name].add(event);
    }
  }
  let frame = 0;
  for (const { direction, frames } of route.directions) {
    for (let i = 0; i < frames; i++, frame++) {
      G.step(dt, input({
        left: direction === 'left', right: direction === 'right',
        jumpPressed: buttons.jump.has(frame), jumpHeld: buttons.jump.has(frame) || buttons.holdJump.has(frame),
        kickPressed: buttons.kick.has(frame), catsPressed: buttons.cats.has(frame), dashPressed: buttons.dash.has(frame),
        downPressed: buttons.down.has(frame), downHeld: buttons.holdDown.has(frame)
      }));
    }
  }
}

function returnToLunarBossAndWin(G) {
  const W = G.world, P = G.P;
  const boss = W.foes.find(foe => foe.isBoss && !foe.secret && foe.bossName === 'EMPERADOR MARCIANO');
  assert.ok(boss && boss.returnStep, 'el Emperador ofrece la repisa de retorno');
  const step = boss.returnStep, center = (step.x1 + step.x2) / 2;
  for (let frame = 0; P.x > center && frame < 180; frame++) G.step(dt, input({ left: true }));
  for (let frame = 0; frame < 45; frame++) G.step(dt, input());

  for (const target of [step, boss.arena]) {
    for (let frame = 0; frame < 90 && P.ground !== target; frame++) {
      G.step(dt, input({ jumpPressed: frame === 0, jumpHeld: frame < 7 }));
    }
    assert.equal(P.ground, target, 'el jugador alcanza ' + (target === step ? 'la repisa' : 'la arena lunar'));
    if (target === step) {
      for (let frame = 0; frame < 60 && P.stunT > 0.1; frame++) G.step(dt, input());
    }
  }

  let priorHp = boss.hp, hits = 0;
  for (let frame = 0; frame < 1200 && !boss.dead; frame++) {
    const dx = boss.x - P.x;
    const near = Math.abs(dx) < 56;
    const jump = !near && P.ground === boss.arena && Math.abs(dx) < 150 && frame % 95 === 0;
    G.step(dt, input({ left: !near && dx < 0, right: !near && dx > 0,
      kickPressed: near && P.kickCD <= dt, jumpPressed: jump, jumpHeld: jump }));
    if (boss.hp < priorHp) { hits += priorHp - boss.hp; priorHp = boss.hp; }
  }
  assert.equal(boss.dead, true, 'los ataques normales derrotan al Emperador desde la arena');
  assert.ok(hits >= 1, 'el combate se resuelve con impactos del motor');

  for (let frame = 0; frame < 240 && G.state === 'playing'; frame++) G.step(dt, input({ right: true }));
  assert.equal(G.state, 'victory', 'tras la derrota se puede regresar caminando al módulo y cerrar la misión');
}

test('campaña: un perfil nuevo completa las cuatro misiones en modo relajado y desbloquea Parafalls', () => {
  const routes = { ...require('./fixtures/campaign-routes.json'), espacial: require('./fixtures/espacio-route.json') };
  let saved;
  for (const [i, mission] of NS.LEVELS.MISSIONS.slice(0, 4).entries()) {
    const G = NS.Game.createGame({ assist: { relaxed: true }, save: saved && JSON.parse(saved),
      onSave: s => { saved = JSON.stringify(s); } });
    const next = NS.LEVELS.MISSIONS[i + 1].id;
    // V58.9: entre Guadalajara y el submarino va la misión especial LA CALZADA.
    const unlocks = mission.id === 'guadalajara' ? 'calzada' : next;
    assert.equal(G.save.missions[mission.id], 1);
    assert.equal(G.save.missions[unlocks] || 0, 0);
    G.setView(1280, 720);
    G.newRun({ mission: i, difficulty: 'normal' });
    if(mission.id==='submarino'){
      // V58.8.42: la isla se baja caminando y el mar se nada por la ruta más corta (ver sea_route.js).
      const {visited,boss}=require('./sea_route.js').playSea(G,input,dt);
      assert.deepEqual(visited,[0,1,2]);assert.ok(boss.dead,'combate real antes de llegar a la salida');
    } else {
      playRoute(G, routes[mission.id]);
      if (mission.id === 'espacial') returnToLunarBossAndWin(G);
    }
    assert.equal(G.state, 'victory', mission.id);
    for (let frame = 0; frame < 155; frame++) G.step(dt, input());
    const win = G.drainEvents().find(event => event.type === 'victory');
    assert.equal(G.state, 'won');
    assert.equal(win.summary.practice, false);
    assert.equal(win.summary.relaxed, true);
    assert.equal(win.nextMission, mission.id === 'guadalajara' ? 'calzada' : i + 1);
    assert.equal(G.save.wins, i + 1);
    assert.equal(JSON.parse(saved).missions[unlocks], 1);
    if (mission.id === 'guadalajara') {
      // La Calzada se juega completa (bot) y su victoria abre el submarino.
      assert.equal(JSON.parse(saved).missions.submarino || 0, 0, 'el submarino espera a la Calzada');
      const { playChase } = require('./chase_bot.js');
      const r = playChase(NS, { difficulty: 'normal', retries: 0 });
      assert.equal(r.S.state, 'won');
      saved = JSON.stringify(NS.Chase.applyVictory(JSON.parse(saved), r.S.summary()));
      assert.equal(JSON.parse(saved).missions.submarino, 1);
      assert.equal(JSON.parse(saved).missions.calzada, NS.Chase.SECTIONS.length);
    }
  }
});

// V58.8.38 · Final de la historia: si faltan llaves USB, la victoria de la última misión dice cuáles y en qué parada
// (cuarto secreto) están; con las seis se desbloquea la escena post-créditos y ya no hay lista.
test('final: la última misión lista las llaves que faltan y dónde están', () => {
  const G = NS.Game.createGame({ onSave: () => {} });
  G.save.items = { credencial: true, tarjeta: true, sueter: true };
  G.newRun({ mission: 4, startTramo: 2 });
  const win = boardFromDoor(G);
  assert.equal(win.lastMission, true);
  assert.equal(win.postCredits, false);
  assert.deepEqual(win.missingKeys.map((k) => k.id).sort(), ['audifonos', 'cuaderno', 'llavero']);
  const where = Object.fromEntries(win.missingKeys.map((k) => [k.id, [k.mission, k.tramo]]));
  assert.deepEqual(where, { cuaderno: [0, 2], llavero: [0, 3], audifonos: [1, 2] });
  const G2 = NS.Game.createGame({ onSave: () => {} });
  for (const it of NS.STORY.ITEMS) G2.save.items[it.id] = true;
  G2.newRun({ mission: 4, startTramo: 2 });
  const win2 = boardFromDoor(G2);
  assert.equal(win2.postCredits, true);
  assert.deepEqual(win2.missingKeys, []);
});
