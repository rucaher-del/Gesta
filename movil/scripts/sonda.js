// Solo para la prueba de arranque: escribe en el registro si el héroe 3D llega a dibujarse.
;(() => {
  const inicio = Date.now();
  const di = (o) => console.log('[sonda] ' + Math.round((Date.now() - inicio) / 1000) + ' s ' + JSON.stringify(o));
  addEventListener('error', (e) => di({ error: e.message, donde: e.filename + ':' + e.lineno }));
  addEventListener('unhandledrejection', (e) => di({ promesa: String(e.reason?.message || e.reason) }));
  addEventListener('load', async () => {
    const gl = document.createElement('canvas').getContext('webgl2');
    di({ webgl2: !!gl, grafica: gl?.getParameter(gl.RENDERER) });
    try {
      const r = await fetch('3d/heroe_f2.bin');
      di({ modelo: r.status, bytes: (await r.arrayBuffer()).byteLength });
    } catch (e) {
      di({ modelo: String(e) });
    }
  });
  const reloj = setInterval(() => {
    const lienzo = !!document.querySelector('.stage canvas, .s3 canvas');
    di({ modulo: !!window.Gesta3D, lienzo });
    if (lienzo) clearInterval(reloj);
  }, 10000);

  // Tras un corte de WebGL, ¿conservan los ImageBitmap sus píxeles? Se compara con un <img> del mismo fichero.
  const crear = window.createImageBitmap?.bind(window);
  const vistos = [];
  if (crear) {
    window.createImageBitmap = async (origen, ...resto) => {
      const mapa = await crear(origen, ...resto);
      if (origen instanceof Blob) {
        const img = new Image();
        img.src = URL.createObjectURL(origen);
        vistos.push({ mapa, img });
      }
      return mapa;
    };
  }
  const media = (fuente) => {
    try {
      const c = document.createElement('canvas');
      c.width = c.height = 8;
      const x = c.getContext('2d', { willReadFrequently: true });
      x.drawImage(fuente, 0, 0, 8, 8);
      return Math.round(x.getImageData(0, 0, 8, 8).data.reduce((a, b) => a + b, 0) / 256);
    } catch (e) {
      return String(e.name);
    }
  };
  const texturas = (cuando) => di({ cuando, mapas: vistos.map((v) => media(v.mapa)), imgs: vistos.map((v) => media(v.img)) });
  let cortes = 0;
  addEventListener('webglcontextlost', () => di({ corte: ++cortes }), true);
  addEventListener('webglcontextrestored', () => setTimeout(() => texturas('tras corte ' + cortes), 1000), true);
  // Tras el primer corte abre un combate y lo deja en pausa, para que el segundo corte lo pille parado.
  const combate = async () => {
    try {
      await new Promise((ok, mal) => {
        const g = document.createElement('script');
        g.src = 'jefes/jefes.js';
        g.onload = ok;
        g.onerror = mal;
        document.head.append(g);
      });
      const caja = document.createElement('div');
      caja.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#000';
      document.body.append(caja);
      const abierto = await window.Jefes.abrir(caja, { id: 'coloso', perfil: window.Gesta3D.S.prof, modo: 'ficha' });
      await new Promise((ok) => setTimeout(ok, 15000));
      window.Jefes.pausa(true);
      di({ combate: abierto });
    } catch (e) {
      di({ combate: String(e) });
    }
  };
  addEventListener('webglcontextrestored', () => setTimeout(combate, 45000), { capture: true, once: true });
  setInterval(() => texturas('reloj'), 20000);
})();
