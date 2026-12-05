/* Parafalls Roblox · recolección de studs, props rompibles, puentes y resortes (mecánicas aisladas). */
(function (root) {
  'use strict';
  const NS = root.CAMION = root.CAMION || {};
  const ART_SCALE = 1.2;
  const MAX_MATERIALS = 12;
  const MAX_STUDS = 12;
  const MAX_BRIDGES = 6;
  const MAX_SPRING_PADS = 2;
  const BRIDGE_W = 120;
  const BRIDGE_OVERLAP = 16;
  const BRIDGE_REACH = 92;
  const SPRING_W = 76;
  const SPRING_REACH = 70;
  const BRIDGE_COST = Object.freeze({ wood: 2, stone: 1 });
  const SPRING_COST = Object.freeze({ wood: 3, stone: 1, studs: 2 });
  const PLACEMENTS = Object.freeze([
    { scene: 0, x: 882, y: 330, sprite: 'wood_crate', material: 'wood', amount: 2, studs: 1, w: 56, h: 58 },
    { scene: 0, x: 800, y: 330, sprite: 'crystal_rock', material: 'stone', amount: 1, studs: 1, w: 68, h: 62 },
    { scene: 0, x: 878, y: 1475, sprite: 'gold_ore', material: 'stone', amount: 2, studs: 2, w: 64, h: 60 },
    { scene: 1, x: 887, y: 350, sprite: 'wood_crate', material: 'wood', amount: 2, studs: 1, w: 56, h: 58 },
    { scene: 1, x: 750, y: 350, sprite: 'crystal_rock', material: 'stone', amount: 1, studs: 1, w: 68, h: 62 },
    { scene: 2, x: 166, y: 159, sprite: 'wood_crate', material: 'wood', amount: 2, studs: 1, w: 56, h: 58 },
    { scene: 2, x: 200, y: 1001, sprite: 'gold_ore', material: 'stone', amount: 2, studs: 2, w: 64, h: 60 },
    { scene: 2, x: 760, y: 1006, sprite: 'brick_pile', material: 'stone', amount: 2, studs: 1, w: 66, h: 58 }
  ]);

  function isParafallsWorld(W) {
    return !!W && Array.isArray(W.scenes) && W.scenes.length === 3 &&
      W.scenes.every((scene, i) => scene.def && scene.def.id === 'parafalls_' + (i + 1));
  }

  function create(W) {
    if (!isParafallsWorld(W)) return null;
    const state = {
      props: [], bridges: [], springPads: [], studDrops: [], studs: 0,
      materials: { wood: 0, stone: 0 }, maxMaterials: MAX_MATERIALS,
      maxStuds: MAX_STUDS, maxBridges: MAX_BRIDGES, maxSpringPads: MAX_SPRING_PADS, nextDropId: 1
    };
    for (let i = 0; i < PLACEMENTS.length; i++) {
      const spec = PLACEMENTS[i], scene = W.scenes[spec.scene];
      const scale = scene.scale * ART_SCALE;
      const x = scene.x0 + spec.x * scale;
      const artY = scene.startY + spec.y * scale;
      const surface = scene.surfaces.find((p) => p.region === 'main' && Math.abs(p.y - artY) <= 2 && x >= p.x1 && x <= p.x2);
      if (!surface) continue;
      const solid = {
        id: 'parafalls:roblox:' + i, kind: 'robloxProp', x1: x - 16, x2: x + 16,
        y1: surface.y - Math.min(44, spec.h * 0.72), y2: surface.y + 1,
        y: surface.y - Math.min(44, spec.h * 0.72), scene: spec.scene, region: 'main',
        theme: scene.theme, draw: false, solid: true, robloxProp: true, broken: false
      };
      W.solids.push(solid);
      state.props.push(Object.assign({}, spec, { id: solid.id, x, y: surface.y, scene: spec.scene, solid, broken: false }));
    }
    return state;
  }

  function harvest(state, prop) {
    if (!state || !prop || prop.broken) return null;
    const current = state.materials[prop.material] || 0;
    const amount = Math.min(prop.amount, MAX_MATERIALS - current);
    if (amount <= 0) return { ok: false, reason: 'full', prop, amount: 0 };
    prop.broken = true;
    if (prop.solid) prop.solid.broken = true;
    state.materials[prop.material] = current + amount;
    const studsDropped = Math.max(1, prop.studs || 1);
    for (let i = 0; i < studsDropped; i++) {
      state.studDrops.push({
        id: 'parafalls:stud:' + state.nextDropId++, scene: prop.scene,
        x: prop.x + (i - (studsDropped - 1) / 2) * 22,
        y: prop.y - 34 - (i % 2) * 8, amount: 1, got: false
      });
    }
    return { ok: true, prop, material: prop.material, amount, studsDropped, materials: Object.assign({}, state.materials) };
  }

  function breakNearest(state, P, sceneIndex) {
    if (!state || !P) return null;
    let best = null, bestScore = Infinity;
    const face = P.face < 0 ? -1 : 1;
    const foot = P.y + P.h / 2;
    for (const prop of state.props) {
      if (prop.broken || prop.scene !== sceneIndex) continue;
      const dx = (prop.x - P.x) * face;
      const dy = Math.abs(prop.y - foot);
      if (dx < -16 || dx > 112 || dy > 92) continue;
      const score = Math.max(0, dx) + dy * 0.35;
      if (score < bestScore) { best = prop; bestScore = score; }
    }
    return best ? harvest(state, best) : null;
  }

  function breakSolid(state, solid) {
    if (!state || !solid || !solid.robloxProp) return null;
    return harvest(state, state.props.find((prop) => prop.id === solid.id));
  }

  function collectStuds(state, P, sceneIndex) {
    if (!state || !P || state.studs >= MAX_STUDS) return { amount: 0, total: state ? state.studs : 0, drops: [] };
    const collected = [];
    for (const drop of state.studDrops) {
      if (drop.got || drop.scene !== sceneIndex) continue;
      const py = P.y + P.h * 0.2;
      if (Math.hypot(P.x - drop.x, py - drop.y) > 38) continue;
      const amount = Math.min(drop.amount, MAX_STUDS - state.studs);
      if (amount <= 0) break;
      drop.got = true;
      state.studs += amount;
      collected.push(drop);
      if (state.studs >= MAX_STUDS) break;
    }
    return { amount: collected.reduce((n, d) => n + d.amount, 0), total: state.studs, drops: collected };
  }

  function placeBridge(state, W, P, sceneIndex) {
    if (!state || !W || !P) return { ok: false, reason: 'inactive' };
    if (state.bridges.length >= MAX_BRIDGES) return { ok: false, reason: 'limit' };
    if ((state.materials.wood || 0) < BRIDGE_COST.wood || (state.materials.stone || 0) < BRIDGE_COST.stone)
      return { ok: false, reason: 'materials' };
    const support = P.ground;
    if (!support || support.solid || support.gone || support.region !== 'main' || support.scene !== sceneIndex || P.water || P.rope || P.zip)
      return { ok: false, reason: 'ground' };
    const face = P.face < 0 ? -1 : 1;
    const edge = face > 0 ? support.x2 : support.x1;
    if (Math.abs(edge - P.x) > BRIDGE_REACH) return { ok: false, reason: 'edge' };
    const x1 = face > 0 ? edge - BRIDGE_OVERLAP : edge + BRIDGE_OVERLAP - BRIDGE_W;
    const x2 = x1 + BRIDGE_W;
    if (x1 < W.bounds.x1 + 8 || x2 > W.bounds.x2 - 8) return { ok: false, reason: 'bounds' };
    const y = support.y;
    for (const pl of W.platforms) {
      if (pl === support || pl.gone || pl.region !== 'main' || pl.scene !== sceneIndex || Math.abs(pl.y - y) > 12) continue;
      const overlap = Math.min(x2, pl.x2) - Math.max(x1, pl.x1);
      if (overlap > 38) return { ok: false, reason: 'occupied' };
    }
    for (const solid of W.solids) {
      if (solid.broken || solid.open || solid.region !== 'main' || solid.scene !== sceneIndex) continue;
      const overlap = Math.min(x2, solid.x2) - Math.max(x1, solid.x1);
      if (overlap > 12 && solid.y1 < y && solid.y2 > y - 14) return { ok: false, reason: 'occupied' };
    }
    const bridge = {
      id: 'parafalls:bridge:' + (state.bridges.length + 1), kind: 'robloxBuild',
      x1, x2, y, h: 12, w: BRIDGE_W, prevY: y, sortY: y, dx: 0, dy: 0,
      drop: true, draw: false, hidden: true, painted: true, region: 'main', scene: sceneIndex,
      theme: W.scenes[sceneIndex].theme, robloxBuild: true
    };
    let at = W.platforms.findIndex((pl) => pl.sortY > y);
    if (at < 0) at = W.platforms.length;
    W.platforms.splice(at, 0, bridge);
    W._dynN = -1;
    state.materials.wood -= BRIDGE_COST.wood;
    state.materials.stone -= BRIDGE_COST.stone;
    const placed = { platform: bridge, scene: sceneIndex, sprite: 'wood_bridge' };
    state.bridges.push(placed);
    return { ok: true, bridge: placed, materials: Object.assign({}, state.materials) };
  }

  function placeSpringPad(state, W, P, sceneIndex) {
    if (!state || !W || !P) return { ok: false, reason: 'inactive' };
    if (state.springPads.length >= MAX_SPRING_PADS) return { ok: false, reason: 'springLimit' };
    if ((state.materials.wood || 0) < SPRING_COST.wood || (state.materials.stone || 0) < SPRING_COST.stone || (state.studs || 0) < SPRING_COST.studs)
      return { ok: false, reason: 'springMaterials' };
    const support = P.ground;
    if (!support || support.solid || support.gone || support.region !== 'main' || support.scene !== sceneIndex || P.water || P.rope || P.zip)
      return { ok: false, reason: 'ground' };
    const face = P.face < 0 ? -1 : 1;
    const center = P.x + face * SPRING_REACH;
    const x1 = center - SPRING_W / 2, x2 = center + SPRING_W / 2;
    if (x1 < support.x1 + 4 || x2 > support.x2 - 4) return { ok: false, reason: 'springSpace' };
    if (x1 < W.bounds.x1 + 8 || x2 > W.bounds.x2 - 8) return { ok: false, reason: 'bounds' };
    const y = support.y - 16;
    for (const pl of W.platforms) {
      if (pl === support || pl.gone || pl.region !== 'main' || pl.scene !== sceneIndex || Math.abs(pl.y - y) > 12) continue;
      const overlap = Math.min(x2, pl.x2) - Math.max(x1, pl.x1);
      if (overlap > 28) return { ok: false, reason: 'occupied' };
    }
    for (const solid of W.solids) {
      if (solid.broken || solid.open || solid.region !== 'main' || solid.scene !== sceneIndex) continue;
      const overlap = Math.min(x2, solid.x2) - Math.max(x1, solid.x1);
      if (overlap > 12 && solid.y1 < y && solid.y2 > y - 18) return { ok: false, reason: 'occupied' };
    }
    const pad = {
      id: 'parafalls:spring:' + (state.springPads.length + 1), kind: 'bounce',
      x1, x2, y, h: 14, w: SPRING_W, prevY: y, sortY: y, dx: 0, dy: 0,
      drop: true, draw: false, hidden: true, painted: true, region: 'main', scene: sceneIndex,
      theme: W.scenes[sceneIndex].theme, robloxBuild: true, robloxSpring: true
    };
    let at = W.platforms.findIndex((pl) => pl.sortY > y);
    if (at < 0) at = W.platforms.length;
    W.platforms.splice(at, 0, pad);
    W._dynN = -1;
    state.materials.wood -= SPRING_COST.wood;
    state.materials.stone -= SPRING_COST.stone;
    state.studs -= SPRING_COST.studs;
    const placed = { platform: pad, scene: sceneIndex, sprite: 'spring_pad' };
    state.springPads.push(placed);
    return { ok: true, pad: placed, materials: Object.assign({}, state.materials), studs: state.studs };
  }

  NS.ParafallsBuild = {
    create, breakNearest, breakSolid, collectStuds, placeBridge, placeSpringPad, isParafallsWorld,
    MAX_MATERIALS, MAX_STUDS, MAX_BRIDGES, MAX_SPRING_PADS, BRIDGE_COST, SPRING_COST, PLACEMENTS
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
