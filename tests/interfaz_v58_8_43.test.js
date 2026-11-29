// V58.8.43 · Interfaz: nada importante queda cortado ni escondido, la pausa dice la misión del tramo y ENTER activa la
// acción principal de cada panel. Pruebas del marcado, de los estilos y del comportamiento (con un DOM mínimo).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { load, input } = require('./helpers');
const N = load();

const ROOT = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'Se_Me_Fue_El_Camion.html'), 'utf8');
const css = fs.readFileSync(path.join(ROOT, 'css/release_visual.css'), 'utf8');
const ids = (block) => [...block.matchAll(/id="([^"]+)"/g)].map((m) => m[1]);
const blockOf = (cls) => { const m = html.match(new RegExp('<div class="' + cls + '"[^>]*>([\\s\\S]*?)</div>')); return m ? m[1] : ''; };

test('Marcado: los botones de resultado, guía, opciones y pausa van en su pie de acciones', () => {
  assert.deepEqual(ids(blockOf('panelActions resultActions')), ['nextSchoolMission', 'retry', 'back']);
  assert.deepEqual(ids(blockOf('panelActions pair')), ['guidePlay', 'guideBack']);
  assert.deepEqual(ids(blockOf('panelActions')), ['optBack'], 'en opciones, solo LISTO va fijo abajo');
  assert.ok(html.indexOf('id="optReset"') < html.indexOf('<div class="panelActions"><button class="primary" id="optBack"'),
    'BORRAR PROGRESO queda en la lista, fuera del pie fijo (no junto a LISTO)');
  assert.deepEqual(ids(blockOf('pauseActions')), ['resumeBtn', 'restartBtn', 'quitBtn']);
  for (const id of ['pauseMission', 'pauseWhere', 'pauseGoal', 'pauseBonus', 'pauseHelp']) assert.ok(html.includes('id="' + id + '"'), id);
  // release_visual.css se carga después de game.css: sus reglas del objetivo mandan sobre el recorte con «…».
  assert.ok(html.indexOf('css/game.css') < html.indexOf('css/release_visual.css'));
});

test('Estilos: objetivo a dos renglones, pie fijo, títulos en un renglón en horizontal y botones de dedo', () => {
  const v43 = css.slice(css.indexOf('/* V58.8.43'));
  assert.ok(v43.length > 0, 'bloque V58.8.43');
  assert.match(v43, /#hud \.objective\{[^}]*-webkit-line-clamp:2[^}]*white-space:normal[^}]*text-overflow:clip/);
  assert.match(v43, /\.panel \.panelActions\{position:sticky;bottom:0/);
  assert.match(v43, /#guide\.panel,#optionsPanel\.panel,#result\.panel\{padding-bottom:0\}/, 'el pie queda pegado al borde');
  assert.match(v43, /body\.panelOn:not\(\.world-arrival\) #wrap:after\{/, 'el juego se oscurece detrás de los paneles');
  const land = v43.slice(v43.indexOf('@media(orientation:landscape) and (max-height:520px){'));
  assert.match(land, /\.panel h1 br\{display:none\}\.panel h1 br\+span::before\{content:' '\}/);
  assert.match(land, /#result \.resultActions\{display:flex/);
  assert.match(land, /#pausePanel \.pauseActions\{display:flex/);
  assert.match(v43, /\(orientation:landscape\) and \(max-height:550px\)\{#menu \.tramo\{height:34px\}#menu \.chip\{min-height:32px/);
  assert.match(v43, /\(orientation:landscape\) and \(max-height:380px\)\{#menu \.menuStat\{grid-auto-flow:column/);
  assert.match(v43, /#pausePanel \.pauseMission\[hidden\]\{display:none\}/, 'la tarjeta oculta no reaparece por su display:flex');
});

/* DOM mínimo: lo justo para que ui.js abra paneles, pinte la pausa y reciba teclas. */
function fakeDom() {
  const nodes = new Map(), winListeners = {};
  const classList = () => { const s = new Set(); return { add: (c) => s.add(c), remove: (c) => s.delete(c), contains: (c) => s.has(c),
    toggle: (c, on) => { const v = on === undefined ? !s.has(c) : !!on; if (v) s.add(c); else s.delete(c); return v; } }; };
  function element(id) {
    return { id, children: [], dataset: {}, style: { removeProperty() {} }, classList: classList(), hidden: false, disabled: false, scrollTop: 0,
      textContent: '', clicks: 0, focused: 0, set innerHTML(v) { this.children = []; this.html = v; }, get innerHTML() { return this.html || ''; },
      appendChild(x) { this.children.push(x); }, addEventListener() {}, setAttribute() {}, before() {}, contains(x) { return x === this; },
      click() { this.clicks++; if (this.onclick) this.onclick(); }, focus() { this.focused++; global.document.activeElement = this; }, blur() { global.document.activeElement = global.document.body; } };
  }
  const body = element('body');
  global.window = { addEventListener(type, fn) { (winListeners[type] = winListeners[type] || []).push(fn); } };
  global.document = { body, activeElement: body, getElementById(id) { if (!nodes.has(id)) nodes.set(id, element(id)); return nodes.get(id); },
    createElement: () => element(''), querySelectorAll: () => [], querySelector: () => null, addEventListener() {} };
  const fire = (type, ev) => { for (const fn of winListeners[type] || []) fn(Object.assign({ preventDefault() {} }, ev)); };
  return { $: (id) => global.document.getElementById(id), body, fire };
}

test('Comportamiento: pausa con la misión, oscurecimiento, jerarquía de botones y ENTER', () => {
  const dom = fakeDom(), { $ } = dom;
  try {
    require('../js/app/ui.js');
    const cb = { click() {}, start() {}, menu() {}, retry() {}, togglePause() {}, option() {} };
    const ui = N.UI.createUI(cb);

    // La pausa dice dónde vas y la misión del tramo (con su opcional); la explicación general se oculta.
    const G = N.Game.createGame({ assist: { contracts: true } }); G.setView(1280, 720);
    G.newRun({ mission: 1, difficulty: 'normal', seed: 3 }); G.step(N.CONFIG.sim.fixedDt, input());
    $('hudTramo').textContent = 'TRAMO 1/13';
    ui.paintPause(G, null);
    assert.equal($('pauseWhere').textContent, 'GUADALAJARA · TRAMO 1/13');
    assert.equal($('pauseGoal').textContent, N.Contracts.goalText(G.run.contract));
    assert.equal($('pauseBonus').textContent, N.Contracts.bonusText(G.run.contract));
    assert.ok(!$('pauseMission').hidden && !$('pauseBonus').hidden && $('pauseHelp').hidden);
    // En la Calzada: el tramo de la persecución y qué pasa en él.
    const S = N.Chase.createChase({ difficulty: 'normal', seed: 6 });
    ui.paintPause(null, S);
    assert.equal($('pauseWhere').textContent, 'LA CALZADA · TRAMO 1 / ' + S.SECTIONS.length);
    assert.equal($('pauseGoal').textContent, S.SECTIONS[0].title);
    // Sin misión que mostrar, vuelve la explicación general.
    const G2 = N.Game.createGame({}); G2.setView(1280, 720); G2.newRun({ mission: 0, difficulty: 'normal', seed: 3 });
    $('objective').textContent = '';
    ui.paintPause(G2, null);
    assert.ok($('pauseMission').hidden && !$('pauseHelp').hidden);

    // Un panel oscurece el juego (clase y nombre en <body>) y se abre desde arriba.
    $('result').hidden = true; $('result').scrollTop = 140;
    ui.showGameOver({ summary: { tramo: 0, time: 30, score: 100, gems: 3, depth: 20, items: [], totalItems: 0 }, checkpointScene: 0 }, { checkpoint: null });
    assert.ok(dom.body.classList.contains('panelOn'));
    assert.equal(dom.body.dataset.panel, 'result');
    assert.equal($('result').scrollTop, 0, 'el resultado nuevo empieza arriba');
    assert.ok(!$('retry').classList.contains('secondary'), 'tras perder, REINTENTAR es la acción principal');

    // ENTER (sin nada enfocado) pulsa la acción principal; ESPACIO y la tecla repetida no.
    const before = $('retry').clicks;
    dom.fire('keydown', { key: ' ', repeat: false });
    dom.fire('keydown', { key: 'Enter', repeat: true });
    assert.equal($('retry').clicks, before);
    dom.fire('keydown', { key: 'Enter', repeat: false });
    assert.equal($('retry').clicks, before + 1);
    // Con el prólogo o el epílogo de la Toxifamilia encima del panel, ENTER es de esa cinemática (no pulsa detrás).
    const toxi = N.ToxiPlayer; N.ToxiPlayer = { active: true };
    try { dom.fire('keydown', { key: 'Enter', repeat: false }); } finally { N.ToxiPlayer = toxi; }
    assert.equal($('retry').clicks, before + 1, 'ENTER no pulsa el botón que queda debajo de la cinemática');

    // Con «CONTINUAR» a la vista, «JUGAR OTRA VEZ» pasa a secundario y ENTER continúa.
    ui.showVictory({ summary: { time: 300, score: 900, gems: 20, kills: 5, items: [], totalItems: 0 }, stars: 2, ending: { title: 'X', text: 'Y' },
      mission: 1, nextMission: 'calzada', keys: 0, totalKeys: 6 });
    assert.ok($('retry').classList.contains('secondary'));
    assert.ok(!$('nextSchoolMission').hidden);
    const next = $('nextSchoolMission').clicks;
    dom.fire('keydown', { key: 'Enter', repeat: false });
    assert.equal($('nextSchoolMission').clicks, next + 1);

    // Con teclado, al abrir la pausa su botón principal recibe el foco; tras un toque, ya no se enfoca nada.
    ui.show('pausePanel');
    assert.ok($('resumeBtn').focused > 0, 'jugando con teclado, CONTINUAR queda enfocado');
    dom.fire('pointerdown', {});
    const f = $('retry').focused + $('nextSchoolMission').focused;
    ui.show('result');
    assert.equal($('retry').focused + $('nextSchoolMission').focused, f, 'con toques no aparece el anillo de foco');
    ui.show(null);
    assert.ok(!dom.body.classList.contains('panelOn'));
  } finally { delete global.document; delete global.window; }
});
