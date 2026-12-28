// Puente entre la web de Kalura y el móvil. Se carga antes que la app y sustituye las funciones
// del navegador que en una app nativa no existen o van peor, de modo que index.html no cambia.
import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { Clipboard } from '@capacitor/clipboard';
import { Directory, Filesystem } from '@capacitor/filesystem';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Preferences } from '@capacitor/preferences';
import { Share } from '@capacitor/share';
import { SplashScreen } from '@capacitor/splash-screen';
import { KeepAwake } from '@capacitor-community/keep-awake';
import { TextToSpeech } from '@capacitor-community/text-to-speech';
import { DIAS, ID_BASE, proximosAvisos } from './avisos.mjs';

const CLAVE = 'gesta.v1';
const aviso = (donde) => (e) => console.warn(`[nativo] ${donde}: ${e?.message || e}`);
const definir = (obj, nombre, value) =>
  Object.defineProperty(obj, nombre, { value, configurable: true, writable: true });

if (Capacitor.isNativePlatform()) iniciar();

function iniciar() {
  window.KaluraNativa = { plataforma: Capacitor.getPlatform() };

  progreso();
  vibracion();
  pantallaEncendida();
  if (Capacitor.getPlatform() === 'android') voz();
  permisoDeAvisos();
  compartir();
  botonAtras();
  addEventListener('load', () => SplashScreen.hide().catch(aviso('portada')));
}

/* Progreso: el sistema puede vaciar localStorage si falta espacio, así que se guarda una segunda
   copia en el almacén nativo y se recupera si la primera desaparece. */
function progreso() {
  let listo = false;
  let espera = null;
  const copiar = () => {
    espera = null;
    const v = localStorage.getItem(CLAVE);
    if (v !== null) Preferences.set({ key: CLAVE, value: v }).catch(aviso('copia'));
    reprogramar();
  };
  const cambio = () => {
    if (!listo) return;
    clearTimeout(espera);
    espera = setTimeout(copiar, 400);
  };
  const { setItem } = Storage.prototype;
  Storage.prototype.setItem = function (k, v) {
    setItem.call(this, k, v);
    if (this === localStorage && k === CLAVE) cambio();
  };
  const habia = localStorage.getItem(CLAVE) !== null;
  Preferences.get({ key: CLAVE })
    .then(({ value }) => {
      if (!habia && value) {
        setItem.call(localStorage, CLAVE, value);
        location.reload();
        return;
      }
      listo = true;
      copiar();
    })
    .catch((e) => {
      listo = true;
      aviso('recuperar')(e);
    });
  App.addListener('pause', () => espera && (clearTimeout(espera), copiar()));
  App.addListener('resume', reprogramar);
}

/* Avisos: a diferencia de la web, llegan con la app cerrada. */
let cola = Promise.resolve();
function reprogramar() {
  cola = cola.then(async () => {
    let estado = null;
    try {
      estado = JSON.parse(localStorage.getItem(CLAVE) || 'null');
    } catch {
      return;
    }
    await LocalNotifications.cancel({
      notifications: Array.from({ length: DIAS }, (_, d) => ({ id: ID_BASE + d })),
    });
    const notifications = proximosAvisos(estado);
    if (!notifications.length) return;
    const { display } = await LocalNotifications.checkPermissions();
    if (display === 'granted') await LocalNotifications.schedule({ notifications });
  }).catch(aviso('avisos'));
}

function permisoDeAvisos() {
  const traducir = { granted: 'granted', denied: 'denied' };
  const anotar = ({ display }) => (Notificacion.permission = traducir[display] || 'default');
  // La app crea una Notification a la hora elegida si está abierta. Aquí no hace nada: ya la envía el sistema.
  class Notificacion {
    static permission = 'default';
    static async requestPermission() {
      const p = anotar(await LocalNotifications.requestPermissions());
      reprogramar();
      return p;
    }
  }
  definir(window, 'Notification', Notificacion);
  LocalNotifications.checkPermissions().then(anotar).catch(aviso('permiso'));
}

function vibracion() {
  definir(navigator, 'vibrate', (patron) => {
    const ms = [].concat(patron).reduce((a, b) => a + b, 0);
    (ms <= 50 ? Haptics.impact({ style: ImpactStyle.Medium }) : Haptics.vibrate({ duration: ms })).catch(aviso('vibrar'));
    return true;
  });
}

function pantallaEncendida() {
  definir(navigator, 'wakeLock', {
    async request() {
      await KeepAwake.keepAwake();
      const cierre = new EventTarget();
      cierre.released = false;
      cierre.release = async () => {
        if (cierre.released) return;
        cierre.released = true;
        await KeepAwake.allowSleep();
        cierre.dispatchEvent(new Event('release'));
      };
      return cierre;
    },
  });
}

/* El WebView de Android no trae voz. */
function voz() {
  definir(window, 'SpeechSynthesisUtterance', class {
    constructor(text = '') {
      this.text = text;
      this.lang = 'es-ES';
    }
  });
  definir(window, 'speechSynthesis', {
    getVoices: () => [],
    cancel: () => TextToSpeech.stop().catch(() => {}),
    speak: (u) => TextToSpeech.speak({ text: u.text, lang: u.lang }).catch(aviso('voz')),
  });
}

const base64 = (blob) =>
  new Promise((ok, mal) => {
    const r = new FileReader();
    r.onload = () => ok(r.result.slice(r.result.indexOf(',') + 1));
    r.onerror = () => mal(r.error);
    r.readAsDataURL(blob);
  });

function compartir() {
  definir(navigator, 'canShare', () => true);
  definir(navigator, 'share', async ({ title, text, url, files } = {}) => {
    const rutas = [];
    for (const f of files || []) {
      const { uri } = await Filesystem.writeFile({ path: f.name, data: await base64(f), directory: Directory.Cache });
      rutas.push(uri);
    }
    try {
      await Share.share({ title, text, url, ...(rutas.length ? { files: rutas } : {}) });
    } catch (e) {
      if (/cancel/i.test(e?.message || '')) throw new DOMException('Cancelado', 'AbortError');
      throw e;
    }
  });
  definir(navigator, 'clipboard', {
    writeText: (string) => Clipboard.write({ string }),
    readText: async () => (await Clipboard.read()).value,
  });
}

function botonAtras() {
  App.addListener('backButton', ({ canGoBack }) => (canGoBack ? history.back() : App.minimizeApp()));
}
