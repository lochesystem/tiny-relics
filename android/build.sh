#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
: "${ANDROID_HOME:?}" "${BUNDLETOOL:?}" "${UPLOAD_STORE:?}" "${UPLOAD_PASSWORD:?}"
tools="$ANDROID_HOME/build-tools/36.0.0"
jar36="$ANDROID_HOME/platforms/android-36/android.jar"
version=$(node -p 'require("./package.json").version')
code=${VERSION_CODE:-1}
out="$PWD/android/out"
rm -rf "$out"
mkdir -p "$out"/{res/{drawable-nodpi,mipmap-nodpi},classes,base/{manifest,dex,assets/public}}
npm test
node_modules/.bin/tsc --noEmit
node_modules/.bin/vite build --mode android --outDir android/out/web
cp -r "$out/web/." "$out/base/assets/public/"
rm -f "$out/base/assets/public/sprites.html"
cp -r android/res/. "$out/res/"
cp public/icon.png "$out/res/drawable-nodpi/relic.png"
cp public/icon192.png "$out/res/mipmap-nodpi/ic_launcher.png"
javac -source 8 -target 8 -bootclasspath "$tools/core-lambda-stubs.jar:$jar36" -d "$out/classes" android/MainActivity.java
"$tools/d8" --min-api 24 --lib "$jar36" --output "$out/base/dex" "$out"/classes/com/lochesystem/tinyrelics/*.class
"$tools/aapt2" compile --dir "$out/res" -o "$out/res.zip"
"$tools/aapt2" link -I "$jar36" --manifest android/AndroidManifest.xml --version-code "$code" --version-name "$version" --proto-format -o "$out/base.zip" "$out/res.zip"
unzip -qo "$out/base.zip" -d "$out/base"
mv "$out/base/AndroidManifest.xml" "$out/base/manifest/"
(cd "$out/base" && zip -qr ../module.zip .)
bundle="$out/Tiny-Relics-$version.aab"
java -jar "$BUNDLETOOL" build-bundle --modules="$out/module.zip" --output="$bundle"
jarsigner -keystore "$UPLOAD_STORE" -storepass:file "$UPLOAD_PASSWORD" "$bundle" upload
jarsigner -verify -keystore "$UPLOAD_STORE" -storepass:file "$UPLOAD_PASSWORD" "$bundle" upload
java -jar "$BUNDLETOOL" validate --bundle="$bundle"
java -jar "$BUNDLETOOL" build-apks --mode=universal --bundle="$bundle" --ks="$UPLOAD_STORE" --ks-key-alias=upload --ks-pass=file:"$UPLOAD_PASSWORD" --key-pass=file:"$UPLOAD_PASSWORD" --output="$out/store.apks"
unzip -p "$out/store.apks" universal.apk > "$out/store.apk"
# Independent tester package, same game and no debug capabilities.
sed 's/package="com.lochesystem.tinyrelics"/package="com.lochesystem.tinyrelics.test"/;s/label="Tiny Relics"/label="Tiny Relics Teste"/' android/AndroidManifest.xml > "$out/AndroidManifest.xml"
"$tools/aapt2" link -I "$jar36" --manifest "$out/AndroidManifest.xml" --version-code "$code" --version-name "$version" -A "$out/base/assets" -o "$out/raw.apk" "$out/res.zip"
(cd "$out/base/dex" && zip -q "$out/raw.apk" classes.dex)
"$tools/zipalign" -f 4 "$out/raw.apk" "$out/aligned.apk"
apk="$out/Tiny-Relics-$version-Teste.apk"
"$tools/apksigner" sign --ks "$UPLOAD_STORE" --ks-key-alias upload --ks-pass file:"$UPLOAD_PASSWORD" --out "$apk" "$out/aligned.apk"
for file in "$out/store.apk" "$apk"; do
  "$tools/apksigner" verify --verbose "$file"
  "$tools/aapt" dump badging "$file" > "$file.txt"
  grep -E "^package:|^targetSdkVersion:'36'|^launchable-activity:" "$file.txt"
  grep -q "^targetSdkVersion:'36'" "$file.txt"
  while IFS= read -r asset; do
    unzip -p "$file" "${asset#"$out/base/"}" | cmp - "$asset"
  done < <(find "$out/base/assets" -type f)
done
sha256sum "$bundle" "$apk"
