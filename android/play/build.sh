#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
: "${PLAY_CONFIG:?}" "${VERSION_CODE:?}" "${UPLOAD_STORE:?}" "${UPLOAD_PASSWORD:?}"
out=android/play/generated
rm -rf "$out"
mkdir -p "$out"/{java,assets/public,res/{drawable-nodpi,mipmap-nodpi}}
cp -r android/res/. "$out/res/"
cp public/icon.png "$out/res/drawable-nodpi/relic.png"
cp public/icon192.png "$out/res/mipmap-nodpi/ic_launcher.png"
sed '/game.setWebViewClient/a\        PlayBridge.install(this, game);' android/MainActivity.java > "$out/java/MainActivity.java"
sed -e 's/ package="com.lochesystem.tinyrelics"//' \
    -e 's|<uses-sdk .*|<uses-permission android:name="android.permission.INTERNET"/>|' \
    -e '/<activity /i\        <meta-data android:name="com.google.android.gms.games.APP_ID" android:value="@string/games_app_id"/>\n        <meta-data android:name="com.google.android.gms.games.SUPPRESS_GAME_PROFILE_CREATION" android:value="true"/>' android/AndroidManifest.xml > "$out/AndroidManifest.xml"
node --experimental-strip-types --input-type=module <<'JS'
import {readFileSync,writeFileSync} from "node:fs"
import {board} from "./src/legends.ts"
const {appId,boards}=JSON.parse(readFileSync(process.env.PLAY_CONFIG,"utf8"))
const ids=Array.from({length:16},(_,i)=>boards[board(i>>3,i%8-1)])
if(!/^[1-9]\d+$/.test(appId)||ids.some(x=>typeof x!=="string"||!/^Cg[A-Za-z0-9_-]+$/.test(x))||new Set(ids).size!==16||Object.keys(boards).length!==16)throw Error("Confira o projeto e os 16 IDs de placar")
writeFileSync("android/play/generated/assets/boards.json",JSON.stringify(ids))
writeFileSync("android/play/generated/res/values/play.xml",'<resources><string name="games_app_id" translatable="false">'+appId+'</string></resources>')
JS
npm test
node_modules/.bin/tsc --noEmit
node_modules/.bin/vite build --mode android --outDir "$out/assets/public"
rm -f "$out/assets/public/sprites.html"
gradle -p android/play bundleRelease
