const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ROOT = path.join(__dirname, '..');

const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
function pngSize(file) {
  const b = fs.readFileSync(path.join(ROOT, file));
  assert.equal(b.toString('hex', 0, 8), '89504e470d0a1a0a', `${file} es PNG`);
  return [b.readUInt32BE(16), b.readUInt32BE(20)];
}
function productionAtlases() {
  const source = read('js/app/art_production.js');
  const match = source.match(/NS\.ART\.PRODUCTION\s*=\s*(\{.*\});/s);
  assert.ok(match, 'registro NS.ART.PRODUCTION presente');
  return JSON.parse(match[1]);
}

test('Astronauta con espada: mapa de cuadros y secuencias compatibles con V59', () => {
  const dir = 'assets/production/sofia_astronauta_espada';
  const atlas = JSON.parse(read(`${dir}/atlas.json`));
  const [w, h] = pngSize(`${dir}/atlas.png`);
  assert.deepEqual([w, h], atlas.size);
  assert.equal(atlas.schema, 'se-me-fue-el-camion.production-atlas.v1');
  assert.equal(atlas.frame_count, 13);
  assert.equal(atlas.scale, 0.6867, 'escala igualada al alto visible del astronauta actual');

  for (const [name, frame] of Object.entries(atlas.frames)) {
    const [x, y, fw, fh] = frame.rect;
    const [px, py] = frame.pivot;
    assert.ok(x >= 0 && y >= 0 && fw > 0 && fh > 0, `${name}: rectángulo válido`);
    assert.ok(x + fw <= w && y + fh <= h, `${name}: contenido dentro del atlas`);
    assert.ok(px >= 0 && px <= fw && py === fh, `${name}: ancla de pies dentro del cuadro`);
    assert.equal(frame.direction, 'right');
  }
  assert.deepEqual(Object.keys(atlas.frames), [
    'idle_34', 'idle_35', 'idle_36', 'idle_37', 'idle_38',
    'slash_21', 'slash_22', 'slash_23', 'slash_24',
    'heavy_25', 'heavy_26', 'heavy_27', 'heavy_28'
  ]);
  assert.deepEqual(atlas.clips.idle_sword.frames.map((f) => f[6]), Array(5).fill('right'));
  assert.equal(atlas.clips.idle_sword.ms, 180);
  assert.equal(atlas.clips.idle_sword.loop, true);
  assert.equal(atlas.clips.sword_slash.frames.length, 4);
  assert.equal(atlas.clips.sword_slash.ms, 55);
  assert.equal(atlas.clips.sword_slash.loop, false);
  assert.equal(atlas.clips.sword_heavy.frames.length, 4);
  assert.equal(atlas.clips.sword_heavy.ms, 80);
  assert.equal(atlas.clips.sword_heavy.loop, false);

  const csv = read(`${dir}/frames.csv`);
  for (const n of [21, 22, 23, 24, 25, 26, 27, 28, 34, 35, 36, 37, 38]) assert.match(csv, new RegExp(`,${n},`), `índice de guía ${n} documentado`);
});

test('Astronauta con espada: render, precarga y caché usan los recursos nuevos sin reemplazar el atlas base', () => {
  const production = productionAtlases();
  const sword = production.sofia_astronauta_espada;
  assert.equal(sword.sheet, 'assets/production/sofia_astronauta_espada/atlas.png');
  assert.ok(sword.clips.idle_sword && sword.clips.sword_slash && sword.clips.sword_heavy);
  assert.ok(production.sofia_astronauta.clips.walk, 'el atlas base conserva su caminar');

  const render = read('js/app/render.js');
  assert.match(render, /idle:'idle_sword',kick:'sword_slash'/);
  assert.match(render, /outfit==='astronauta' && ropt\.spaceSword \?/);
  assert.match(render, /spaceSword: false/);
  assert.match(render, /swordClip \? 'sofia_astronauta_espada' : 'sofia_astronauta'/);
  assert.match(render, /SOFIA_BASE \* \(prodAstro \? prodAstro\.scale : 1\)/);
  assert.match(render, /sofia_astronauta_espada\/atlas\.png/);
  assert.match(render, /swordClip === 'sword_slash' && prodAstro/);

  const main = read('js/app/main.js');
  const startRun = main.slice(main.indexOf('function startRun'), main.indexOf('function playStory'));
  assert.ok(startRun.indexOf("R.enterWorld('espacial')") < startRun.indexOf('R.preload(SPACE_PLAYER_ART)'), 'cambia el renderer de mundo antes de precargar');
  assert.match(startRun, /Promise\.race\(\[R\.preload\(SPACE_PLAYER_ART\), timeout\]\)/);
  assert.match(startRun, /begin\(Array\.isArray\(loaded\) && loaded\.every\(Boolean\)\)/);
  assert.match(startRun, /R\.setOptions\(\{ spaceSword: mission === 3 && swordReady \}\)/);

  const sw = read('sw.js');
  for (const ext of ['atlas.json', 'atlas.png']) {
    assert.ok(sw.includes(`assets/production/sofia_astronauta_espada/${ext}`), `Service Worker registra ${ext}`);
  }
  const builder = read('tools/arte/build_astronauta_espada.py');
  assert.match(builder, /CUTOUTS/);
  assert.match(builder, /sync_art_production/);
});
