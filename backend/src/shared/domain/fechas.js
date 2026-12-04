// La tienda opera en Perú (UTC-5, sin horario de verano).
const OFFSET_MS = -5 * 60 * 60 * 1000;

/** Inicio del día local (hace `diasAtras` días) expresado en UTC. */
export function inicioDelDia(diasAtras = 0) {
  const local = new Date(Date.now() + OFFSET_MS);
  local.setUTCHours(0, 0, 0, 0);
  local.setUTCDate(local.getUTCDate() - diasAtras);
  return new Date(local.getTime() - OFFSET_MS);
}

/** Fecha local "AAAA-MM-DD" de un instante. */
export const fechaLocal = (fecha) => new Date(fecha.getTime() + OFFSET_MS).toISOString().slice(0, 10);
