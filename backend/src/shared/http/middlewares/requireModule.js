import { ForbiddenError } from "../../errors/AppError.js";

/** Permite el paso solo si el rol del usuario tiene acceso al módulo. */
export const requireModule = (clave) => (req, _res, next) => {
  if (!req.usuario?.modulos.includes(clave)) {
    throw new ForbiddenError("Tu rol no tiene acceso a este módulo.");
  }
  next();
};
