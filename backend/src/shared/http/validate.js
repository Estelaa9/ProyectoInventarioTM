import { ValidationError } from "../errors/AppError.js";

/**
 * Valida req[origen] con un esquema zod y deja el resultado limpio en
 * req.datos[origen]. Los controladores solo leen req.datos.
 */
export const validate = (esquema, origen = "body") => (req, _res, next) => {
  const resultado = esquema.safeParse(req[origen]);
  if (!resultado.success) {
    throw new ValidationError("Datos inválidos.", resultado.error.flatten().fieldErrors);
  }
  req.datos = { ...req.datos, [origen]: resultado.data };
  next();
};
