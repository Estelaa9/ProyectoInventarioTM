import { UnauthorizedError } from "../../errors/AppError.js";
import { COOKIE_SESION } from "../cookies.js";

/**
 * Lee la cookie de sesión, verifica el token y carga al usuario con sus
 * módulos ACTUALES (desde la BD), para que un cambio de rol se aplique al instante.
 */
export const crearAutenticacion = ({ tokenService, usuarioRepository }) => async (req, _res, next) => {
  const payload = tokenService.verificar(req.cookies?.[COOKIE_SESION], "sesion");
  if (!payload) throw new UnauthorizedError();

  const usuario = await usuarioRepository.buscarSesion(payload.sub);
  if (!usuario?.activo) throw new UnauthorizedError("Tu cuenta no está activa.");

  req.usuario = usuario;
  next();
};
