// Prueba el puente en Chromium con un Capacitor simulado. Uso: npm run web && node pruebas/puente.mjs
import assert from 'node:assert/strict';
import { createReadStream, existsSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { extname, join } from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
const WWW = new URL('../www', import.meta.url).pathname;
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = createServer((q, r) => {
  const f = join(WWW, q.url === '/' ? 'index.html' : decodeURIComponent(q.url.split('?')[0]));
  if (!existsSync(f)) return r.writeHead(404).end();
  r.writeHead(200, { 'content-type': TIPOS[extname(f)] || 'application/octet-stream' });
  createReadStream(f).pipe(r);
}).listen(0);
await new Promise((ok) => srv.once('listening', ok));
const URL_APP = `http://localhost:${srv.address().port}/`;

function simular(prefs) {
  const M = {
    App: ['addListener', 'minimizeApp', 'removeListener'], Clipboard: ['write', 'read'], Filesystem: ['writeFile'], Haptics: ['impact', 'vibrate'],
    LocalNotifications: ['cancel', 'schedule', 'checkPermissions', 'requestPermissions'], Preferences: ['get', 'set'], Share: ['share'],
    SplashScreen: ['hide'], KeepAwake: ['keepAwake', 'allowSleep'], TextToSpeech: ['speak', 'stop'],
  };
  window.androidBridge = {};
  window.llamadas = [];
  window.oyentes = {};
  window.permiso = 'prompt';
  const R = {
    'Preferences.get': () => ({ value: sessionStorage.getItem('pref') ?? prefs }),
    'Preferences.set': (o) => sessionStorage.setItem('pref', o.value),
    'LocalNotifications.checkPermissions': () => ({ display: window.permiso }),
    'LocalNotifications.requestPermissions': () => ({ display: (window.permiso = 'granted') }),
    'Filesystem.writeFile': (o) => ({ uri: 'file:///cache/' + o.path }),
    'Share.share': () => { if (window.cancelar) throw new Error('Share canceled'); return {}; },
  };
  const llamar = async (p, m, o) => {
    window.llamadas.push([`${p}.${m}`, JSON.parse(JSON.stringify(o ?? {}))]);
    return R[`${p}.${m}`]?.(o) ?? {};
  };
  window.Capacitor = {
    PluginHeaders: Object.entries(M).map(([name, ms]) => ({ name, methods: ms.map((n) => ({ name: n, rtype: n === 'addListener' ? 'callback' : 'promise' })) })),
    nativePromise: llamar,
    nativeCallback: (p, m, o, cb) => { window.oyentes[`${p}.${o.eventName}`] = cb; return Promise.resolve('1'); },
  };
}

const b = await chromium.launch();
async function abrir({ prefs = null, local = null } = {}) {
  const c = await b.newContext({ viewport: { width: 390, height: 844 } });
  const p = await c.newPage();
  p.errores = [];
  p.on('pageerror', (e) => p.errores.push(e.message));
  p.on('console', (m) => /nativo\]/.test(m.text()) && p.errores.push(m.text()));
  await p.addInitScript(simular, prefs);
  if (local) await p.addInitScript((v) => sessionStorage.getItem('x') || (sessionStorage.setItem('x', 1), localStorage.setItem('gesta.v1', v)), local);
  await p.goto(URL_APP);
  await p.waitForTimeout(1200);
  return p;
}
const llamadas = (p, n) => p.evaluate((x) => window.llamadas.filter((l) => l[0] === x).map((l) => l[1]), n);
const hora = (new Date().getHours() + 1) % 24;
const perfil = { name: 'Prueba', cls: 'titan', sex: 'm', h: 180, w: 80, age: 30, days: 3, skin: 1, hs: 'corto', hc: 0, remH: hora };
const estado = JSON.stringify({ profile: perfil, log: [] });

try {
  // 1. Móvil nuevo
  let p = await abrir();
  assert.equal(await p.evaluate(() => window.KaluraNativa.plataforma), 'android');
  assert.equal(await p.evaluate(() => Notification.permission), 'default');
  assert.equal((await llamadas(p, 'SplashScreen.hide')).length, 1);
  assert.deepEqual(p.errores, []);

  // 2. localStorage vaciado: se recupera de la copia nativa
  p = await abrir({ prefs: estado });
  assert.equal(await p.evaluate(() => JSON.parse(localStorage.getItem('gesta.v1')).profile.name), 'Prueba');
  assert.match(await p.locator('body').innerText(), /Prueba/);

  // 3. Con progreso: se copia, y los avisos se programan al dar permiso
  p = await abrir({ local: estado, prefs: '{"profile":{"name":"Vieja"},"log":[]}' });
  assert.equal(JSON.parse((await llamadas(p, 'Preferences.set')).at(-1).value).profile.name, 'Prueba');
  assert.equal((await llamadas(p, 'LocalNotifications.schedule')).length, 0);
  assert.equal(await p.evaluate(() => Notification.requestPermission()), 'granted');
  await p.waitForTimeout(200);
  assert.ok((await llamadas(p, 'LocalNotifications.schedule')).at(-1).notifications.length >= 13);

  // 4. Funciones sustituidas
  await p.evaluate(async () => {
    navigator.vibrate(30);
    window.lock = await navigator.wakeLock.request('screen');
    window.soltado = 0;
    lock.addEventListener('release', () => window.soltado++);
    await lock.release();
    await lock.release();
    const u = new SpeechSynthesisUtterance('Hola');
    speechSynthesis.speak(u);
    const f = new File(['hola'], 'k.png', { type: 'image/png' });
    if (navigator.canShare({ files: [f] })) await navigator.share({ files: [f], text: 't' });
    await navigator.clipboard.writeText('copia');
  });
  assert.equal((await llamadas(p, 'Haptics.impact')).length, 1);
  assert.equal(await p.evaluate(() => window.soltado), 1);
  assert.equal((await llamadas(p, 'KeepAwake.allowSleep')).length, 1);
  assert.equal((await llamadas(p, 'TextToSpeech.speak'))[0].text, 'Hola');
  assert.equal((await llamadas(p, 'Filesystem.writeFile'))[0].data, 'aG9sYQ==');
  assert.deepEqual((await llamadas(p, 'Share.share'))[0].files, ['file:///cache/k.png']);
  assert.equal((await llamadas(p, 'Clipboard.write'))[0].string, 'copia');
  assert.equal(await p.evaluate(() => { window.cancelar = 1; return navigator.share({ text: 'x' }).catch((e) => e.name); }), 'AbortError');

  // 5. Botón atrás de Android
  await p.evaluate(() => window.oyentes['App.backButton']({ canGoBack: false }));
  assert.equal((await llamadas(p, 'App.minimizeApp')).length, 1);
  assert.deepEqual(p.errores, []);
  console.log('Puente: todo bien');
} finally {
  await b.close();
  srv.close();
}
