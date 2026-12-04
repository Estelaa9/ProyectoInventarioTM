import { ForbiddenError } from "../../errors/AppError.js";

export const CABECERA_VERIFICACION = "x-verificacion-facial";

/**
 * Exige una verificación facial reciente y aprobada para ESTA acción.
 * El permiso se consume al usarse (un rostro = una acción).
 */
export const crearRequireFaceVerification = ({ tokenService, verificacionRepository }) => (accion) =>
  async (req, _res, next) => {
    const payload = tokenService.verificar(req.get(CABECERA_VERIFICACION), "accion");
    const valido = payload && payload.sub === req.usuario.id && payload.accion === accion;
    if (!valido || !(await verificacionRepository.consumir(payload.vid))) {
      throw new ForbiddenError("Esta acción requiere verificación facial.");
    }
    req.verificacionId = payload.vid;
    next();
  };
