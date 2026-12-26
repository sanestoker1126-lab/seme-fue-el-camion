// V59.1.0 · Guadalajara con su imagen completa en cada tramo (sin el corte de la mitad ni el sol repetido) y fundido en
// las uniones; soporte de mando (Gamepad API) en el juego, la Calzada, los paneles y la cinemática de la Toxifamilia.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { load } = require('./helpers');
const N = load();

const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const webpSize = (f) => {
  const buf = fs.readFileSync(path.join(ROOT, f));
  assert.equal(buf.toString('ascii', 0, 4), 'RIFF'); assert.equal(buf.toString('ascii', 8, 12), 'WEBP');
  const chunk = buf.toString('ascii', 12, 16);
  return chunk === 'VP8X' ? [1 + buf.readUIntLE(24, 3), 1 + buf.readUIntLE(27, 3)]
    : chunk === 'VP8L' ? [1 + (buf.readUInt32LE(21) & 0x3fff), 1 + ((buf.readUInt32LE(21) >> 14) & 0x3fff)]
    : [buf.readUInt16LE(26) & 0x3fff, buf.readUInt16LE(28) & 0x3fff];
};

test('Fondos de Guadalajara: imagen completa por tramo, cielo de los lados sin sol y fundido en las uniones', () => {
  const render = read('js/app/render.js');
  // Solo el arte trazado parte el tramo en dos franjas; la imagen propia manda sobre el cielo genérico.
  assert.match(render, /const traced = !!\(sc\.artPainted && sc\.map\.art && sc\.map\.art\.length\);/);
  assert.match(render, /const split = traced \? sc\.startY \+ sc\.map\.art\[0\]\.h \* sc\.scale : sc\.endY;/);
  assert.match(render, /const bd = !sc\.artPainted && sc\.file \? \{\} : \(BACKDROPS\[sc\.id\] \|\| \{\}\);/);
  const bd = render.slice(render.indexOf('const BACKDROPS = {'), render.indexOf('};', render.indexOf('const BACKDROPS = {')));
  for (const id of ['gdl_noche', 'zapopan', 'mercado_tapatio', 'parque_metropolitano', 'anden_tren_ligero', 'plaza_jacarandas']) {
    assert.ok(!new RegExp('\\b' + id + ':').test(bd), id + ' ya no lleva el cielo genérico');
  }
  // Los tramos que dejaron BACKDROPS tienen imagen propia (si no, quedarían con el relleno neutro).
  const gdl = N.LEVELS.MISSIONS.find((m) => m.id === 'guadalajara');
  for (const lv of gdl.levels) {
    if (lv.art === 'painted' || ['azoteas', 'metro', 'tlaquepaque'].includes(lv.bg)) continue;
    assert.ok(lv.file && fs.existsSync(path.join(ROOT, lv.file)), lv.label + ' tiene su imagen');
  }
  // Cielo de los lados sin sol: archivo nuevo (nombre nuevo: ninguna caché sirve el viejo), mismas medidas, precargado.
  const sky = 'assets/parallax/guadalajara_v584/00_cielo_atardecer.webp', tile = 'assets/parallax/guadalajara_v584/00_cielo_atardecer_sin_sol.webp';
  assert.match(render, /const GDL_SKY_TILE = GDL_V584 \+ '00_cielo_atardecer_sin_sol\.webp';/);
  assert.match(render, /const GDL = \(\) => \[\[\[GDL_SKY_TILE\], 0\.16\]/);
  assert.match(render, /const GDL_SKY = \(\) => \[\[\[GDL_SKY_TILE\], 0\.16\]\];/);
  assert.deepEqual(webpSize(tile), webpSize(sky));
  assert.ok(!fs.readFileSync(path.join(ROOT, tile)).equals(fs.readFileSync(path.join(ROOT, sky))));
  const sw = read('sw.js');
  assert.ok(sw.includes(tile) && sw.includes(sky), 'el service worker precarga los dos cielos');
  // Fundido: un lienzo aparte a media resolución, solo con calidad alta, nunca bajo el dibujo trazado.
  assert.match(render, /function bandCrossfade\(prev, a, F, clip\)/);
  assert.match(render, /R = 0\.5, w2 = Math\.ceil\(w \* R\)/);
  assert.match(render, /const blend = !!\(prev && !prev\.painted && Math\.abs\(prev\.y2 - a\) < 0\.5 && qScale >= 0\.85\);/);
  // drawScenes (el dibujo viejo del panel) ya no existe: nadie lo llamaba.
  assert.ok(!/function drawScenes\b|function drawFallbackScene\b|vignetteCache/.test(render));
});

/* DOM mínimo para input.js y ui.js. */
function fakeDom() {
  const nodes = new Map(), docListeners = {}, winListeners = {}, dispatched = [];
  const classList = () => { const s = new Set(); return { add: (c) => s.add(c), remove: (c) => s.delete(c), contains: (c) => s.has(c),
    toggle: (c, on) => { const v = on === undefined ? !s.has(c) : !!on; if (v) s.add(c); else s.delete(c); return v; } }; };
  function element(id, rect) {
    return { id, children: [], dataset: {}, style: { removeProperty() {} }, classList: classList(), hidden: false, disabled: false, scrollTop: 0,
      textContent: '', clicks: 0, rect: rect || { left: 0, top: 0, right: 10, bottom: 10 }, buttons: [],
      set innerHTML(v) { this.html = v; }, get innerHTML() { return this.html || ''; }, appendChild(x) { this.children.push(x); },
      addEventListener() {}, setAttribute() {}, before() {}, contains(x) { return x === this || this.buttons.includes(x); }, closest() { return null; },
      getClientRects() { return [this.rect]; }, getBoundingClientRect() { const r = this.rect; return { ...r, width: r.right - r.left, height: r.bottom - r.top }; },
      querySelectorAll(sel) { return sel === 'button' ? this.buttons : []; },
      click() { this.clicks++; if (this.onclick) this.onclick(); }, focus() { global.document.activeElement = this; }, blur() { global.document.activeElement = global.document.body; } };
  }
  const body = element('body');
  global.window = { addEventListener(t, fn) { (winListeners[t] = winListeners[t] || []).push(fn); } };
  global.document = { body, activeElement: body, getElementById(id) { if (!nodes.has(id)) nodes.set(id, element(id)); return nodes.get(id); },
    createElement: () => element(''), querySelectorAll: () => [], querySelector: () => null,
    addEventListener(t, fn) { (docListeners[t] = docListeners[t] || []).push(fn); }, dispatchEvent(e) { dispatched.push(e); return true; } };
  global.KeyboardEvent = class { constructor(type, o) { this.type = type; Object.assign(this, o); } };
  const fireWin = (t, ev) => { for (const fn of winListeners[t] || []) fn(Object.assign({ preventDefault() {} }, ev)); };
  return { $: (id) => global.document.getElementById(id), body, element, fireWin, dispatched };
}
function fakePad() {
  const pad = { id: 'Mando de prueba', connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
  const prev = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  Object.defineProperty(globalThis, 'navigator', { value: { getGamepads: () => [pad, null] }, configurable: true, writable: true });
  return { pad, set: (i, on) => { pad.buttons[i].pressed = on; pad.buttons[i].value = on ? 1 : 0; }, restore: () => { if (prev) Object.defineProperty(globalThis, 'navigator', prev); else delete globalThis.navigator; } };
}
const cleanup = () => { delete global.document; delete global.window; delete global.KeyboardEvent; };

test('Mando en el juego: mover, saltar, patear, dash, gatas, bajar y pausa; en la Calzada A no cambia de carril', () => {
  const dom = fakeDom(), P = fakePad();
  try {
    require('../js/app/input.js');
    const navs = [], input = N.Input.createInput({ onPadNav: (a) => navs.push(a) });
    let t = 0; const step = () => { t += 16; input.poll(t); return input.snapshot(); };
    P.pad.axes[0] = 0.9; let s = step();
    assert.ok(s.right && !s.left, 'la palanca a la derecha mueve');
    assert.ok(dom.body.classList.contains('padOn'), 'al usar el mando se ocultan los controles táctiles');
    P.pad.axes[0] = 0; P.set(0, true); s = step();
    assert.ok(s.jumpPressed && s.jumpHeld, 'A salta (flanco) y sostiene el salto');
    s = step(); assert.ok(!s.jumpPressed && s.jumpHeld, 'el salto no se repite mientras A sigue presionado');
    P.set(0, false); P.set(2, true); s = step(); assert.ok(s.kickPressed, 'X patea');
    P.set(2, false); P.set(1, true); s = step(); assert.ok(s.dashPressed, 'B hace dash');
    P.set(1, false); P.set(3, true); s = step(); assert.ok(s.catsPressed, 'Y manda a las gatas');
    P.set(3, false); P.set(13, true); s = step(); assert.ok(s.downPressed && s.downHeld, 'cruceta abajo baja');
    P.set(13, false); P.pad.axes[1] = 0.6; P.pad.axes[0] = 0.5; s = step(); assert.ok(s.downHeld && !s.downPressed, 'palanca en diagonal: nada sin bajar');
    P.pad.axes = [0, 0, 0, 0]; P.set(9, true); step(); assert.equal(input.consumePause(), true, 'START pausa');
    input.releaseAll(); step(); assert.equal(input.consumePause(), false, 'soltar todo no repite START (sigue presionado)');
    P.set(9, false); step();
    // Calzada: A no cambia de carril (ahí el salto es «carril arriba»); la cruceta sí.
    dom.body.classList.add('chaseMode');
    P.set(0, true); s = step(); assert.ok(!s.jumpPressed && !s.jumpHeld, 'en la Calzada A no hace nada');
    P.set(0, false); P.set(12, true); s = step(); assert.ok(s.upHeld, 'en la Calzada la cruceta arriba cambia de carril');
    P.set(12, false); dom.body.classList.remove('chaseMode'); step();
    // Con un panel abierto: navegar, aceptar, regresar; START reanuda la pausa.
    dom.body.dataset.panel = 'menu';
    P.set(13, true); s = step(); assert.ok(!s.downPressed && !s.downHeld, 'en un panel nada llega al juego');
    P.set(13, false); step();
    P.set(0, true); step(); P.set(0, false); step();
    P.set(1, true); step(); P.set(1, false); step();
    assert.deepEqual(navs, ['down', 'accept', 'back']);
    dom.body.dataset.panel = 'pausePanel'; P.set(9, true); step(); assert.equal(input.consumePause(), true, 'START reanuda desde la pausa');
    P.set(9, false); dom.body.dataset.panel = ''; step();
    // Cinemática de la Toxifamilia encima: A = siguiente (Enter), B = cerrar (Escape).
    N.ToxiPlayer = { active: true };
    P.set(0, true); step(); P.set(0, false); step(); P.set(1, true); step(); P.set(1, false); step();
    assert.deepEqual(dom.dispatched.map((e) => e.key), ['Enter', 'Escape']);
    delete N.ToxiPlayer;
    // Un toque en la pantalla devuelve los controles táctiles.
    dom.fireWin('pointerdown', {}); assert.ok(!dom.body.classList.contains('padOn'));
  } finally { P.restore(); cleanup(); }
});

test('Mando en los paneles: la cruceta va al botón más cercano en esa dirección; A acepta y B regresa', () => {
  const dom = fakeDom(), { $ } = dom;
  try {
    require('../js/app/ui.js');
    const ui = N.UI.createUI({ click() {}, start() {}, menu() {}, retry() {}, togglePause() {}, option() {} });
    // Menú simplificado: dos mundos a la izquierda, JUGAR ancho a la derecha, dos botones abajo.
    const box = (id, l, t, r, b) => { const e = $(id); e.rect = { left: l, top: t, right: r, bottom: b }; return e; };
    const menu = $('menu');
    menu.buttons = [box('mEsc', 20, 100, 200, 160), box('mGdl', 20, 170, 200, 230), box('start', 260, 120, 600, 170), box('btnHowto', 20, 260, 290, 300), box('btnOptions', 310, 260, 600, 300)];
    ui.show('menu');
    ui.padNav('right'); assert.equal(document.activeElement.id, 'start', 'sin foco: primero el botón principal');
    ui.padNav('right'); assert.equal(document.activeElement.id, 'start', 'a la derecha de JUGAR no hay nada: no se mueve');
    ui.padNav('left'); assert.equal(document.activeElement.id, 'mEsc', 'a la izquierda: el mundo a la misma altura');
    ui.padNav('down'); assert.equal(document.activeElement.id, 'mGdl');
    ui.padNav('down'); assert.equal(document.activeElement.id, 'btnHowto');
    ui.padNav('right'); assert.equal(document.activeElement.id, 'btnOptions');
    const c = $('btnOptions').clicks; ui.padNav('accept'); assert.equal($('btnOptions').clicks, c + 1, 'A pulsa el botón enfocado');
    // En la pausa, B reanuda (CONTINUAR); en los resultados, B no hace nada.
    $('pausePanel').buttons = [box('resumeBtn', 0, 0, 100, 40)];
    ui.show('pausePanel'); const r = $('resumeBtn').clicks; ui.padNav('back'); assert.equal($('resumeBtn').clicks, r + 1);
    $('result').buttons = [box('retry', 0, 0, 100, 40), box('back', 0, 50, 100, 90)];
    ui.show('result'); const k = $('back').clicks; ui.padNav('back'); assert.equal($('back').clicks, k, 'B no saca del resultado');
  } finally { cleanup(); }
});

test('V59.3 · Mando con arma en la Luna: la palanca derecha apunta y dispara en ráfaga; sin arma no hace nada', () => {
  const dom = fakeDom(), P = fakePad();
  try {
    require('../js/app/input.js');
    const input = N.Input.createInput({});
    let t = 0; const step = () => { t += 16; input.poll(t); return input.snapshot(); };
    P.pad.axes = [0, 0, 0.6, -0.6]; let s = step();
    assert.equal(s.aim, null, 'sin arma la palanca derecha no apunta');
    assert.ok(!s.kickPressed);
    dom.body.dataset.weapon = 'blaster';
    s = step();
    assert.ok(s.aim && Math.abs(s.aim.x - Math.SQRT1_2) < 1e-6 && Math.abs(s.aim.y + Math.SQRT1_2) < 1e-6, 'apunta arriba a la derecha');
    assert.ok(s.kickPressed, 'inclinada = ráfaga (el arma marca la cadencia)');
    P.pad.axes = [0, 0, 0.2, 0.1]; s = step();
    assert.equal(s.aim, null, 'zona muerta: soltar la palanca deja de apuntar');
    assert.ok(!s.kickPressed);
  } finally { P.restore(); cleanup(); }
});
