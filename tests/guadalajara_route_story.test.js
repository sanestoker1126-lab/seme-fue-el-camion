const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { load } = require('./helpers');

const NS = load();
const GDL = NS.LEVELS.MISSIONS.find((mission) => mission.id === 'guadalajara');
const STORY = NS.STORY;
const CT = NS.Contracts;

const EXPECTED_STOPS = [
  'guadalajara', 'gdl_noche', 'azoteas', 'centro_historico', 'portales', 'zapopan',
  'arcadas', 'metro', 'mercado_tapatio', 'parque_metropolitano', 'tlaquepaque',
  'anden_tren_ligero', 'plaza_jacarandas'
];

test('Guadalajara sigue una persecución urbana de trece paradas hasta la Plaza', () => {
  assert.ok(GDL, 'la campaña declara la misión Guadalajara');
  assert.deepEqual(GDL.levels.map((level) => level.id), EXPECTED_STOPS);
  assert.match(STORY.INTRO[1].text, /trece paradas/i);
  assert.match(STORY.INTRO[1].text, /Plaza de las Jacarandas/i);
  assert.doesNotMatch(STORY.INTRO[1].text, /esperará cinco minutos en la terminal/i);
});

test('las escenas clave enlazan Arcadas → Línea 3 → Mercado → Parque → Plaza → Calzada', () => {
  assert.match(STORY.CHAPTERS[9].line, /ret[eé]n.*terminal.*L[ií]nea 3/i);
  assert.match(STORY.CHAPTERS[10].line, /L[ií]nea 3.*Mercado/i);
  assert.match(STORY.CHAPTERS[11].line, /tablero de ruta.*cristales/i);
  assert.match(STORY.CHAPTERS[12].line, /sendero.*Tlaquepaque/i);
  assert.match(STORY.CHAPTERS[13].line, /chofer.*caf[eé].*and[eé]n/i);
  assert.match(STORY.CHAPTERS[14].line, /paso elevado.*Plaza/i);
  assert.match(STORY.CHAPTERS[15].line, /Ruta 6.*Calzada/i);
});

test('las razones de contrato explican el objetivo sin convertir los bonus en requisitos nuevos', () => {
  for (const level of GDL.levels) {
    const plan = CT.PLAN[level.id];
    assert.ok(plan && plan.why.length > 20, 'pista de historia para ' + level.id);
    assert.ok(plan.main && plan.bonus, 'objetivo principal y bonus preexistentes en ' + level.id);
  }
  assert.match(CT.PLAN.gdl_noche.why, /USB 4/i);
  assert.match(CT.PLAN.azoteas.why, /USB 5/i);
  assert.match(CT.PLAN.arcadas.why, /L[ií]nea 3/i);
  assert.match(CT.PLAN.plaza_jacarandas.why, /ret[eé]n de la Calzada/i);
});

test('el HUD muestra el avance solo durante Guadalajara y limita los índices a las 13 paradas', () => {
  assert.equal(STORY.routeHudText('guadalajara', 0, 13), 'RUTA 6 · 01/13');
  assert.equal(STORY.routeHudText('guadalajara', 12, 13), 'RUTA 6 · 13/13');
  assert.equal(STORY.routeHudText('guadalajara', 99, 13), 'RUTA 6 · 13/13');
  assert.equal(STORY.routeHudText('submarino', 0, 3), '');
  assert.equal(STORY.routeHudText('guadalajara', 0, 12), '');
  const ui = fs.readFileSync(path.join(__dirname, '..', 'js/app/ui.js'), 'utf8');
  assert.match(ui, /ST\.routeHudText\(G\.missionId, G\.tramo, total\)/);
});
