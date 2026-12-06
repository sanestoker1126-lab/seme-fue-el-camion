// QA del mando con un control estándar simulado (navigator.getGamepads reemplazado antes de cargar el juego).
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = process.env.ROOT || path.resolve(__dirname, '..', '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.json': 'application/json', '.mp3': 'audio/mpeg' };
const A = 0, B = 1, X = 2, Y = 3, START = 9, UP = 12, DOWN = 13, LEFT = 14, RIGHT = 15;
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript(() => {
    const pad = { id: 'Mando de prueba (STANDARD GAMEPAD)', index: 0, connected: true, mapping: 'standard', timestamp: 0,
      axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 })) };
    window.__pad = pad;
    Object.defineProperty(navigator, 'getGamepads', { value: () => [pad, null, null, null], configurable: true });
  });
  await page.route('http://camion.local/**', (route) => {
    const u = new URL(route.request().url()); const f = path.join(ROOT, decodeURIComponent(u.pathname));
    if (!fs.existsSync(f) || !fs.statSync(f).isFile()) return route.fulfill({ status: 404, body: '' });
    route.fulfill({ status: 200, contentType: TYPES[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) });
  });
  await page.goto('http://camion.local/Se_Me_Fue_El_Camion.html?qa=1');
  await page.waitForFunction(() => window.CAMION_QA && !document.getElementById('start').disabled);
  await page.evaluate(() => { window.CAMION_QA.opt.cinematics = false; });
  const set = (i, on) => page.evaluate(([i, on]) => { const b = window.__pad.buttons[i]; b.pressed = on; b.value = on ? 1 : 0; }, [i, on]);
  const tap = async (i) => { await set(i, true); await page.waitForTimeout(120); await set(i, false); await page.waitForTimeout(120); };
  const axis = (x, y) => page.evaluate(([x, y]) => { window.__pad.axes[0] = x; window.__pad.axes[1] = y; }, [x, y]);
  const st = () => page.evaluate(() => { const Q = window.CAMION_QA, G = Q.G, a = document.activeElement;
    return { panel: document.body.dataset.panel, focus: a && (a.id || a.className || a.tagName), state: Q.chase ? 'chase:' + Q.chase.state : G.state, padOn: document.body.classList.contains('padOn'),
      x: G.P ? Math.round(G.P.x) : null, vy: G.P ? Math.round(G.P.vy) : null, ground: G.P ? !!G.P.ground : null, lane: Q.chase ? Q.chase.P.lane : null,
      toxi: !!(window.CAMION.ToxiPlayer && window.CAMION.ToxiPlayer.active) }; });
  const log = async (t) => console.log(t.padEnd(40), JSON.stringify(await st()));
  await log('menú');
  await tap(DOWN); await log('cruceta abajo (enfoca)');
  await tap(RIGHT); await log('cruceta derecha (mueve el foco)');
  await tap(LEFT); await log('cruceta izquierda (regresa)');
  // enfocar JUGAR y aceptar
  await page.evaluate(() => document.getElementById('start').focus());
  await tap(A); await page.waitForTimeout(900); await log('A sobre JUGAR');
  const x0 = (await st()).x;
  await axis(1, 0); await page.waitForTimeout(900); await axis(0, 0); await page.waitForTimeout(150);
  const x1 = (await st()).x; console.log('  palanca a la derecha 0,9 s: x', x0, '→', x1);
  await set(A, true); await page.waitForTimeout(60); await log('A (salto, aún sostenido)'); await set(A, false); await page.waitForTimeout(700);
  await tap(START); await log('START (pausa)');
  await tap(B); await log('B en la pausa (reanuda)');
  await tap(START); await tap(START); await log('START dos veces (pausa y reanuda)');
  await page.mouse.click(640, 360); await page.waitForTimeout(150); await log('toque en la pantalla (vuelven los táctiles)');
  // Calzada: A no cambia de carril; cruceta arriba sí
  await page.evaluate(async () => { const Q = window.CAMION_QA; Q.start('calzada', 0, true); await Q.R.preload(window.CAMION.ChaseRender.urls()).catch(() => {}); });
  await page.waitForTimeout(1500);
  const l0 = (await st()).lane; await tap(A); await page.waitForTimeout(300); const l1 = (await st()).lane;
  await tap(UP); await page.waitForTimeout(400); const l2 = (await st()).lane;
  await tap(DOWN); await page.waitForTimeout(400); const l3 = (await st()).lane;
  console.log('  Calzada: carril', l0, '→ A →', l1, '→ arriba →', l2, '→ abajo →', l3);
  // V60.3 · PELÍCULA: el botón pasa a la tarjeta del capítulo 1; A → el prólogo; B lo salta → tarjeta del capítulo 2;
  // B en la tarjeta sale de la película (al menú).
  await page.evaluate(() => window.CAMION_QA.menu()); await page.waitForTimeout(400);
  await page.evaluate(() => document.getElementById('btnStory').click()); await page.waitForTimeout(600);
  await log('película (tarjeta del capítulo 1)');
  await tap(A); await log('A (prólogo)');
  await tap(B); await page.waitForTimeout(300); await log('B en el prólogo (tarjeta del capítulo 2)');
  await tap(B); await page.waitForTimeout(300); await log('B en la tarjeta (sale al menú)');
  console.log('errores', JSON.stringify(errors));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
