const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { load, input } = require('./helpers');
const NS = load();
const ROOT = path.join(__dirname, '..');
const missionIndex = NS.LEVELS.MISSIONS.findIndex((m) => m.id === 'parafalls');
const assetDir = 'assets/scenes/waterfalls/parafalls_v2/roblox/';
const spriteNames = ['wood_crate.png', 'crystal_rock.png', 'gold_ore.png', 'brick_pile.png', 'wood_bridge.png'];
const expectedSpriteSizes = {
  'wood_crate.png': [290, 280], 'gold_ore.png': [295, 265], 'wood_bridge.png': [415, 255]
};

function parafalls() {
  const G = NS.Game.createGame({});
  G.setView(390, 844);
  G.newRun({ mission: missionIndex, difficulty: 'normal', seed: 821 });
  return G;
}

function placeAtProp(G, prop) {
  const P = G.P;
  P.x = prop.x - 54;
  P.y = prop.y - P.h / 2;
  P.vx = P.vy = 0;
  P.face = 1;
  P.ground = G.world.platforms.find((p) => p.region === 'main' && p.scene === prop.scene && p.x1 <= prop.x && p.x2 >= prop.x && Math.abs(p.y - prop.y) < 1);
  assert.ok(P.ground, 'el objeto está sobre una superficie del mundo');
}

function bridgeSpot(G) {
  const W = G.world;
  for (const support of W.platforms.filter((p) => p.hidden && p.region === 'main' && p.scene === 0)) {
    for (const face of [1, -1]) {
      const edge = face > 0 ? support.x2 : support.x1;
      const P = NS.Physics.createPlayer(edge - face * 50, support.y - 31);
      P.ground = support;
      P.face = face;
      const scratchWorld = Object.assign({}, W, { platforms: W.platforms.slice(), solids: W.solids.slice(), _dynN: -1 });
      const result = NS.ParafallsBuild.placeBridge({ bridges: [], materials: { wood: 2, stone: 1 } }, scratchWorld, P, 0);
      if (result.ok) return { support, face, x: P.x, y: support.y };
    }
  }
  assert.fail('Parafalls debe ofrecer al menos un punto válido de construcción');
}

function springSpot(G) {
  const W = G.world;
  for (const support of W.platforms.filter((p) => !p.gone && p.region === 'main' && p.scene === 0 && p.x2 - p.x1 >= 190)) {
    for (const face of [1, -1]) {
      const x = face > 0 ? support.x2 - 120 : support.x1 + 120;
      if (x < support.x1 + 24 || x > support.x2 - 24) continue;
      const P = NS.Physics.createPlayer(x, support.y - 31);
      P.ground = support;
      P.face = face;
      const scratchWorld = Object.assign({}, W, { platforms: W.platforms.slice(), solids: W.solids.slice(), _dynN: -1 });
      const result = NS.ParafallsBuild.placeSpringPad({ springPads: [], materials: { wood: 3, stone: 1 }, studs: 2 }, scratchWorld, P, 0);
      if (result.ok) return { support, face, x, y: support.y };
    }
  }
  assert.fail('Parafalls debe ofrecer al menos una repisa ancha válida para el resorte');
}

test('los cinco PNG de Roblox existen como imágenes PNG locales con dimensiones válidas', () => {
  for (const name of spriteNames) {
    const file = path.join(ROOT, assetDir, name);
    const data = fs.readFileSync(file);
    assert.deepEqual([...data.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10], name + ' conserva el encabezado PNG');
    assert.ok(data.readUInt32BE(16) > 0 && data.readUInt32BE(20) > 0, name + ' tiene ancho y alto');
    if (expectedSpriteSizes[name]) assert.deepEqual([data.readUInt32BE(16), data.readUInt32BE(20)], expectedSpriteSizes[name], name + ' conserva el recorte sin residuos');
  }
});

test('el módulo se carga antes del juego y código/arte quedan precargados y empaquetados', () => {
  const html = fs.readFileSync(path.join(ROOT, 'Se_Me_Fue_El_Camion.html'), 'utf8');
  assert.ok(html.indexOf('js/core/world.js') < html.indexOf('js/core/parafalls_build.js'));
  assert.ok(html.indexOf('js/core/parafalls_build.js') < html.indexOf('js/core/game.js'));
  assert.match(html, /data-key="build"[^>]*hidden/);
  assert.match(html, /data-key="spring"[^>]*hidden/);
  const renderer = fs.readFileSync(path.join(ROOT, 'js/app/render.js'), 'utf8');
  assert.match(renderer, /function drawParafallsBuild\(G, V\)/);
  assert.ok(renderer.indexOf('drawParafallsBuild(G,V)') < renderer.lastIndexOf('drawPlayer(G, T)'), 'sprites antes del jugador');
  assert.match(renderer, /if \(p\.hidden && !\(sc && sc\.missingArt\)\) continue/);
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const packager = fs.readFileSync(path.join(ROOT, 'tools/empaquetar.sh'), 'utf8');
  const buildSrc = html.match(/<script src="(js\/core\/parafalls_build\.js\?v=[^"]+)"/);
  assert.ok(buildSrc, 'el módulo Parafalls conserva una URL versionada en el HTML');
  assert.ok(sw.includes(buildSrc[1]), 'HTML y Service Worker precargan la misma versión del módulo');
  assert.match(packager, /js\/core\/parafalls_build\.js/);
  assert.match(packager, /STAGING_ROOT/);
  assert.match(packager, /La entrega ya existe; no se sobrescribió/);
  assert.doesNotMatch(packager, /rm -rf "\$OUT" "\$\{NAME\}\.zip"/);
  for (const name of spriteNames) {
    assert.ok(sw.includes(assetDir + name), 'precarga ' + name);
    assert.ok(packager.includes(assetDir + name), 'incluye en el paquete ' + name);
  }
});

test('la mecánica se aísla de los mundos que no son Parafalls', () => {
  const G = NS.Game.createGame({});
  G.setView(390, 844);
  G.newRun({ mission: 0, difficulty: 'normal', seed: 821 });
  assert.equal(G.missionId, 'escuela');
  assert.equal(G.robloxBuild, null);
  assert.equal(G.world.solids.some((s) => s.robloxProp), false);
  assert.equal(G.world.platforms.some((p) => p.robloxBuild), false);
  assert.equal(G.world.platforms.some((p) => p.robloxSpring), false);
});

test('Parafalls registra ocho props y una patada real rompe una caja, entrega madera y emite el evento', () => {
  const G = parafalls(), state = G.robloxBuild;
  assert.ok(state);
  assert.equal(state.props.length, 8);
  assert.equal(G.world.solids.filter((s) => s.robloxProp).length, 8);
  const prop = state.props.find((p) => p.sprite === 'wood_crate' && p.scene === 0);
  placeAtProp(G, prop);
  G.step(1 / 60, input({ kickPressed: true }));
  assert.equal(prop.broken, true);
  assert.equal(prop.solid.broken, true);
  assert.equal(state.materials.wood, 2);
  const event = G.drainEvents().find((e) => e.type === 'robloxMaterial');
  assert.equal(event.material, 'wood');
  assert.equal(event.amount, 2);
  assert.equal(state.studDrops.length, 1);
  G.P.x = state.studDrops[0].x;
  G.step(1 / 60, input());
  assert.equal(state.studs, 1, 'acercarse recoge el stud sin otro botón');
  const studsEvent = G.drainEvents().find((e) => e.type === 'robloxStudsCollected');
  assert.deepEqual([studsEvent.amount, studsEvent.total], [1, 1]);
  assert.equal(state.studDrops[0].got, true);
});

test('inventario lleno impide romper el objeto y no supera el máximo de materiales', () => {
  const G = parafalls(), prop = G.robloxBuild.props.find((p) => p.sprite === 'wood_crate' && p.scene === 0);
  G.robloxBuild.materials.wood = NS.ParafallsBuild.MAX_MATERIALS;
  placeAtProp(G, prop);
  G.step(1 / 60, input({ kickPressed: true }));
  assert.equal(prop.broken, false);
  assert.equal(G.robloxBuild.materials.wood, 12);
  assert.equal(G.drainEvents().some((e) => e.type === 'robloxMaterial'), false);
});

test('el máximo de studs bloquea la recolección sin consumir el pickup que queda en el mundo', () => {
  const G = parafalls(), state = G.robloxBuild, P = G.P;
  state.studs = NS.ParafallsBuild.MAX_STUDS;
  state.studDrops.push({ id: 'test:stud', scene: 0, x: P.x, y: P.y + P.h * 0.2, amount: 1, got: false });
  const result = NS.ParafallsBuild.collectStuds(state, P, 0);
  assert.equal(result.amount, 0);
  assert.equal(state.studs, NS.ParafallsBuild.MAX_STUDS);
  assert.equal(state.studDrops[0].got, false);
});

test('construir desde una entrada real consume 2 maderas y 1 piedra; la física aterriza y camina sobre el puente', () => {
  const G = parafalls(), W = G.world, state = G.robloxBuild, spot = bridgeSpot(G), P = G.P;
  state.materials.wood = 2;
  state.materials.stone = 1;
  P.x = spot.x;
  P.y = spot.y - P.h / 2;
  P.vx = P.vy = 0;
  P.face = spot.face;
  P.ground = spot.support;
  G.step(1 / 60, input({ buildPressed: true }));
  assert.equal(state.bridges.length, 1);
  assert.equal(state.materials.wood, 0);
  assert.equal(state.materials.stone, 0);
  const bridge = state.bridges[0].platform;
  assert.equal(bridge.hidden, true, 'el pintor genérico no la convierte en un piso opaco');
  assert.equal(bridge.draw, false);
  assert.ok(W.platforms.includes(bridge));
  assert.ok(G.drainEvents().some((e) => e.type === 'robloxBridgeBuilt'));

  const traveler = NS.Physics.createPlayer((bridge.x1 + bridge.x2) / 2, bridge.y - 100);
  for (let i = 0; i < 120; i++) {
    W.t += 1 / 60;
    NS.Physics.updatePlatforms(W, W.t, 1 / 60);
    NS.Physics.stepPlayer(traveler, W, input(), 1 / 60, []);
  }
  assert.equal(traveler.ground, bridge, 'la plataforma construida sostiene al jugador con gravedad real');
  const startX = traveler.x;
  for (let i = 0; i < 16; i++) {
    W.t += 1 / 60;
    NS.Physics.updatePlatforms(W, W.t, 1 / 60);
    NS.Physics.stepPlayer(traveler, W, input({ right: true }), 1 / 60, []);
  }
  assert.ok(traveler.x > startX + 10, 'el jugador puede avanzar sobre el puente');
  assert.equal(traveler.ground, bridge);
});

test('seis puentes bloquean nuevas construcciones incluso si quedan materiales', () => {
  const G = parafalls(), spot = bridgeSpot(G), state = G.robloxBuild;
  const P = NS.Physics.createPlayer(spot.x, spot.y - 31);
  P.face = spot.face;
  P.ground = spot.support;
  state.materials.wood = 12;
  state.materials.stone = 12;
  state.bridges = Array.from({ length: NS.ParafallsBuild.MAX_BRIDGES }, (_, i) => ({ id: i + 1 }));
  const result = NS.ParafallsBuild.placeBridge(state, G.world, P, 0);
  assert.equal(result.ok, false);
  assert.equal(result.reason, 'limit');
});

test('el resorte Roblox consume madera, piedra y studs y activa el rebote de la física real', () => {
  const G = parafalls(), W = G.world, state = G.robloxBuild, spot = springSpot(G), P = G.P;
  state.materials.wood = 3;
  state.materials.stone = 1;
  state.studs = 2;
  P.x = spot.x;
  P.y = spot.y - P.h / 2;
  P.vx = P.vy = 0;
  P.face = spot.face;
  P.ground = spot.support;
  G.step(1 / 60, input({ springPressed: true }));
  assert.equal(state.springPads.length, 1);
  assert.deepEqual(state.materials, { wood: 0, stone: 0 });
  assert.equal(state.studs, 0);
  const pad = state.springPads[0].platform;
  assert.equal(pad.kind, 'bounce', 'reutiliza el rebote nativo de la física');
  assert.equal(pad.hidden, true);
  assert.ok(W.platforms.includes(pad));
  assert.ok(G.drainEvents().some((e) => e.type === 'robloxSpringBuilt'));

  P.x = (pad.x1 + pad.x2) / 2;
  P.y = pad.y - 105;
  P.vx = P.vy = 0;
  P.ground = null;
  let bounced = false;
  for (let i = 0; i < 120 && !bounced; i++) {
    G.step(1 / 60, input());
    const events = G.drainEvents();
    bounced = events.some((e) => e.type === 'sfx' && e.name === 'bounce');
  }
  assert.equal(bounced, true, 'al aterrizar en el resorte emite el evento de rebote');
  assert.ok(P.vy < 0, 'el resorte lanza al jugador hacia arriba');
  assert.equal(P.ground, null);
});

test('el resorte exige materiales/studs y respeta el límite de construcciones', () => {
  const G = parafalls(), W = G.world, state = G.robloxBuild, spot = springSpot(G);
  const P = NS.Physics.createPlayer(spot.x, spot.y - 31);
  P.face = spot.face;
  P.ground = spot.support;
  assert.equal(NS.ParafallsBuild.placeSpringPad(state, W, P, 0).reason, 'springMaterials');
  state.materials.wood = 3; state.materials.stone = 1; state.studs = 2;
  state.springPads = Array.from({ length: NS.ParafallsBuild.MAX_SPRING_PADS }, (_, i) => ({ id: i + 1 }));
  assert.equal(NS.ParafallsBuild.placeSpringPad(state, W, P, 0).reason, 'springLimit');
});
