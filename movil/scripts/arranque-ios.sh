#!/usr/bin/env bash
# Instala la app en un simulador de iPhone, la abre y falla si se cierra.
set -euo pipefail
trap 'echo "::error::Falla en la línea $LINENO: $BASH_COMMAND"' ERR
cd "$(dirname "$0")/.."
mkdir -p arranque
ID=$(xcrun simctl list devices available -j | python3 -c "
import json, sys
d = [x for r, l in sorted(json.load(sys.stdin)['devices'].items()) if 'iOS' in r for x in l if x['name'].startswith('iPhone')]
print(next((x for x in reversed(d) if 'Pro Max' in x['name']), d[-1])['udid'])")
xcrun simctl boot "$ID"
xcrun simctl bootstatus "$ID" -b >/dev/null
xcrun simctl install "$ID" ios/App/build/Build/Products/Release-iphonesimulator/App.app
xcrun simctl launch --console-pty "$ID" com.kalurafit.app >arranque/registro.txt 2>&1 &
for _ in $(seq 1 24); do
  sleep 10
  if grep -q '\[sonda\].*"lienzo":true' arranque/registro.txt; then break; fi
done
for n in 1 2; do
  sleep 25
  xcrun simctl io "$ID" screenshot "arranque/ios-$n.png"
done
# Mata el proceso gráfico de WebKit, como hace iOS cuando falta memoria: la escena tiene que volver entera.
corta() {
  pkill -9 -f com.apple.WebKit.GPU && echo "::notice::Proceso gráfico cortado" || echo "::warning::No se encuentra el proceso gráfico de WebKit"
  sleep 30
}
corta
xcrun simctl io "$ID" screenshot arranque/ios-corte.png
for _ in $(seq 1 18); do
  sleep 10
  if grep -q '\[sonda\].*"combate":' arranque/registro.txt; then break; fi
done
xcrun simctl io "$ID" screenshot arranque/ios-combate-pausa.png
corta
xcrun simctl io "$ID" screenshot arranque/ios-combate-corte.png
grep -o '\[sonda\].*' arranque/registro.txt | tail -12 | sed 's/^/::notice::/' || true
xcrun simctl spawn "$ID" launchctl list | grep com.kalurafit.app
if ! grep -q '\[sonda\].*"lienzo":true' arranque/registro.txt; then
  echo "::error::El héroe 3D no se ha dibujado en 4 minutos"
  exit 1
fi
