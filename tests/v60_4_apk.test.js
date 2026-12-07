// V60.4.0 · APK de Android (android/ + tools/empaquetar_apk.sh): el juego se sirve desde el APK con un origen seguro,
// sin internet, sin service worker (no duplica el juego en la caché) y con ATRÁS = ESC.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ROOT = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');

test('APK: la app abre el juego desde sus recursos y no sale a internet', () => {
  const act = read('android/app/src/main/java/mx/sememefue/camion/MainActivity.java');
  assert.match(act, /https:\/\/" \+ HOST \+ "\/www\/Se_Me_Fue_El_Camion\.html/);
  assert.match(act, /addPathHandler\("\/www\/", new WebViewAssetLoader\.AssetsPathHandler/);
  assert.match(act, /if \(!HOST\.equals\(request\.getUrl\(\)\.getHost\(\)\)\) return blocked\(\)/);
  assert.match(act, /setServiceWorkerClient[\s\S]{0,200}return blocked\(\)/);
  assert.match(act, /setDomStorageEnabled\(true\)/, 'sin localStorage no se guarda la partida');
  assert.match(act, /setMediaPlaybackRequiresUserGesture\(false\)/);
  assert.match(act, /key:'Escape'/);
  // El juego tolera que el service worker no se registre.
  assert.match(read('js/app/main.js'), /serviceWorker\.register\('sw\.js'\)\.catch\(\(\) => \{\}\)/);
});

test('APK: mismos archivos que el ZIP; llave y archivos del juego fuera de git', () => {
  const sh = read('tools/empaquetar_apk.sh'), zip = read('tools/empaquetar.sh'), gi = read('.gitignore');
  assert.ok(sh.includes("grep -vxF -f tools/assets_retirados.txt") && zip.includes("grep -vxF -f tools/assets_retirados.txt"));
  assert.match(sh, /\^\(tests\|tools\|docs\|android\|\\\.github\)\//);
  for (const g of ['android/app/src/main/assets/', 'android/keystore.properties', 'android/local.properties', 'Se_Me_Fue_El_Camion_V*.apk']) assert.ok(gi.includes(g), g);
  assert.match(sh, /KEYDIR="\$\{CAMION_APK_KEYS:-\$HOME\/\.camion-apk\}"/);
  const gradle = read('android/app/build.gradle');
  assert.match(gradle, /applicationId 'mx\.sememefue\.camion'/);
  assert.match(read('android/app/src/main/AndroidManifest.xml'), /android:screenOrientation="fullSensor"/);
});
