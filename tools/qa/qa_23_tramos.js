const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const out = process.argv[2], ROOT = process.env.ROOT || path.resolve(__dirname, '..', '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.json': 'application/json', '.mp3': 'audio/mpeg', '.svg': 'image/svg+xml' };
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  const errors = [], missing = new Set();
  page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.route('http://camion.local/**', (route) => { const u = new URL(route.request().url()); const f = path.join(ROOT, decodeURIComponent(u.pathname)); if (!fs.existsSync(f) || !fs.statSync(f).isFile()) { missing.add(u.pathname); return route.fulfill({ status: 404, body: '' }); } route.fulfill({ status: 200, contentType: TYPES[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) }); });
  await page.goto('http://camion.local/Se_Me_Fue_El_Camion.html?qa=1&manual=1');
  await page.waitForFunction(() => window.CAMION_QA && !document.getElementById('start').disabled);
  const missions = await page.evaluate(() => window.CAMION.LEVELS.MISSIONS.map((m) => ({ id: m.id, n: m.levels.length, labels: m.levels.map((d) => d.label) })));
  const rows = [];
  for (const [mi, m] of missions.entries()) {
    for (let t = 0; t < m.n; t++) {
      const info = await page.evaluate(async ({ mi, t }) => {
        const Q = window.CAMION_QA, G = () => Q.G;
        Q.opt.cinematics = false; Q.start(mi, t, true);
        await Q.R.preload(Q.R.entryArt(G())).catch(() => {});
        Q.G.godMode = true;
        Q.step(40, {}); Q.draw();
        const g = G(), sc = g.world.scenes[g.tramo];
        return { mission: g.missionId, tramo: g.tramo, theme: sc.theme, outfit: Q.R.outfitFor ? Q.R.outfitFor(sc.theme) : '?', foes: g.world.foes.filter((f) => f.scene === g.tramo).length,
          goal: document.querySelector('#contractGoal, .contractGoal, #hudContract') ? (document.querySelector('#contractGoal, .contractGoal, #hudContract').textContent || '').slice(0, 90) : '' };
      }, { mi, t });
      await page.waitForTimeout(250);
      await page.evaluate(() => window.CAMION_QA.draw());
      const name = `${String(mi)}_${m.id}_${String(t).padStart(2, '0')}.png`;
      await page.screenshot({ path: `${out}/${name}` });
      rows.push(Object.assign({ name, label: m.labels[t] }, info));
    }
  }
  console.log(JSON.stringify({ rows, errors: errors.slice(0, 20), missing: [...missing] }, null, 1));
  await browser.close();
})();
