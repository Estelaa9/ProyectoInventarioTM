import { ForbiddenError } from "../../errors/AppError.js";

/** Solo el rol de sistema (Administrador). Para acciones que no dependen de un módulo. */
export const requireAdmin = (req, _res, next) => {
  if (!req.usuario?.esAdmin) throw new ForbiddenError("Solo el administrador puede realizar esta acción.");
  next();
};
