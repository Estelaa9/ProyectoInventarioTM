import { SEGURIDAD } from "../../../shared/domain/seguridad.js";

/** Verificación facial para una acción sensible: si aprueba, emite un permiso de un solo uso. */
export class VerificacionAccionService {
  constructor({ verificadorFacial, tokenService }) {
    this.verificador = verificadorFacial;
    this.tokens = tokenService;
  }

  async verificar(usuarioId, { accion, fotogramas, calidad, tiempoMs }) {
    const r = await this.verificador.verificar({ usuarioId, fotogramas, calidad, tiempoMs, tipo: "ACCION_SENSIBLE", accion });
    const token = r.aprobado
      ? this.tokens.firmar("accion", { sub: usuarioId, vid: r.verificacionId, accion }, SEGURIDAD.verificacionAccionMinutos)
      : null;
    return { ...r, token };
  }
}
