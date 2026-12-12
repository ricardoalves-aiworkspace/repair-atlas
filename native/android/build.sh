#!/usr/bin/env bash
# From repo root, after npm run build. Requires Java 17+, Android SDK 35.
set -eu
B=${BUILD_TOOLS:-"$ANDROID_HOME/build-tools/35.0.0"}
JAR=${ANDROID_JAR:-"$ANDROID_HOME/platforms/android-35/android.jar"}
OUT=$(mktemp -d)
mkdir -p "$OUT/assets" "$OUT/classes"
cp dist/repair-atlas.html "$OUT/assets/index.html"
compiler=(javac)
if [[ -n "${ECJ:-}" ]]; then compiler=(java -jar "$ECJ"); fi
"${compiler[@]}" -source 8 -target 8 -bootclasspath "$JAR:$B/core-lambda-stubs.jar" -d "$OUT/classes" native/android/MainActivity.java
"$B/d8" --lib "$JAR" --min-api 26 --output "$OUT" "$OUT"/classes/io/github/ricardoalves/repairatlas/*.class
"$B/aapt" package -f -M native/android/AndroidManifest.xml -I "$JAR" -A "$OUT/assets" -F "$OUT/app.apk"
(cd "$OUT" && "$B/aapt" add app.apk classes.dex)
"$B/zipalign" -f 4 "$OUT/app.apk" "$OUT/aligned.apk"
keytool -genkeypair -keystore "$OUT/test.p12" -storepass android -alias atlas -keyalg RSA -keysize 2048 -validity 365 -dname 'CN=Repair Atlas Test'
"$B/apksigner" sign --ks "$OUT/test.p12" --ks-pass pass:android --out dist/RepairAtlas-test.apk "$OUT/aligned.apk"
"$B/apksigner" verify --verbose dist/RepairAtlas-test.apk
