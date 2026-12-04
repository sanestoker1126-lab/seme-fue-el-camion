// Navegación del menú con la cruceta: a dónde va el foco desde cada botón y captura con el anillo visible.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = process.env.ROOT || path.resolve(__dirname, '..', '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.json': 'application/json', '.mp3': 'audio/mpeg' };
const [W, H] = (process.argv[2] || '1280x720').split('x').map(Number);
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  await page.addInitScript(() => {
    const pad = { id: 'Mando', index: 0, connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
    window.__pad = pad; Object.defineProperty(navigator, 'getGamepads', { value: () => [pad], configurable: true });
  });
  await page.route('http://camion.local/**', (route) => {
    const u = new URL(route.request().url()); const f = path.join(ROOT, decodeURIComponent(u.pathname));
    if (!fs.existsSync(f) || !fs.statSync(f).isFile()) return route.fulfill({ status: 404, body: '' });
    route.fulfill({ status: 200, contentType: TYPES[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) });
  });
  await page.goto('http://camion.local/Se_Me_Fue_El_Camion.html?qa=1');
  await page.waitForFunction(() => window.CAMION_QA && !document.getElementById('start').disabled);
  const tap = async (i) => { await page.evaluate((i) => { const b = window.__pad.buttons[i]; b.pressed = true; b.value = 1; }, i); await page.waitForTimeout(110);
    await page.evaluate((i) => { const b = window.__pad.buttons[i]; b.pressed = false; b.value = 0; }, i); await page.waitForTimeout(110); };
  const name = () => page.evaluate(() => { const a = document.activeElement; return a.id || (a.dataset && a.dataset.m) || a.textContent.trim().slice(0, 14); });
  const D = { arriba: 12, abajo: 13, izq: 14, der: 15 };
  await tap(13); console.log('inicio →', await name());
  for (const seq of [['der'], ['izq'], ['izq'], ['arriba'], ['arriba'], ['der'], ['abajo'], ['abajo'], ['abajo'], ['abajo'], ['der'], ['der']]) {
    for (const d of seq) await tap(D[d]);
    console.log(seq.join(',').padEnd(8), '→', await name());
  }
  await page.screenshot({ path: process.argv[3] || 'menu_mando.png' });
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
