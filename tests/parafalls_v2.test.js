const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const NS = require('./helpers').load();
const ROOT = path.join(__dirname, '..');
const mission = NS.LEVELS.MISSIONS.find((m) => m.id === 'parafalls');
const assets = 'assets/scenes/waterfalls/parafalls_v2/';

function webpSize(file) {
  const b = fs.readFileSync(file);
  assert.equal(b.toString('ascii', 0, 4), 'RIFF');
  assert.equal(b.toString('ascii', 8, 12), 'WEBP');
  for (let p = 12; p + 8 <= b.length;) {
    const type = b.toString('ascii', p, p + 4), n = b.readUInt32LE(p + 4), q = p + 8;
    if (type === 'VP8X' && n >= 10) return [b.readUIntLE(q + 4, 3) + 1, b.readUIntLE(q + 7, 3) + 1];
    if (type === 'VP8 ' && n >= 10 && b[q + 3] === 0x9d && b[q + 4] === 1 && b[q + 5] === 0x2a) return [b.readUInt16LE(q + 6) & 0x3fff, b.readUInt16LE(q + 8) & 0x3fff];
    if (type === 'VP8L' && n >= 5) { const bits = b.readUInt32LE(q + 1); return [(bits & 0x3fff) + 1, ((bits >>> 14) & 0x3fff) + 1]; }
    p = q + n + (n & 1);
  }
  throw new Error(`WebP sin dimensiones reconocibles: ${file}`);
}

// V59.4: cinco tramos sobre las tres láminas; la 1 y la 2 se repiten espejadas (LA GARGANTA, EL FONDO DE LA BARRANCA).
const PAGES = [[1, false], [2, false], [1, true], [2, true], [3, false]];
test('Parafalls V2: tres escenas y seis capas RGBA existen y las páginas conservan su tamaño fuente', () => {
  assert.ok(mission, 'misión registrada');
  assert.equal(mission.levels.length, 5);
  assert.deepEqual(mission.levels.map((l) => [l.map.worldArt.page, l.map.worldArt.flip]), PAGES);
  assert.deepEqual(mission.levels.map((l) => l.label), ['EL DESCENSO INICIAL', 'LAS CASCADAS MEDIAS', 'LA GARGANTA', 'EL FONDO DE LA BARRANCA', 'LA PLATAFORMA FINAL']);
  mission.levels.forEach((l, i) => assert.ok(l.map.worldArt.pages.includes(`scene_0${PAGES[i][0]}.webp`)));
  for (let i = 1; i <= 3; i++) {
    const scene = `${assets}scene_0${i}.webp`;
    assert.deepEqual(webpSize(path.join(ROOT, scene)), [941, 1672]);
    for (const layer of ['atmosphere', 'foreground']) {
      const file = path.join(ROOT, assets, 'depth', `${layer}_0${i}.webp`);
      assert.ok(fs.existsSync(file) && fs.statSync(file).size > 10_000, `${layer} página ${i}`);
      assert.deepEqual(webpSize(file), [941, 1672]);
    }
  }
  const html = fs.readFileSync(path.join(ROOT, 'Se_Me_Fue_El_Camion.html'), 'utf8');
  assert.ok(html.indexOf('js/core/parafalls_data.js') < html.indexOf('js/core/levels.js'), 'datos cargados antes del registro de niveles');
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  for (let i = 1; i <= 3; i++) {
    assert.ok(sw.includes(`${assets}scene_0${i}.webp`), `precarga escena ${i}`);
    for (const layer of ['atmosphere', 'foreground']) assert.ok(sw.includes(`${assets}depth/${layer}_0${i}.webp`), `precarga ${layer} ${i}`);
  }
});

// V58.8.30: Parafalls es el último capítulo de la historia (va después de la Luna, con escena puente, y su final lleva
// al epílogo de Puente Grande), así que la guía ya no la presenta como misión adicional.
test('Parafalls: la guía la presenta como parte de la historia, después de la Luna y hasta Puente Grande', () => {
  const ui = fs.readFileSync(path.join(ROOT, 'js/app/ui.js'), 'utf8');
  assert.match(ui, /la Luna y las cascadas de Parafalls, hasta Puente Grande/);
  assert.doesNotMatch(ui, /Parafalls, una misión adicional/);
  assert.match(ui, /Los tramos ya superados se pueden repetir desde el menú/);
  assert.doesNotMatch(ui, /Cruza cuatro misiones/);
  // Y así funciona el juego: ganar la Luna abre Parafalls y la escena final se gana al terminarla.
  const M = NS.LEVELS.MISSIONS;
  assert.equal(M[M.length - 1].id, 'parafalls');
  assert.equal(M[M.findIndex((m) => m.id === 'espacial') + 1].id, 'parafalls');
});

test('Parafalls V2: trazado y puntos de control están en el arte y con hitboxes no dibujadas', () => {
  assert.ok(mission);
  for (let i = 0; i < mission.levels.length; i++) {
    const level = mission.levels[i], map = level.map, trace = NS.LEVELS.PARAFALLS_DATA, [page, flip] = PAGES[i];
    assert.equal(map.worldArt.width, 941);
    assert.equal(map.worldArt.pageH, 1672);
    assert.ok(level.seamlessPainted);
    const starts = map.surfaces.filter((s) => s.start), exits = map.surfaces.filter((s) => s.exit);
    assert.equal(starts.length, 1, `inicio único tramo ${i + 1}`);
    assert.equal(exits.length, 1, `salida única tramo ${i + 1}`);
    const declared = trace.platforms.filter((p) => p.page === page);
    // Las repisas del paquete más los islotes pintados que no tenían colisión (V59.4), nada más.
    assert.equal(map.surfaces.filter((s) => !s.island).length, declared.length, 'el runtime no duplica las plataformas declaradas');
    assert.ok(map.surfaces.every((s) => s.x1 >= 0 && s.x2 <= map.width && s.x2 > s.x1 && Number.isFinite(s.y)), 'todas las hitboxes quedan dentro de la ilustración');
    assert.ok(map.surfaces.every((s) => !s.gen), 'todas las hitboxes del mapa son geometría fuente revisada');
    assert.ok(declared.length > 10);
    for (const p of declared) {
      const x1 = flip ? 941 - (p.x + p.w) : p.x;
      const surface = map.surfaces.find((s) => Math.abs(s.x1 - Math.round(x1 * 1.2)) <= 1 && Math.abs(s.y - Math.round((p.y - (page - 1) * 1672) * 1.2)) <= 1);
      assert.ok(surface, `plataforma ${p.id} transformada exactamente desde la fuente (tramo ${i + 1})`);
    }
  }
});

test('Parafalls V2: el runtime inicia en cada checkpoint con física real y no genera escaleras entre láminas', () => {
  assert.ok(mission);
  const G = NS.Game.createGame({});
  G.setView(390, 844);
  G.newRun({ mission: NS.LEVELS.MISSIONS.indexOf(mission), difficulty: 'normal', seed: 821 });
  const n = mission.levels.length;
  assert.equal(G.world.scenes.length, 5);
  assert.equal(G.world.scenes.map((s) => s.def.id).join(','), 'parafalls_1,parafalls_2,parafalls_garganta,parafalls_fondo,parafalls_3');
  assert.equal(G.world.checkpoints.length, n);
  assert.ok(!G.world.platforms.some((p) => p.transition), 'no se generan peldaños artificiales entre escenas pintadas');
  for (let i = 0; i < n; i++) {
    const cp = G.world.checkpoints[i];
    assert.equal(cp.scene, i);
    assert.equal(cp.plat, G.world.scenes[i].startPlatform);
    assert.ok(G.world.scenes[i].surfaces.every((s) => s.hidden && !s.draw), 'las colisiones pintadas permanecen invisibles en gameplay');
    assert.ok(G.world.scenes[i].surfaces.some((s) => s === G.world.scenes[i].exitPlatform && s.exit));
  }
  assert.equal(G.P.ground, G.world.checkpoints[0].plat);
  for (let i = 0; i < 180; i++) G.step(1 / 60, { left: false, right: false, jumpPressed: false, jumpHeld: false, dashPressed: false, downPressed: false });
  assert.equal(G.P.ground, G.world.checkpoints[0].plat, 'Sofía permanece apoyada con el timestep real');
  assert.ok(Number.isFinite(G.P.x) && Number.isFinite(G.P.y));
  assert.deepEqual(G.world.scenes.map((s) => s.def.storyIndex), [18, 19, 23, 24, 20]);
  for (const s of G.world.scenes) assert.ok(NS.STORY.CHAPTERS[s.def.storyIndex] && NS.STORY.SIGNS.story[s.def.storyIndex], `capítulo y letrero de ${s.def.id}`);
  for (const s of G.world.scenes) assert.ok(NS.Contracts.PLAN[s.def.id], `contrato de ${s.def.id}`);
});

// V59.4: retos de la barranca en los cinco tramos.
test('Parafalls V59.4: cada tramo trae tirolesas y la barranca suma losas que se caen, piedra móvil y tablones', () => {
  const G = NS.Game.createGame({}); G.setView(390, 844);
  G.newRun({ mission: NS.LEVELS.MISSIONS.indexOf(mission), difficulty: 'normal', seed: 821 });
  const W = G.world;
  for (const sc of W.scenes) {
    const zips = W.zips.filter((z) => z.ay >= sc.startY && z.ay < sc.endY);
    assert.ok(zips.length >= 1, `${sc.def.id}: al menos una tirolesa`);
    assert.ok(zips.every((z) => z.look === 'bejuco' && !z.painted), 'las tirolesas son de bejuco y se dibujan');
  }
  const crumbles = W.platforms.filter((p) => p.kind === 'crumble');
  assert.ok(crumbles.length >= 12 && crumbles.every((p) => p.look === 'runa' && p.draw), 'losas de runa dibujadas');
  assert.ok(W.platforms.some((p) => p.kind === 'moving' && p.look === 'roca'), 'piedra flotante que va y viene');
  const planks = W.platforms.filter((p) => p.kind === 'thin' && p.hidden);
  assert.ok(planks.length >= 9 && planks.every((p) => p.drop), 'los puentes colgantes pintados se pisan y se atraviesan con BAJAR');
  assert.ok(W.bounds.worldEnd > 8000, 'la barranca mide más que las tres láminas de antes (4 935 u)');
});

test('Parafalls V2: las salidas, los checkpoints y cada reto son alcanzables con la física real', () => {
  assert.ok(mission);
  const G = NS.Game.createGame({}); G.setView(390, 844);
  G.newRun({ mission: NS.LEVELS.MISSIONS.indexOf(mission), difficulty: 'normal', seed: 821 });
  const W = G.world, land = W.platforms.filter((p) => p.region === 'main' && !p.transition);
  const crumbles = land.filter((p) => p.kind === 'crumble'), used = new Set();
  // Cuenta donde Sofía queda DE PIE y quieta (no el primer roce: si sigue corriendo puede salirse por la orilla).
  const outgoing = (src) => {
    const found = new Set(), w = src.x2 - src.x1;
    for (const fraction of w > 200 ? [0.05, 0.25, 0.5, 0.75, 0.95] : [0.1, 0.5, 0.9]) for (const dir of [-1, 0, 1])
      for (const hold of dir ? [12, 30, 60, 110] : [0]) for (const jump of [false, true]) for (const down of src.drop && !jump ? [false, true] : [false]) {
        for (const c of crumbles) { c.crState = 'solid'; c.crT = 0; c.gone = false; }
        const P = NS.Physics.createPlayer(src.x1 + w * fraction, src.y); P.ground = src;
        for (let t = 0; t < 420; t++) {
          W.t = (t + 1) / 60; NS.Physics.updatePlatforms(W, W.t, 1 / 60);
          const ev = NS.Physics.stepPlayer(P, W, { left: dir < 0 && t < hold, right: dir > 0 && t < hold, jumpPressed: jump && t === 0, jumpHeld: jump && t < 24,
            downPressed: down && t === 0, downHeld: down && t < 10, dashPressed: false }, 1 / 60, []);
          for (const e of ev) if (e.type === 'zipGrab') used.add(e.zip);
          if (P.ground && P.ground.kind === 'crumble') used.add(P.ground);
          if (P.ground && P.ground !== src && (P.ground.kind === 'crumble' || P.ground.kind === 'moving')) { found.add(P.ground); break; }
          if (t >= hold && P.ground && !P.zip && !P.rope && Math.abs(P.vx) < 20 && P.ground !== src) { found.add(P.ground); break; }
          if (P.y > W.bounds.streetY || t > hold + 150 && P.ground === src) break;
        }
      }
    return [...found];
  };
  const reached = new Set([W.scenes[0].startPlatform]), queue = [W.scenes[0].startPlatform];
  while (queue.length) for (const next of outgoing(queue.shift())) if (!reached.has(next)) { reached.add(next); queue.push(next); }
  assert.ok(W.scenes.every((scene) => reached.has(scene.exitPlatform)), 'las cinco salidas se alcanzan desde el checkpoint inicial');
  assert.ok(W.checkpoints.slice(1).every((checkpoint) => reached.has(checkpoint.plat)), 'la ruta conecta los cuatro checkpoints siguientes');
  assert.ok(W.zips.every((z) => used.has(z)), 'cada tirolesa se puede agarrar desde la ruta');
  assert.ok(crumbles.every((c) => used.has(c)), 'cada losa que se cae se puede pisar desde la ruta');
  assert.ok(land.filter((p) => p.kind === 'moving').every((p) => reached.has(p)), 'la piedra móvil se alcanza');
});

test('Parafalls V2: el renderer registra un grupo de parallax por página', () => {
  const render = fs.readFileSync(path.join(ROOT, 'js/app/render.js'), 'utf8');
  assert.match(render, /cascadas_01m:\s*waterfallDepth\(1, true\)/);
  assert.match(render, /cascadas_02m:\s*waterfallDepth\(2, true\)/);
  assert.match(render, /if \(cfg\.flip\) \{ x\.translate\(c\.width, 0\); x\.scale\(-1, 1\); \}/, 'capas espejadas');
  assert.match(render, /sh > 0 && A\.flip/, 'lámina espejada');
  for (const t of mission.levels.map((l) => l.theme)) assert.match(render, new RegExp(`${t}:\\s*waterfallDepth`), t);
  for (let i = 1; i <= 3; i++) {
    assert.match(render, new RegExp(`cascadas_0${i}:\\s*waterfallDepth\\(${i}\\)`));
    assert.match(render, /depth\/atmosphere_0\$\{page\}\.webp/);
    assert.match(render, /depth\/foreground_0\$\{page\}\.webp/);
  }
});
