// V59.2.0 · Audio: cada archivo a una sonoridad pareja de su clase, todo por Web Audio (en iPhone el volumen de un
// <audio> no se puede cambiar), bucle nuevo de calle y fuera de la precarga lo que no se usa.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { load } = require('./helpers');
const N = load();
require('../js/app/audio.js');

const ROOT = path.join(__dirname, '..');
const dB = (g) => 20 * Math.log10(g);

/* Web Audio y <audio> mínimos: registran conexiones, ganancias y quién se desconectó. */
function fakeAudioEnv({ webAudio = true } = {}) {
  const made = [], nodes = [];
  class FakeAudio {
    constructor(src) { this.src = src; this.volume = 1; this.paused = true; this.loop = false; this.currentTime = 0; this.l = {}; made.push(this); }
    play() { this.paused = false; return Promise.resolve(); }
    pause() { this.paused = true; }
    addEventListener(t, fn) { (this.l[t] = this.l[t] || []).push(fn); }
    fire(t) { for (const fn of this.l[t] || []) fn(); }
  }
  const node = (kind, extra) => { const n = Object.assign({ kind, connected: [], disconnected: false, connect(x) { this.connected.push(x); }, disconnect() { this.disconnected = true; } }, extra); nodes.push(n); return n; };
  class FakeAC {
    constructor() { this.state = 'running'; this.currentTime = 0; this.destination = { kind: 'destination' }; this.sampleRate = 44100; }
    resume() { this.state = 'running'; } suspend() { this.state = 'suspended'; }
    createMediaElementSource(el) { if (el._sourced) throw new Error('ya conectado'); el._sourced = true; return node('source', { el }); }
    createGain() { return node('gain', { gain: { value: 1, setValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} } }); }
    createOscillator() { return node('osc', { frequency: { setValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} }, start() {}, stop() {} }); }
    createBiquadFilter() { return node('filter', { frequency: { setValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} }, Q: { value: 1 } }); }
    createBuffer() { return { getChannelData: () => new Float32Array(8) }; }
    createBufferSource() { return node('buffer', { start() {}, stop() {} }); }
  }
  global.Audio = FakeAudio;
  if (webAudio) global.AudioContext = FakeAC; else delete global.AudioContext;
  return { made, nodes, restore() { delete global.Audio; delete global.AudioContext; } };
}

test('Sonoridad pareja: cada archivo a la referencia de su clase, con el pico bajo −1 dBFS', () => {
  const env = fakeAudioEnv();
  try {
    const A = N.Audio.createAudio({ music: true, sfx: true, vib: false }), S = A.assets, L = A.LOUD;
    // Antes (volumen fijo por llamada): alerta de Luna ≈ −8 LUFS y entrada del jefe ≈ −39 LUFS. Ahora −20 y −19.
    const eff = (src, vol) => L[src][0] + dB(A.leveled(src, vol, -16));
    assert.ok(Math.abs(eff(S.lunaAlert, 0.62) - (-16 + dB(0.62))) < 0.01);
    assert.ok(Math.abs(eff(S.bossIntro, 0.68) - (-16 + dB(0.68))) < 0.01);
    // Ningún efecto ni ambiente pasa de −1 dBFS de pico con su ganancia.
    const calls = { luna: 0.56, morita: 0.56, lunaPurr: 0.28, moritaPurr: 0.30, lunaAlert: 0.62, moritaAlert: 0.64, motor: 0.72, otroGato: 0.92, bossIntro: 0.68, bossWindup: 0.62, bossHit: 0.72, bossDefeat: 0.72 };
    for (const [k, v] of Object.entries(calls)) assert.ok(L[S[k]][1] + dB(A.leveled(S[k], v, -16)) <= -0.999, k + ' sin saturar');
    // Ambientes: los dos a −44 LUFS efectivos (8 dB bajo la música, que queda en −35,8). Antes: escuela −64,5 y calle −32,7.
    for (const k of ['school', 'city']) assert.ok(Math.abs(L[S[k]][0] + dB(A.leveled(S[k], 0.10, -24)) - (-44)) < 0.01, k);
    // La tabla coincide con los archivos del juego (si uno cambia, hay que volver a medirlo).
    for (const src of Object.keys(L)) assert.ok(fs.existsSync(path.join(ROOT, src)), src);
  } finally { env.restore(); }
});

test('Web Audio: música, ambiente y efectos con su ganancia; volumen del jugador; los nodos se liberan', async () => {
  const env = fakeAudioEnv();
  try {
    const A = N.Audio.createAudio({ music: true, sfx: true, vib: false });
    A.start();
    let lv = A.levels();
    assert.ok(lv.music.wired && lv.ambience.wired, 'las dos pistas pasan por Web Audio');
    assert.equal(lv.music.volume, 1, 'el elemento queda a volumen 1 (en iPhone es lo único que hay)');
    assert.ok(Math.abs(lv.music.gain - 0.16) < 1e-9);
    assert.ok(lv.ambience.gain > 1, 'el ambiente de la escuela se compensa por encima de 1 (antes no se oía)');
    A.setVolumes(0.5, 1); lv = A.levels();
    assert.ok(Math.abs(lv.music.gain - 0.08) < 1e-9, 'el volumen de música del jugador sí cambia la ganancia');
    // Al pasar a Guadalajara el ambiente cambia de pista con un fundido y la vieja se desconecta.
    const oldAmb = env.made.find((a) => a.src.includes('ambiente_escuela'));
    A.setTramo(1, false, 'guadalajara');
    assert.ok(A.levels().ambience.src.includes('ambiente_calles_guadalajara_v59_2'));
    await new Promise((r) => setTimeout(r, 560));
    assert.ok(oldAmb.paused, 'la pista anterior se pausó');
    assert.ok(env.nodes.some((n) => n.kind === 'source' && n.el === oldAmb && n.disconnected), 'y soltó sus nodos');
    // Efecto grabado: su ganancia compensada × volumen de efectos; al terminar suelta sus nodos.
    const before = env.made.length;
    A.sfx('lunaAlert');
    const el = env.made[before];
    assert.ok(el && el.src.includes('luna_alerta'));
    const g = env.nodes.find((n) => n.kind === 'source' && n.el === el).connected[0];
    assert.ok(Math.abs(g.gain.value - A.leveled(A.assets.lunaAlert, 0.62, -16)) < 1e-9);
    el.fire('ended');
    assert.ok(env.nodes.find((n) => n.kind === 'source' && n.el === el).disconnected);
    A.stop();
  } finally { env.restore(); }
});

test('Sin Web Audio: el volumen del elemento, como antes (hasta 1)', () => {
  const env = fakeAudioEnv({ webAudio: false });
  try {
    const A = N.Audio.createAudio({ music: true, sfx: true, vib: false });
    A.start();
    const lv = A.levels();
    assert.ok(!lv.music.wired && Math.abs(lv.music.volume - 0.16) < 1e-9);
    assert.equal(lv.ambience.volume, 1, 'la escuela pide más de 1: se queda en 1');
    A.stop();
  } finally { env.restore(); }
});

test('Precarga: entra el bucle nuevo de calle; salen el viejo y la pista de Guadalajara que nada usaba', () => {
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8'), retired = fs.readFileSync(path.join(ROOT, 'tools/assets_retirados.txt'), 'utf8');
  assert.ok(sw.includes('assets/audio/ambiente_calles_guadalajara_v59_2.mp3'));
  for (const f of ['assets/audio/ambiente_calles_guadalajara_v24.mp3', 'assets/audio/guadalajara_aventura_v24.mp3']) {
    assert.ok(!sw.includes(f), f + ' ya no se descarga');
    assert.ok(retired.split('\n').includes(f), f + ' tampoco va en el paquete');
  }
  const loop = fs.statSync(path.join(ROOT, 'assets/audio/ambiente_calles_guadalajara_v59_2.mp3')).size;
  assert.ok(loop > 60000 && loop < 400000, 'bucle de ~8 s a 128 kb/s');
});

test('Opción «Tamaño del texto»: se guarda, se aplica a <body> y agranda el marcador (más en vertical, sin encimarse)', () => {
  const main = fs.readFileSync(path.join(ROOT, 'js/app/main.js'), 'utf8'), ui = fs.readFileSync(path.join(ROOT, 'js/app/ui.js'), 'utf8');
  const html = fs.readFileSync(path.join(ROOT, 'Se_Me_Fue_El_Camion.html'), 'utf8'), css = fs.readFileSync(path.join(ROOT, 'css/release_visual.css'), 'utf8');
  assert.match(main, /textSize: \['normal', 'grande'\]/);
  assert.match(main, /textSize: readOpt\('textSize', 'normal'\)/);
  assert.match(main, /body\.classList\.toggle\('bigText', opt\.textSize === 'grande'\)/);
  assert.match(ui, /textSize: \(v\) => \(v === 'grande' \? 'GRANDE' : 'NORMAL'\)/);
  assert.ok(html.includes('data-opt="textSize"'), 'renglón en Opciones');
  const big = css.slice(css.indexOf('/* V59.2.0 · Opción «Tamaño del texto'));
  assert.match(big, /body\.bigText #hud \.objective\{font-size:11px\}/);
  const port = big.slice(big.indexOf('@media(orientation:portrait)'));
  assert.match(port, /body\.bigText #hud \.objective\{font-size:10px\}/, 'en vertical el objetivo pasa de 8 a 10 px');
  assert.match(port, /body\.bigText #hud>\.pill\{width:53vw;max-width:53vw\}/);
  assert.match(port, /body\.bigText #banner\{top:124px\}/, 'el letrero del tramo baja para no encimarse');
});
