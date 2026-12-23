#!/usr/bin/env bash
# Instala la app en un emulador, la abre y falla si se cierra o si el puente nativo da errores.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p arranque
SDK="$ANDROID_HOME/cmdline-tools/latest/bin"
IMG='system-images;android-36;google_apis;x86_64'
sudo chmod 666 /dev/kvm
yes | "$SDK/sdkmanager" "$IMG" emulator platform-tools >/dev/null
echo no | "$SDK/avdmanager" create avd -n kalura -k "$IMG" -d pixel_7 --force
"$ANDROID_HOME/emulator/emulator" -avd kalura -no-window -no-audio -no-boot-anim -no-snapshot -gpu swiftshader_indirect >arranque/emulador.log 2>&1 &
trap 'adb emu kill || true' EXIT
timeout 300 adb wait-for-device shell 'while [ "$(getprop sys.boot_completed)" != 1 ]; do sleep 2; done'
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
adb logcat -c
adb shell am start -W -n com.kalurafit.app/.MainActivity
sleep 40
adb exec-out screencap -p >arranque/android.png
adb logcat -d >arranque/registro.txt
adb shell pidof com.kalurafit.app
if grep -E 'FATAL EXCEPTION|\[nativo\]|Uncaught' arranque/registro.txt; then exit 1; fi
