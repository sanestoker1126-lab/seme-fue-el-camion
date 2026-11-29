// V58.8.42 · Robot de prueba para el mar restaurado (isla → ciudad hundida → abismo → santuario de Poseidón).
// En seco camina a la derecha: del mirador sale por la orilla y se cuelga sola de la tirolesa hasta las palmeras; de
// ahí vuelve a la izquierda, baja a los peldaños de roca y cae al agua abierta junto a la base de la roca grande (a la
// derecha de las palmeras solo hay un hueco de agua sin salida entre la roca y su base). En el agua sigue la ruta más corta de una rejilla de nado: rodea la roca grande y su base, cruza una
// brecha de la meseta de la casa-piña y esquiva las repisas sumergidas hasta la arena. Ahí pelea: se pone junto a
// Poseidón, patea y usa el dash cuando queda mareado; vencido, nada a la escotilla.
'use strict';

/** Rejilla de nado: celdas libres del cuerpo de Sofía (sólidos y repisas de la ruta principal, ensanchados). */
function swimGrid(W, P, C = 16) {
  const sea = W.waters.find((z) => z.sea && !z.room && (z.region || 'main') === 'main');
  const x0 = W.bounds.x1, y0 = sea.y + 4, cols = Math.ceil((W.bounds.x2 - x0) / C), rows = Math.ceil((W.bounds.streetY - y0) / C);
  const blocked = new Uint8Array(cols * rows), hw = P.w / 2 + 3, hh = P.h / 2 + 3;
  const mark = (ax1, ay1, ax2, ay2) => {
    const c1 = Math.max(0, Math.floor((ax1 - hw - x0) / C)), c2 = Math.min(cols - 1, Math.floor((ax2 + hw - x0) / C));
    const r1 = Math.max(0, Math.floor((ay1 - hh - y0) / C)), r2 = Math.min(rows - 1, Math.floor((ay2 + hh - y0) / C));
    for (let r = r1; r <= r2; r++) for (let c = c1; c <= c2; c++) blocked[r * cols + c] = 1;
  };
  for (const s of W.solids) if ((s.region || 'main') === 'main' && !s.open && !s.broken) mark(s.x1, s.y1, s.x2, s.y2);
  for (const p of W.platforms) if ((p.region || 'main') === 'main' && p.kind !== 'mover') mark(p.x1, p.y, p.x2, p.y + (p.h || 10));
  const cell = (x, y) => [Math.max(0, Math.min(cols - 1, Math.floor((x - x0) / C))), Math.max(0, Math.min(rows - 1, Math.floor((y - y0) / C)))];
  const center = (c, r) => [x0 + (c + 0.5) * C, y0 + (r + 0.5) * C];
  return { cols, rows, blocked, cell, center };
}

/** Camino de celdas (BFS de 8 vecinos sin cortar esquinas) desde (x, y) a la celda libre más cercana al destino. */
function swimPath(g, from, to) {
  const { cols, rows, blocked } = g, N = cols * rows, prev = new Int32Array(N).fill(-1);
  const near = ([c, r]) => {   // la celda libre más cercana (por si el punto cae dentro de un sólido ensanchado)
    for (let d = 0; d < 12; d++) for (let dr = -d; dr <= d; dr++) for (let dc = -d; dc <= d; dc++) {
      const cc = c + dc, rr = r + dr;
      if (cc >= 0 && rr >= 0 && cc < cols && rr < rows && !blocked[rr * cols + cc]) return rr * cols + cc;
    }
    return r * cols + c;
  };
  const s = near(g.cell(from.x, from.y)), t = near(g.cell(to.x, to.y)), q = [s];
  prev[s] = s;
  for (let h = 0; h < q.length && prev[t] < 0; h++) {
    const i = q[h], c = i % cols, r = (i / cols) | 0;
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      const cc = c + dc, rr = r + dr;
      if (cc < 0 || rr < 0 || cc >= cols || rr >= rows) continue;
      const j = rr * cols + cc;
      if (blocked[j] || prev[j] >= 0) continue;
      if (dr && dc && (blocked[r * cols + cc] || blocked[rr * cols + c])) continue;
      prev[j] = i; q.push(j);
    }
  }
  if (prev[t] < 0) return null;
  const out = [];
  for (let i = t; i !== s; i = prev[i]) out.push(g.center(i % cols, (i / cols) | 0));
  return out.reverse();
}

/** Juega la misión del mar hasta la victoria (o hasta `maxFrames`). Devuelve los tramos visitados y el jefe. */
function playSea(G, input, dt, maxFrames = 40000) {
  const W = G.world, P = G.P, a = W.poseidonArena, b = W.foes.find((f) => f.id === a.bossId), visited = new Set();
  const grid = swimGrid(W, P), S0 = W.scenes[0], px = S0.scale * S0.map.worldArt.px;
  const palms = S0.startY + 660 * px;                                  // repisa de las palmeras (fin de la tirolesa)
  let path = null, k = 0, replan = 0;
  for (let i = 0; i < maxFrames && G.state === 'playing'; i++) {
    let x, y;
    if (!P.water) { x = P.y + P.h / 2 < palms ? W.bounds.x2 : W.bounds.x1; y = P.y; }   // isla: tirolesa y luego al agua
    else if (P.y < a.entryY + 40) {
      if (!path || --replan <= 0 || (path[k] && Math.hypot(path[k][0] - P.x, path[k][1] - P.y) > 90)) {
        path = swimPath(grid, P, { x: a.x, y: a.entryY + 110 }) || [[a.x, a.entryY + 110]];
        k = 0; replan = 90;
      }
      while (k < path.length - 1 && Math.hypot(path[k][0] - P.x, path[k][1] - P.y) < 14) k++;
      [x, y] = path[Math.min(path.length - 1, k + 1)] || path[k];
    } else { x = b.dead ? a.x : b.x - 66; y = b.dead ? a.bottom - 50 : b.y; }
    const dx = x - P.x, dy = y - P.y;
    G.step(dt, input({
      right: dx > 6, left: dx < -6, downHeld: !!P.water && dy > 6, upHeld: !!P.water && dy < -6,
      kickPressed: !b.dead && P.y >= a.entryY && Math.abs(P.x - b.x) < 120,
      dashPressed: !b.dead && b.state === 'dizzy' && Math.abs(dx) < 80 && Math.abs(dy) < 55
    }));
    visited.add(G.tramo);
  }
  return { visited: [...visited], boss: b };
}

module.exports = { swimGrid, swimPath, playSea };
