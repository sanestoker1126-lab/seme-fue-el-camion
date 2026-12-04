// Recorrido de toda la interfaz en un tamaño de pantalla: menú, opciones, tienda, guía, HUD en cada mundo, pausa,
// resultados (victoria, misión fallida, derrota), Calzada (HUD y resultado), tarjeta de jefe y letrero de capítulo.
// Además mide desbordes: elementos visibles que se salen de la pantalla o textos recortados (scrollWidth > clientWidth).
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const out = process.argv[2], ROOT = process.env.ROOT || path.resolve(__dirname, '..', '..');
const [W, H] = (process.argv[3] || '1280x720').split('x').map(Number);
const ONLY = process.argv[4] ? process.argv[4].split(',') : null;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.json': 'application/json', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.webmanifest': 'application/manifest+json' };
const mobile = W < 1000;
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.route('http://camion.local/**', (route) => {
    const u = new URL(route.request().url()); const f = path.join(ROOT, decodeURIComponent(u.pathname));
    if (!fs.existsSync(f) || !fs.statSync(f).isFile()) return route.fulfill({ status: 404, body: '' });
    route.fulfill({ status: 200, contentType: TYPES[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) });
  });
  if (process.env.BIG) await page.addInitScript(() => { try { localStorage.setItem('camion-opt-textSize', 'grande'); } catch (_) {} });
  await page.goto('http://camion.local/Se_Me_Fue_El_Camion.html?qa=1&manual=1');
  await page.waitForFunction(() => window.CAMION_QA && !document.getElementById('start').disabled, null, { timeout: 30000 });
  await page.waitForTimeout(500);
  const audit = () => page.evaluate(([W, H]) => {
    const bad = [];
    const vis = (el) => { const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) return false; const r = el.getBoundingClientRect(); return r.width > 2 && r.height > 2; };
    for (const el of document.querySelectorAll('button, h1, h2, h3, p, span, div, small, b, li, label')) {
      if (!vis(el) || el.closest('[hidden]')) continue;
      const r = el.getBoundingClientRect();
      const id = el.id || (el.className && typeof el.className === 'string' ? '.' + el.className.split(' ')[0] : el.tagName);
      if (el.children.length === 0 && el.textContent.trim() && (el.scrollWidth > el.clientWidth + 2) && getComputedStyle(el).overflow !== 'visible') bad.push('recortado ' + id + ' «' + el.textContent.trim().slice(0, 30) + '»');
      if ((r.right > W + 2 || r.left < -2 || r.bottom > H + 2) && el.matches('button, h1, p, .panel *') && !el.closest('#game')) bad.push('fuera ' + id + ' [' + Math.round(r.left) + ',' + Math.round(r.top) + ',' + Math.round(r.right) + ',' + Math.round(r.bottom) + ']');
    }
    // botones táctiles demasiado chicos (< 36 px)
    for (const b of document.querySelectorAll('button')) {
      if (!vis(b) || b.closest('[hidden]')) continue;
      const r = b.getBoundingClientRect();
      if (r.height < 30 || r.width < 30) bad.push('botón chico ' + (b.id || b.textContent.trim().slice(0, 16)) + ' ' + Math.round(r.width) + '×' + Math.round(r.height));
    }
    // botones que existen pero quedan escondidos por el desplazamiento de su panel (hay que desplazarse para verlos)
    for (const b of document.querySelectorAll('.panel button')) {
      if (!vis(b) || b.closest('[hidden]')) continue;
      const pn = b.closest('.panel'), pr = pn.getBoundingClientRect(), r = b.getBoundingClientRect();
      if (r.bottom > pr.bottom + 1 || r.top < pr.top - 1) bad.push('tapado ' + (b.id || b.textContent.trim().slice(0, 16)));
    }
    for (const pn of document.querySelectorAll('.panel')) {
      if (!vis(pn) || pn.hidden) continue;
      if (pn.scrollHeight > pn.clientHeight + 2) bad.push('panel ' + pn.id + ' se desplaza ' + pn.clientHeight + '/' + pn.scrollHeight);
    }
    const u = [...new Set(bad)];
    return [...u.filter((x) => !x.startsWith('fuera')), ...u.filter((x) => x.startsWith('fuera'))].slice(0, 40);
  }, [W, H]);
  const shots = [];
  const shot = async (name) => {
    if (ONLY && !ONLY.includes(name)) return;
    await page.waitForTimeout(350);
    await page.screenshot({ path: path.join(out, name + '.png') });
    shots.push([name, await audit()]);
  };
  const ev = (fn, arg) => page.evaluate(fn, arg);
  // 1) Menú, opciones, tienda, guía
  await shot('menu');
  await ev(() => { const b = [...document.querySelectorAll('#missions .mission')].find((x) => x.dataset.m === 'submarino'); if (b) b.click(); });
  await shot('menu_submarino');
  await ev(() => document.getElementById('btnOptions').click()); await shot('opciones');
  await ev(() => document.getElementById('optBack').click());
  await ev(() => document.getElementById('btnShop').click()); await shot('tienda');
  await ev(() => document.getElementById('shopBack').click());
  await ev(() => document.getElementById('btnHowto').click()); await shot('guia');
  await ev(() => { const b = document.getElementById('guideBack'); if (b) b.click(); });
  // 2) HUD en cada mundo (bucle manual): escuela, guadalajara, submarino (agua), espacio, parafalls
  const play = async (name, m, t, steps, setup) => {
    await ev(async ([m, t, steps, setup]) => {
      const Q = window.CAMION_QA; Q.opt.cinematics = false; Q.start(m, t, true); Q.G.godMode = true;
      await Q.R.preload(Q.R.entryArt(Q.G)).catch(() => {});
      if (setup) new Function('Q', setup)(Q);
      Q.step(steps, { right: true }); Q.draw();
    }, [m, t, steps, setup || '']);
    await page.waitForTimeout(600);
    await ev(() => window.CAMION_QA.draw());
    await shot(name);
  };
  await play('hud_escuela', 0, 0, 90);
  await play('hud_guadalajara', 1, 1, 90);
  await play('hud_submarino', 2, 1, 120);
  await play('hud_espacio', 3, 0, 90);
  await play('hud_parafalls', 4, 0, 90);
  // 3) Pausa
  await ev(() => window.CAMION_QA.togglePause()); await shot('pausa');
  await ev(() => window.CAMION_QA.togglePause());
  // 4) Resultados: misión fallida (contrato), derrota y victoria (escuela) con eventos reales del juego
  await ev(() => { const Q = window.CAMION_QA, G = Q.G; Q.ui.showGameOver({ summary: { tramo: 0, time: 83, score: 1250, gems: 12, depth: 140, items: [], totalItems: 0 }, checkpointScene: 0, contract: { reason: 'Te faltaron cristales: juntaste 9 de 15.', goal: 'MISIÓN: CRISTALES 9/15', why: 'La corriente te dejó en la isla. Junta cristales para encender las balizas y bajar al mar.' } }, G); });
  await shot('mision_fallida');
  await ev(() => { const Q = window.CAMION_QA, G = Q.G; Q.ui.showGameOver({ summary: { tramo: 1, time: 241, score: 4200, gems: 37, depth: 980, items: [], totalItems: 0 }, checkpointScene: 1 }, G); });
  await shot('derrota');
  await ev(() => {
    const Q = window.CAMION_QA, ST = window.CAMION.STORY; Q.opt.cinematics = false; Q.start(1, 12, true); Q.step(2, {}); Q.draw();
    Q.ui.showVictory({ summary: { time: 731, score: 16840, gems: 212, kills: 41, totalBosses: 1, bosses: 1, totalSecrets: 1, secrets: 1, items: [0, 1, 3], totalItems: 6, contracts: { main: 11, bonus: 7, total: 13 } },
      stars: 2, newTime: true, newScore: false, fullRun: true, ending: ST.ending(3, 6, 2, 'guadalajara'), postCredits: false, keys: 3, totalKeys: 6,
      missingKeys: [], lastMission: false, mission: 1, nextMission: 'calzada', rank: 'A', rankNew: true, banked: 212, bank: 640 });
  });
  await shot('victoria');
  await ev(() => {
    const Q = window.CAMION_QA, ST = window.CAMION.STORY; Q.start(4, 2, true); Q.step(2, {}); Q.draw();
    Q.ui.showVictory({ summary: { time: 402, score: 9120, gems: 96, kills: 18, totalBosses: 1, bosses: 1, totalSecrets: 1, secrets: 0, items: [], totalItems: 0, contracts: { main: 3, bonus: 1, total: 3 } },
      stars: 1, newTime: false, newScore: true, fullRun: true, ending: ST.ending(0, 0, 3, 'parafalls'), postCredits: false, keys: 4, totalKeys: 6,
      missingKeys: [{ name: 'Audífonos', world: 'MISIÓN 2 · GUADALAJARA', tramo: 3 }, { name: 'Suéter de la posada', world: 'MISIÓN 2 · GUADALAJARA', tramo: 9 }], lastMission: true, mission: 4, nextMission: null, rank: 'S', rankNew: false, banked: 96, bank: 1210 });
  });
  await shot('victoria_final');
  // 5) Calzada: HUD y resultado
  await ev(async () => { const Q = window.CAMION_QA; Q.opt.cinematics = false; Q.start('calzada', 0, true); await Q.R.preload(window.CAMION.ChaseRender.urls()); Q.chaseStep(160, { right: true }); Q.chaseDraw(); });
  await shot('hud_calzada');
  await ev(() => window.CAMION_QA.togglePause()); await shot('pausa_calzada');
  await ev(() => window.CAMION_QA.togglePause());
  await ev(() => { const Q = window.CAMION_QA; Q.ui.showChaseResult({ won: true, stats: { t: 312, score: 18450, takedowns: 14, jumps: 6, gems: 88, section: 4 }, stars: 3, best: { bestTime: 298, bestScore: 19020, lastRank: 'A' } }); });
  await shot('calzada_resultado');
  // 6) Tarjeta de jefe y letrero de capítulo
  await ev(() => { const Q = window.CAMION_QA; Q.menu && Q.menu(); });
  await ev(async () => { const Q = window.CAMION_QA; Q.opt.cinematics = true; Q.start(2, 2, true); });
  await ev(() => { const Q = window.CAMION_QA; if (Q.ui.showBossCinematic) Q.ui.showBossCinematic({ kind: 'poseidon' }, () => {}); });
  await shot('jefe_tarjeta');
  await ev(() => { const s = document.getElementById('bossCineSkip'); if (s) s.click(); });
  await ev(() => { const Q = window.CAMION_QA; Q.opt.cinematics = false; Q.start(1, 2, true); Q.ui.chapter && Q.ui.chapter(Q.G.world.scenes[Q.G.tramo], Q.G); Q.step(2, {}); Q.draw(); });
  await shot('capitulo');
  fs.writeFileSync(path.join(out, 'auditoria.json'), JSON.stringify({ size: [W, H], shots, errors }, null, 1));
  console.log(W + 'x' + H, 'capturas', shots.length, 'errores', errors.length);
  for (const [n, b] of shots) if (b.length) console.log(' ', n, '→', b.slice(0, 6).join(' | '));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
