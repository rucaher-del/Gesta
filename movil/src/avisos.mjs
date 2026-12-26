// Calcula los avisos locales a partir del estado guardado de la app (gesta.v1).
// Se programan de uno en uno para los próximos días y se recalculan en cada cambio:
// así no se avisa a quien ya ha entrenado hoy, y se dejan de enviar tras dos semanas sin abrir la app.
export const DIAS = 14;
export const ID_BASE = 100;

const mismoDia = (a, b) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

export function proximosAvisos(estado, ahora = new Date()) {
  const hora = estado?.profile?.remH;
  if (!Number.isInteger(hora) || hora < 0 || hora > 23) return [];
  const log = Array.isArray(estado.log) ? estado.log : [];
  const entrenadoHoy = log.some((e) => e.kind !== 'trial' && mismoDia(new Date(e.ts), ahora));
  const avisos = [];
  for (let d = 0; d < DIAS; d++) {
    const at = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate() + d, hora);
    if (at <= ahora || (d === 0 && entrenadoHoy)) continue;
    avisos.push({
      id: ID_BASE + d,
      title: 'Es tu hora de entrenar',
      body: 'Tu héroe te espera. Con una sesión corta basta.',
      schedule: { at },
    });
  }
  return avisos;
}
