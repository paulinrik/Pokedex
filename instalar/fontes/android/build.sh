#!/bin/sh
# Gera instalar/Pokedex.apk. Ubuntu: apt install aapt apksigner zipalign dalvik-exchange android-sdk-platform-23
# Uso: KEYSTORE=caminho SENHA=senha sh build.sh
set -e
cd "$(dirname "$0")"
JAR=/usr/lib/android-sdk/platforms/android-23/android.jar
T=$(mktemp -d)
mkdir "$T/cls"
javac -nowarn --release 8 -cp "$JAR" -d "$T/cls" src/io/github/paulinrik/pokedex/MainActivity.java
dalvik-exchange --dex --min-sdk-version=24 --output="$T/classes.dex" "$T/cls"
aapt package -f -M AndroidManifest.xml -S res -I "$JAR" --min-sdk-version 24 --target-sdk-version 34 -F "$T/app.apk"
(cd "$T" && aapt add app.apk classes.dex >/dev/null)
zipalign -f 4 "$T/app.apk" "$T/alinhado.apk"
apksigner sign --ks "$KEYSTORE" --ks-pass "pass:$SENHA" --v4-signing-enabled false --out ../../Pokedex.apk "$T/alinhado.apk"
rm -r "$T"
