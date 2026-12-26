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
})();
