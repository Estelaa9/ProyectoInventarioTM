// Único punto de contacto con la API. Las features usan `http`, nunca fetch.
export class ApiError extends Error {
  constructor(mensaje, status, detalles) {
    super(mensaje);
    this.status = status;
    this.detalles = detalles;
  }

  /** Primer mensaje de validación de un campo (o null). */
  campo(nombre) {
    return this.detalles?.[nombre]?.[0] ?? null;
  }
}

/** Emite "no-autorizado" ante un 401; AuthContext lo escucha y cierra la sesión. */
export const httpEventos = new EventTarget();

/** Cabecera que exige el backend en acciones sensibles (permiso de verificación facial). */
export const conVerificacion = (token) => ({ headers: { "X-Verificacion-Facial": token } });

async function request(ruta, { method = "GET", body, headers } = {}) {
  let res;
  try {
    res = await fetch(`/api${ruta}`, {
      method,
      credentials: "same-origin",
      headers: { ...(body !== undefined && { "Content-Type": "application/json" }), ...headers },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError("No se pudo conectar con el servidor.", 0);
  }
  const datos = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 401 && !ruta.startsWith("/auth/")) httpEventos.dispatchEvent(new Event("no-autorizado"));
    throw new ApiError(datos?.error ?? "Error inesperado.", res.status, datos?.detalles);
  }
  return datos;
}

/** Convierte { a: 1, b: undefined } en "?a=1" (omite vacíos). */
export function query(params = {}) {
  const q = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ""));
  return q.size ? `?${q}` : "";
}

export const http = {
  get: (ruta, opciones) => request(ruta, opciones),
  post: (ruta, body, opciones) => request(ruta, { ...opciones, method: "POST", body }),
  put: (ruta, body, opciones) => request(ruta, { ...opciones, method: "PUT", body }),
  patch: (ruta, body, opciones) => request(ruta, { ...opciones, method: "PATCH", body }),
  delete: (ruta, opciones) => request(ruta, { ...opciones, method: "DELETE" }),
};
