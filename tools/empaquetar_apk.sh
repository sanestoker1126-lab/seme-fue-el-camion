#!/usr/bin/env bash
# Arma el APK de Android: Se_Me_Fue_El_Camion_V<versión>.apk en la raíz (juego completo, sin internet).
# Necesita JDK 17+, Gradle 8.7+ y el SDK de Android (plataforma 34 y build-tools 34) en ANDROID_HOME.
# La llave de firma se crea la primera vez en ~/.camion-apk/ (fuera del repo: es secreta). Guárdala: los APK
# siguientes deben firmarse con la misma llave para instalarse encima sin perder la partida.
# Uso: bash tools/empaquetar_apk.sh [versión]
set -euo pipefail
cd "$(dirname "$0")/.."
ROOT="$PWD"
V="${1:-$(node -e "require('./js/core/util.js');require('./js/core/config.js');console.log(globalThis.CAMION.CONFIG.version)")}"
IFS=. read -r MA MI PA <<<"$V"
CODE=$((MA * 1000 + MI * 100 + ${PA:-0}))
SDK="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-$HOME/android-sdk}}"
[ -d "$SDK/platforms/android-34" ] || { echo "Falta el SDK de Android (plataforma 34) en $SDK" >&2; exit 1; }

# 1. Los mismos archivos que el ZIP (tools/empaquetar.sh), en app/src/main/assets/www.
WWW=android/app/src/main/assets/www
rm -rf "$WWW"; mkdir -p "$WWW"
git ls-files \
  | grep -vE '^(tests|tools|docs|android|\.github)/|\.(md|py)$|^\.gitignore$' \
  | grep -vxF -f tools/assets_retirados.txt \
  | while IFS= read -r f; do mkdir -p "$WWW/$(dirname "$f")"; cp "$f" "$WWW/$f"; done

# 2. Llave de firma (una vez) y configuración local.
KEYDIR="${CAMION_APK_KEYS:-$HOME/.camion-apk}"
mkdir -p "$KEYDIR"
if [ ! -f "$KEYDIR/camion.jks" ]; then
  PASS="$(head -c 24 /dev/urandom | base64 | tr -dc 'A-Za-z0-9' | head -c 20)"
  keytool -genkeypair -v -keystore "$KEYDIR/camion.jks" -alias camion -keyalg RSA -keysize 2048 -validity 10000 \
    -storepass "$PASS" -keypass "$PASS" -dname "CN=Se me fue el camion" >/dev/null 2>&1
  printf 'storeFile=%s\nstorePassword=%s\nkeyAlias=camion\nkeyPassword=%s\n' "$KEYDIR/camion.jks" "$PASS" "$PASS" > "$KEYDIR/keystore.properties"
  chmod 600 "$KEYDIR/keystore.properties" "$KEYDIR/camion.jks"
fi
cp "$KEYDIR/keystore.properties" android/keystore.properties
echo "sdk.dir=$SDK" > android/local.properties

# 3. Compilar.
( cd android && gradle --no-daemon -q assembleRelease -PgameVersion="$V" -PgameVersionCode="$CODE" )
OUT="Se_Me_Fue_El_Camion_V${V}.apk"
cp android/app/build/outputs/apk/release/app-release.apk "$OUT"
"$SDK/build-tools/34.0.0/apksigner" verify "$OUT"
echo "$OUT · $(du -h "$OUT" | cut -f1) · versión $V ($CODE)"
