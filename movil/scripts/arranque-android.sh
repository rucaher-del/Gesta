#!/usr/bin/env bash
# Instala la app en un emulador, la abre y falla si se cierra o si el puente nativo da errores.
set -euo pipefail
trap 'echo "::error::Falla en la línea $LINENO: $BASH_COMMAND"' ERR
cd "$(dirname "$0")/.."
mkdir -p arranque
SDK="$ANDROID_HOME/cmdline-tools/latest/bin"
export PATH="$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$PATH"
IMG='system-images;android-36;google_apis;x86_64'
sudo chmod 666 /dev/kvm
(set +o pipefail; yes | "$SDK/sdkmanager" "$IMG" emulator platform-tools >/dev/null) # yes acaba siempre con SIGPIPE
echo no | "$SDK/avdmanager" create avd -n kalura -k "$IMG" -d pixel_7 --force
emulator -avd kalura -no-window -no-audio -no-boot-anim -no-snapshot -gpu swiftshader_indirect >arranque/emulador.log 2>&1 &
trap 'adb emu kill || true' EXIT
timeout 300 adb wait-for-device shell 'while [ "$(getprop sys.boot_completed)" != 1 ]; do sleep 2; done'
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
adb logcat -c
adb shell am start -W -n com.kalurafit.app/.MainActivity
sleep 40
adb exec-out screencap -p >arranque/android.png
adb logcat -d >arranque/registro.txt
errores=$(grep -E 'AndroidRuntime.*(FATAL|com\.kalurafit)|Capacitor.*(\[nativo\]|Uncaught|Msg: .*Error)' arranque/registro.txt | head -5 || true)
if [ -n "$errores" ]; then
  while read -r l; do echo "::error::$l"; done <<<"$errores"
  exit 1
fi
adb shell pidof com.kalurafit.app
