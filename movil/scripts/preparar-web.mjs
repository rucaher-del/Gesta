// Copia la web publicada (la raíz del repositorio) a www/ y la adapta para ir dentro de la app.
import { cp, mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const MOVIL = join(dirname(fileURLToPath(import.meta.url)), '..');
const RAIZ = join(MOVIL, '..');
const WWW = join(MOVIL, 'www');
// Lo que solo sirve en la web. Todo lo demás se copia, para que los recursos nuevos entren solos.
const FUERA = new Set(['movil', 'README.md', 'CLAUDE.md', 'LICENSE', 'CNAME', 'og.png', 'sw.js', 'manifest.webmanifest', 'node_modules']);

function cambiar(html, de, a, obligatorio = true) {
  const nuevo = html.replace(de, () => a);
  if (nuevo === html) {
    const m = `No se encuentra en index.html: ${de}`;
    if (obligatorio) throw new Error(m);
    console.warn(`Aviso: ${m}`);
  }
  return nuevo;
}

await rm(WWW, { recursive: true, force: true });
await mkdir(WWW, { recursive: true });
for (const n of await readdir(RAIZ)) {
  if (!n.startsWith('.') && !FUERA.has(n)) await cp(join(RAIZ, n), join(WWW, n), { recursive: true });
}

let html = await readFile(join(RAIZ, 'index.html'), 'utf8');
html = cambiar(html, /<script>if\('serviceWorker' in navigator\)[^<]*<\/script>\n?/, '');
html = cambiar(html, /<link rel="manifest"[^>]*>\n?/, '');
html = cambiar(html, /(?=<meta name="viewport")/, '<script src="nativo.js"></script>\n');
html = cambiar(html, 'con una notificación mientras la app esté abierta', 'con una notificación a esa hora', false);
if (!/name="viewport"[^>]*viewport-fit=cover/.test(html)) throw new Error('Falta viewport-fit=cover en index.html');
const remoto = html.match(/<(?:script|link|img)[^>]+(?:src|href)="https?:[^"]+"/g)?.filter((x) => !x.includes('canonical'));
if (remoto?.length || html.includes('cdn.jsdelivr.net')) throw new Error(`La app debe funcionar sin conexión y carga recursos de fuera: ${remoto}`);
await writeFile(join(WWW, 'index.html'), html);

await build({
  entryPoints: [join(MOVIL, 'src/nativo.js')],
  outfile: join(WWW, 'nativo.js'),
  bundle: true,
  minify: true,
  format: 'iife',
  target: ['es2020', 'safari16'],
});
console.log(`www lista: index.html ${Math.round((await stat(join(WWW, 'index.html'))).size / 1024)} KB, nativo.js ${Math.round((await stat(join(WWW, 'nativo.js'))).size / 1024)} KB`);
