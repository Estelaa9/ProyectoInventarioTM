import { UnauthorizedError } from "../../errors/AppError.js";
import { COOKIE_SESION } from "../cookies.js";

/**
 * Lee la cookie de sesión y valida el token contra la base de datos: la sesión debe
 * seguir activa (no cerrada ni reemplazada por otro inicio de sesión) y no haber expirado.
 * Luego carga al usuario con sus módulos ACTUALES, para que un cambio de rol se aplique al instante.
 */
export const crearAutenticacion = ({ sesionService, usuarioRepository }) => async (req, _res, next) => {
  const sesion = await sesionService.validar(req.cookies?.[COOKIE_SESION]);

  const usuario = await usuarioRepository.buscarSesion(sesion.usuarioId);
  if (!usuario?.activo) throw new UnauthorizedError("Tu cuenta no está activa.");

  req.sesion = sesion;
  req.usuario = usuario;
  next();
};
