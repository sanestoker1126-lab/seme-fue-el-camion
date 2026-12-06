// V60.2.0 · Selector de paradas con detalle y LA PELÍCULA (todas las cinemáticas del juego en orden).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { load } = require('./helpers');

const NS = load();
const ROOT = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');

test('detalle de parada: cada nivel jugable tiene objetivo corto; el opcional y el efecto salen del contrato', () => {
  const CT = NS.Contracts;
  const ids = NS.LEVELS.MISSIONS.flatMap((M) => M.levels.map((d) => d.id));
  assert.ok(ids.length >= 20);
  for (const id of ids) {
    const t = CT.planText(id), p = CT.PLAN[id];
    assert.ok(t.main && t.main === t.main.toUpperCase(), 'sin objetivo corto: ' + id);
    assert.ok(t.main.length <= 18, 'objetivo largo para el renglón: ' + id + ' «' + t.main + '»');
    assert.equal(!!t.bonus, !!p.bonus, 'opcional de ' + id);
    assert.equal(t.mod, p.mod ? CT.MOD_LABEL[p.mod] : '', 'efecto de ' + id);
  }
  assert.deepEqual(CT.planText('no-existe'), { main: '', bonus: '', mod: '' });
});

test('LA PELÍCULA: 12 capítulos en el orden de la historia, con los 4 jefes intercalados', () => {
  const main = read('js/app/main.js');
  const block = main.slice(main.indexOf('const CINE = ['), main.indexOf('const cineChapters'));
  const order = [...block.matchAll(/\{ (set|boss): '([a-z_]+)'/g)].map((m) => m[1] + ':' + m[2]);
  assert.deepEqual(order, ['set:prologo', 'boss:dog', 'set:guadalajara', 'boss:kid', 'set:calzada', 'set:calzada_fin',
    'set:marino', 'boss:poseidon', 'set:espacio', 'boss:drone', 'set:parafalls', 'set:epilogo']);
  // Cada cinemática de ToxiPlayer existe; cada jefe tiene sus escenas.
  const player = read('js/app/toxifamilia_cinematic.js');
  for (const s of order.filter((o) => o.startsWith('set:')).map((o) => o.slice(4))) assert.match(player, new RegExp('SETS\\.' + s + '\\b|' + s + ':'), 'falta el set ' + s);
  const ui = read('js/app/ui.js');
  for (const b of ['dog', 'kid', 'poseidon', 'drone']) assert.match(ui, new RegExp('\\b' + b + ': \\{'), 'faltan escenas del jefe ' + b);
  // Solo el prólogo está abierto desde el inicio; lo demás se abre al verlo en el juego.
  assert.equal((block.match(/open: \(\) => true/g) || []).length, 1);
  // La película no muestra el «plan de batalla» (instrucciones de juego) de los jefes.
  assert.match(ui, /o\.movie[\s\S]{0,400}PLAN DE BATALLA/);
});

test('menú: un botón PELÍCULA reemplaza HISTORIA y los botones sueltos; panel y tarjeta con ENTER/ESC', () => {
  const html = read('Se_Me_Fue_El_Camion.html'), ui = read('js/app/ui.js'), sw = read('sw.js');
  assert.match(html, /id="btnStory"[^>]*>🎬 PELÍCULA</);
  for (const id of ['cinePanel', 'cinePlayAll', 'cineList', 'cineBack', 'cineCard', 'cineCardNext', 'cineCardExit', 'cineBar', 'tramoInfo']) {
    assert.ok(html.includes('id="' + id + '"'), 'falta #' + id);
  }
  assert.match(ui, /cinePanel: ?'cinePlayAll'/);
  assert.match(ui, /cineCard: ?'cineCardNext'/);
  assert.match(ui, /cinePanel: ?'cineBack'/);
  assert.match(ui, /cineCard: ?'cineCardExit'/);
  const player = read('js/app/toxifamilia_cinematic.js');
  assert.match(player, /OLD_BUTTONS = \['btnEpilogo', ?'btnMarino', ?'btnGuadalajara', ?'btnEspacio', ?'btnParafalls'\]/);
  assert.ok(html.includes('css/v60_2_cine.css?v=60.2.0') && sw.includes('"css/v60_2_cine.css?v=60.2.0"'));
  assert.ok(fs.existsSync(path.join(ROOT, 'css/v60_2_cine.css')));
  assert.equal(NS.CONFIG.version, '60.2.0');
  assert.match(sw, /CACHE_PREFIX \+ '60\.2\.0'/);
});
