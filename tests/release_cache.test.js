const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(ROOT, file), 'utf8');

test('V59.0.8: cada recurso runtime modificado usa el token actual en HTML y en el Service Worker', () => {
  const config = read('js/core/config.js');
  const version = config.match(/version:\s*'([^']+)'/)[1];
  const html = read('Se_Me_Fue_El_Camion.html');
  const sw = read('sw.js');
  assert.equal(version, '59.0.8');
  assert.ok(sw.includes("CACHE_PREFIX + '" + version + "'"), 'caché PWA y config coinciden');

  const changedRuntime = [
    'css/release_visual.css',
    'js/core/config.js',
    'js/core/levels.js',
    'js/core/story.js',
    'js/core/contracts.js',
    'js/core/toxifamilia.js',
    'js/core/world.js',
    'js/core/parafalls_build.js',
    'js/core/game.js',
    'js/app/art_production.js',
    'js/app/render.js',
    'js/app/input.js',
    'js/app/ui.js',
    'js/app/main.js',
    'js/app/toxifamilia_cinematic.js'
  ];
  for (const file of changedRuntime) {
    const url = `${file}?v=${version}`;
    assert.ok(html.includes(url), `HTML usa ${url}`);
    assert.ok(sw.includes(url), `Service Worker precarga ${url}`);
  }
});

test('el empaquetador publica un único artefacto por versión y no limpia las entregas previas', () => {
  const packager = read('tools/empaquetar.sh');
  assert.match(packager, /if \[\[ -e "\$FINAL_OUT" \|\| -e "\$ZIP" \]\]/);
  assert.match(packager, /STAGING_ROOT=/);
  assert.match(packager, /trap cleanup EXIT/);
  assert.match(packager, /ln -- "\$ZIP_TMP" "\$ZIP"/);
  assert.doesNotMatch(packager, /rm -rf "\$OUT" "\$\{NAME\}\.zip"/);
});
