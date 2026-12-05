// V58.8.35 · Rendimiento: las capas de ambiente difusas usan suavizado ligero (bilineal) y las nítidas conservan el alto.
// Medido en el bucle real del juego: cascadas medias 39–42 → 56–57 cuadros/s; plataforma final 31–43 → 59.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'app', 'render.js'), 'utf8');

test('capas difusas marcadas como suaves (cascadas y canal) y no las nítidas (Luna)', () => {
  for (const layer of ['depth/atmosphere_0${page}.webp', 'depth/foreground_0${page}.webp', 'layers/05_plancton_flotante.png', 'layers/06_burbujas_ligeras.png']) {
    const line = src.split('\n').find((l) => l.includes(layer));
    assert.ok(line, 'falta la capa ' + layer);
    assert.match(line, /soft: true/, layer + ' debe ser suave');
  }
  for (const layer of ['layers/01_estrellas_lejanas.png', 'layers/07_luz_cristales.png']) {
    const line = src.split('\n').find((l) => l.includes(layer));
    assert.ok(line && !/soft: true/.test(line), layer + ' debe conservar el suavizado alto');
  }
  assert.match(src, /tile: g\.tile \|\| 0, soft: !!g\.soft \}/, 'el grupo cacheado conserva la marca soft');
});

test('el suavizado ligero solo se aplica con condición y se restaura', () => {
  const lows = src.match(/imageSmoothingQuality = 'low'/g) || [];
  // V58.8.41 (La Escuela 2.5D): + sombras en la pared y piezas cercanas (en el lienzo principal, se restauran) y dos
  // lienzos auxiliares (capa de luz y recorte de piezas), que no tocan la calidad del lienzo principal.
  // V60.1: + el cielo arriba de la primera lámina de Parafalls (lienzo de 64 × 64 ampliado; se restaura).
  assert.strictEqual(lows.length, 9, 'nueve usos: los cuatro de V58.8.35–39, los cuatro de la escuela 2.5D y el cielo de Parafalls');
  assert.match(src, /const q0 = ctx\.imageSmoothingQuality; ctx\.imageSmoothingQuality = 'low';\s+ctx\.drawImage\(cap, dx, y1, dw, h\);[\s\S]{0,900}?ctx\.imageSmoothingQuality = q0;\s+\}/);
  // V59.2.0: el fundido de las uniones de Guadalajara amplía su lienzo al píxel más cercano, entre save y restore.
  assert.match(src, /ctx\.save\(\); ctx\.setTransform\(1, 0, 0, 1, 0, 0\); ctx\.globalAlpha = 1; ctx\.imageSmoothingEnabled = false;\s+ctx\.drawImage\(fadeCv, 0, 0, w2, h2, dx1, dy1, w, h\);\s+ctx\.restore\(\);/);
  assert.match(src, /const q0 = ctx\.imageSmoothingQuality; ctx\.imageSmoothingQuality = 'low'; drawCompanions\(G, T\); drawPlayer\(G, T\); ctx\.imageSmoothingQuality = q0;/);
  assert.match(src, /q0 = ctx\.imageSmoothingQuality;\s+ctx\.imageSmoothingQuality = 'low';   \/\/ piezas desenfocadas/);
  assert.match(src, /ctx\.globalAlpha = 1; ctx\.imageSmoothingQuality = q0;\s+if \(qScale < 0\.8\) return;/);
  assert.match(src, /lx\.clearRect\(0, 0, w, h\); lx\.imageSmoothingQuality = 'low';/);
  assert.match(src, /c\.clearRect\(0, 0, pw, ph\);\s+c\.imageSmoothingQuality = 'low';/);
  // V58.8.42: los mosaicos se pintan en el contexto que se les pase (el mar, en la capa de luz a media resolución).
  assert.match(src, /if \(g\.soft\) c\.imageSmoothingQuality = 'low';\s+\/\/ V58\.8\.35: plancton/);
  assert.match(src, /function drawDepthTiles\(g, G, sc, B, xx1, xx2, yy1, yy2, c = ctx\) \{/);
  assert.match(src, /if \(lx\) blitLightRows\(yy1, yy2\);/);
  assert.match(src, /if \(g\.soft\) ctx\.imageSmoothingQuality = 'low';\s+\/\/ V58\.8\.35: ver SOFT_FX\s+ctx\.drawImage\(g\.canvas[^\n]+\n\s+ctx\.imageSmoothingQuality = q0;/);
  assert.match(src, /\* 1\.08 >= 0\.8\) ctx\.imageSmoothingQuality = 'low';\s+drawBandTiles\([^)]*\);\s+ctx\.imageSmoothingQuality = q0;/);
  // V58.8.39: blitCrop usa el bilineal solo cerca de 1:1 (0,7–1,6) y restaura la calidad al terminar.
  assert.match(src, /near1 = r > 0\.7 && r < 1\.6;\s+if \(near1\) ctx\.imageSmoothingQuality = 'low';/);
  assert.match(src, /if \(near1\) ctx\.imageSmoothingQuality = q0;\s+\}/);
});
