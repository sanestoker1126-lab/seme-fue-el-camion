const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
require('../js/core/toxifamilia.js');
require('../js/core/story.js');
const T = globalThis.CAMION.TOXIFAMILIA;
const STORY = globalThis.CAMION.STORY;
const ROOT = path.resolve(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(ROOT, file), 'utf8');
const validate = (set) => T.validate(T[set]);

test('La Toxi Familia empieza en la escuela y cada bloque deja a Sofía en el mundo correspondiente', () => {
  const opening = validate('SCENES');
  assert.equal(opening[0].id, 'esc_aula_inicio');
  assert.match(opening[0].tag, /ESCUELA/);
  assert.deepEqual(opening.at(-1).nextMission, { mission: 0, tramo: 0 });

  const arrivals = [
    ['GDL_TRANSITION', 1, 'gdl_terraza'],
    ['MARINO', 2, 'mar_orilla'],
    ['ESPACIO', 3, 'orbita_cubierta'],
    ['PARAFALLS', 4, 'pf_repisa']
  ];
  for (const [set, mission, id] of arrivals) {
    const scenes = validate(set);
    assert.equal(scenes.at(-1).id, id, set + ' cierra con la llegada');
    assert.equal(scenes.at(-1).arrival, mission, set + ' enlaza al mundo jugable');
  }
  assert.ok(validate('CALZADA').some((scene) => scene.id === 'cz_moto_9'));
  assert.ok(validate('CALZADA_FIN').some((scene) => scene.id === 'czf_corriente'));
});

test('los rótulos de victoria enlazan cada mundo con el siguiente beat confirmado', () => {
  const submarineEnd = STORY.ending(0, 0, 3, 'submarino').text;
  assert.match(submarineEnd, /cápsula de la Toxifamilia/);
  assert.deepEqual(STORY.victoryCinematic('submarino'), ['¡A LA ESCOTILLA!', 'LA CÁMARA SE SELLA…', 'LA CÁPSULA LOS ESPERA']);
  assert.deepEqual(STORY.victoryCinematic('espacial'), ['¡TODAS AL MÓDULO!', 'DESPEGUE LUNAR…', 'RUMBO A LA TIERRA']);
  assert.deepEqual(STORY.victoryCinematic('guadalajara'), ['¡LUNA, MORITA, SUBAN!', 'EL MOTOR ARRANCA…', 'SIGUE LA CALZADA']);
  assert.deepEqual(STORY.victoryCinematic('escuela'), ['¡LUNA, MORITA, SUBAN!', 'EL MOTOR ARRANCA…', 'RUMBO A GUADALAJARA']);
  assert.deepEqual(STORY.victoryCinematic('parafalls', true), ['¡VENGAN, GATAS!', 'EL PORTAL SE ABRE…', 'RUMBO A PUENTE GRANDE']);
  assert.match(read('js/app/render.js'), /STORY\.victoryCinematic\(G\.missionId, !!G\.world\.portal\)/);
});

test('el epílogo nombra el cierre del Archivo 01 y mantiene la secuencia de Puente Grande', () => {
  const finale = validate('EPILOGUE');
  assert.deepEqual(finale.map((scene) => scene.id), ['pc_reja', 'pc_apagon', 'pc_legend']);
  assert.match(finale[0].tag, /PUENTE GRANDE/);
  assert.equal(finale.at(-1).title, 'FIN DEL ARCHIVO 01 · LEGEND OF PRESOS');
  assert.match(finale.at(-1).text, /LA VERDADERA BATALLA COMIENZA AHORA/);

  const main = read('js/app/main.js');
  assert.match(main, /if \(e\.postCredits && opt\.cinematics && store\.get\(EPILOGUE_CINE_KEY, '0'\) !== '1'\) playEpilogue\(\)/);
  assert.match(main, /set: 'epilogo', onDone: \(\) => store\.set\(EPILOGUE_CINE_KEY, '1'\)/);
  assert.match(main, /PARAFALLS_CINE_KEY, EPILOGUE_CINE_KEY\]/);
  assert.match(read('js/app/toxifamilia_cinematic.js'), /btnEpilogo.*ESCENA FINAL/s);
});

test('borrar progreso descarta la sesión activa y elimina la marca de llegada de La Calzada', () => {
  const main = read('js/app/main.js');
  assert.match(main, /G\.save = NS\.Game\.defaultSave\(\);\s*G\.discardRun\(\);\s*store\.set\(SAVE_KEY/);
  assert.match(main, /SPACE_CINE_KEY, CALZADA_CINE_KEY, PARAFALLS_CINE_KEY/);
  assert.match(main, /function toMenu\(\)[\s\S]*ui\.show\('menu'\); refreshCineMenu\(\)/);
});
