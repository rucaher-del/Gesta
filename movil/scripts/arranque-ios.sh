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
xcrun simctl launch "$ID" com.kalurafit.app
sleep 100 # sin tarjeta gráfica, el héroe 3D tarda más de medio minuto en salir
xcrun simctl io "$ID" screenshot arranque/ios.png
xcrun simctl spawn "$ID" launchctl list | grep com.kalurafit.app
xcrun simctl shutdown "$ID"
