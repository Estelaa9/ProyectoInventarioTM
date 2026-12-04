import { AppError } from "../errors/AppError.js";

export function notFoundHandler(_req, res) {
  res.status(404).json({ error: "Ruta no encontrada." });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, _req, res, _next) {
  if (err instanceof AppError) {
    return res.status(err.status).json({ error: err.message, detalles: err.detalles });
  }
  if (err?.type === "entity.parse.failed") {
    return res.status(400).json({ error: "JSON inválido." });
  }
  console.error(err);
  res.status(500).json({ error: "Error interno del servidor." });
}
