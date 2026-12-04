// QA de teclado: ENTER juega desde el menú, ESC pausa, ENTER continúa; en un resultado, ESPACIO (saltar) no pulsa nada
// y ENTER activa la acción principal.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = process.env.ROOT || path.resolve(__dirname, '..', '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route('http://camion.local/**', (route) => {
    const u = new URL(route.request().url()); const f = path.join(ROOT, decodeURIComponent(u.pathname));
    if (!fs.existsSync(f) || !fs.statSync(f).isFile()) return route.fulfill({ status: 404, body: '' });
    route.fulfill({ status: 200, contentType: TYPES[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) });
  });
  await page.goto('http://camion.local/Se_Me_Fue_El_Camion.html?qa=1');
  await page.waitForFunction(() => window.CAMION_QA && !document.getElementById('start').disabled);
  const st = () => page.evaluate(() => ({ focus: document.activeElement && (document.activeElement.id || document.activeElement.tagName), panel: document.body.dataset.panel, state: window.CAMION_QA.G.state, playing: document.body.classList.contains('playing') }));
  const log = async (t) => console.log(t.padEnd(34), JSON.stringify(await st()));
  await log('menú cargado');
  await page.evaluate(() => { window.CAMION_QA.opt.cinematics = false; });
  await page.keyboard.press('Enter'); await page.waitForTimeout(700); await log('ENTER en el menú');
  await page.keyboard.press('Escape'); await page.waitForTimeout(300); await log('ESC (pausa)');
  await page.keyboard.press('Space'); await page.waitForTimeout(300); await log('ESPACIO en la pausa (no debe pulsar)');
  await page.keyboard.press('Enter'); await page.waitForTimeout(300); await log('ENTER en la pausa');
  // Resultado de derrota simulado: ESPACIO no reintenta; ENTER sí.
  let retried = 0;
  await page.exposeFunction('__retry', () => { retried++; });
  await page.evaluate(() => { const Q = window.CAMION_QA; Q.G.pause && Q.G.pause(); const b = document.getElementById('retry'); b.addEventListener('click', () => window.__retry(), { once: false });
    Q.ui.showGameOver({ summary: { tramo: 0, time: 30, score: 100, gems: 3, depth: 20, items: [], totalItems: 0 }, checkpointScene: 0 }, Q.G); });
  await page.waitForTimeout(200); await log('resultado abierto');
  await page.keyboard.press('Space'); await page.waitForTimeout(200); console.log('  clics en REINTENTAR tras ESPACIO:', retried);
  await page.keyboard.press('Enter'); await page.waitForTimeout(400); console.log('  clics en REINTENTAR tras ENTER:', retried); await log('después de ENTER');
  console.log('errores', JSON.stringify(errors));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
