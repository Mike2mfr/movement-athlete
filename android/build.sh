#!/bin/bash
# Builds Project Mastery for Android with home-screen widgets.
# usage: ./build.sh path/to/apk-index.html out.apk   (key files in $KEYDIR)
set -e
cd "$(dirname "$0")"
BT=/opt/android/sdk/build-tools/35.0.0; AJ=/opt/android/sdk/platforms/android-34/android.jar
KEYDIR=${KEYDIR:-"/mnt/user-data/uploads/Applications/00 CLAUDE APPS/Project Mastery Android"}
VC=${VC:-4}; VN=${VN:-1.4}
cp "$1" assets/www/index.html
rm -rf build && mkdir -p build/res build/gen build/cls build/dex
$BT/aapt2 compile --dir res -o build/res/res.zip
$BT/aapt2 link -o build/base.apk -I $AJ --manifest AndroidManifest.xml --java build/gen --min-sdk-version 24 --target-sdk-version 34 --version-code $VC --version-name $VN -A assets build/res/res.zip
javac -source 8 -target 8 -bootclasspath $AJ -cp $AJ -d build/cls $(find src build/gen -name '*.java') 2>/dev/null
$BT/d8 --release --min-api 24 --lib $AJ --output build/dex $(find build/cls -name '*.class')
python3 -c "import zipfile,shutil; shutil.copy('build/base.apk','build/withdex.apk'); z=zipfile.ZipFile('build/withdex.apk','a',zipfile.ZIP_DEFLATED); z.write('build/dex/classes.dex','classes.dex'); z.close()"
python3 "$KEYDIR/sign_apk.py" build/withdex.apk "$2" "$KEYDIR/pm-signing-key.pem" "$KEYDIR/pm-signing-cert.der"
