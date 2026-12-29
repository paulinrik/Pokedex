#!/bin/sh
# Gera instalar/Pokedex.apk com o app e as imagens dentro.
# Ubuntu: apt install aapt apksigner zipalign dalvik-exchange android-sdk-platform-23 python3-pil
# Uso: KEYSTORE=caminho SENHA=senha sh build.sh
set -e
cd "$(dirname "$0")"
RAIZ=../../..
JAR=/usr/lib/android-sdk/platforms/android-23/android.jar
T=$(mktemp -d)
mkdir -p "$T/stubs" "$T/cls" "$T/assets/www"

# Arquivos do app (os mesmos do site) e imagens (baixadas uma vez, fora do git)
(cd $RAIZ && cp index.html style.css *.js locais.json manifest.webmanifest icon-192.png icon-512.png "$T/assets/www/")
SPRITES=${SPRITES:-$PWD/sprites}
python3 baixar_sprites.py "$SPRITES"
cp -r "$SPRITES" "$T/assets/sprites"

javac -nowarn --release 8 -cp "$JAR" -d "$T/stubs" stubs/android/webkit/*.java
javac -nowarn --release 8 -cp "$JAR:$T/stubs" -d "$T/cls" src/io/github/paulinrik/pokedex/MainActivity.java
dalvik-exchange --dex --min-sdk-version=24 --output="$T/classes.dex" "$T/cls"
aapt package -f -M AndroidManifest.xml -S res -A "$T/assets" -I "$JAR" --min-sdk-version 24 --target-sdk-version 34 -F "$T/app.apk"
(cd "$T" && aapt add app.apk classes.dex >/dev/null)
zipalign -f 4 "$T/app.apk" "$T/alinhado.apk"
apksigner sign --ks "$KEYSTORE" --ks-pass "pass:$SENHA" --v4-signing-enabled false --out ../../Pokedex.apk "$T/alinhado.apk"
rm -r "$T"
