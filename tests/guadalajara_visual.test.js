const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const NS = require('./helpers').load();
require('../js/app/render.js');

const base = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(base, p), 'utf8');
const mission = NS.LEVELS.MISSIONS.find((m) => m.id === 'guadalajara');
const render = NS.Render;

test('Guadalajara: todos los tramos tienen identidad visual propia y asignación cubierta', () => {
  assert.ok(mission, 'la misión Guadalajara está definida');
  assert.equal(mission.levels.length, 13);
  const covered = new Set([...Object.keys(render.BACKDROPS), ...Object.keys(render.PAINTERS)]);
  for (const level of mission.levels) assert.ok(covered.has(level.id), `${level.id} tiene fondo procedural o perfil de parallax`);
  assert.deepEqual(Object.keys(render.PAINTERS).filter((id) => mission.levels.some((level) => level.id === id)).sort(), ['azoteas', 'metro', 'tlaquepaque']);
});

test('Guadalajara: perfiles de fondo reflejan el horario y no precargan capas antiguas con franjas', () => {
  const sourceTokens = (id) => {
    const def = render.BACKDROPS[id];
    return [def && def.top, def && def.bottom].flatMap((layers) => (layers || []).flatMap(([srcs]) => srcs));
  };
  assert.ok(sourceTokens('gdl_noche').some((src) => src === '@gdl:night:sky'));
  assert.ok(sourceTokens('centro_historico').some((src) => src === '@gdl:day:sky'));
  assert.ok(sourceTokens('arcadas').some((src) => src === '@gdl:dawn:sky'));
  assert.ok(sourceTokens('parque_metropolitano').some((src) => src === '@gdl:park:city'));
  assert.ok(sourceTokens('tlaquepaque').some((src) => src === '@gdl:warm:city'));
  assert.ok(!render.backdropUrls().some((url) => url.includes('@gdl:')));
  assert.ok(!render.backdropUrls().some((url) => /parallax\/guadalajara(?:\/|_v584\/)/.test(url)));
});

test('Azoteas, Metro y Tlaquepaque: sus pintores no dependen de recortes del atlas antiguo', () => {
  const calls = { drawImage: 0 };
  const gradient = { addColorStop() {} };
  const ctx = new Proxy({}, {
    get(target, key) {
      if (key in target) return target[key];
      if (key === 'drawImage') return () => { calls.drawImage++; };
      if (key === 'createLinearGradient' || key === 'createRadialGradient') return () => gradient;
      return () => {};
    },
    set(target, key, value) { target[key] = value; return true; }
  });
  for (const id of ['azoteas', 'metro', 'tlaquepaque']) assert.equal(render.PAINTERS[id](ctx, 600, 1000), true, `${id} pinta sin imágenes externas`);
  assert.equal(calls.drawImage, 0, 'ningún pintor se sale de los límites de un atlas');
  const source = read('js/app/render.js');
  assert.ok(!source.includes('assets/backgrounds/atlas_parallax_city.webp'));
  assert.ok(!source.includes('drawImage(atlas'));
});

test('tinte de Terminal: tono de amanecer más cálido sin alterar su mapa', () => {
  const arcadas = NS.LEVELS.LEVEL_SEQUENCE.find((level) => level.id === 'arcadas');
  assert.ok(arcadas);
  assert.equal(arcadas.tint, 0xffd3a0);
  assert.equal(arcadas.shade, 0.09);
  assert.equal(arcadas.baseMap, NS.LEVELS.TERMINAL_MAP);
});
