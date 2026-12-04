import { UnauthorizedError } from "../../../shared/errors/AppError.js";

const MENSAJES = {
  expirada: "Tu sesión expiró. Vuelve a ingresar.",
  NUEVA_SESION: "Tu sesión se cerró porque se inició sesión con tu cuenta en otro dispositivo.",
  LOGOUT: "Tu sesión fue cerrada. Vuelve a ingresar.",
};

/**
 * Sesiones con estado en la base de datos. El token (JWT) lleva el id de su sesión (`sid`)
 * y solo es válido si esa sesión sigue activa y no expiró. Al iniciar sesión se desactivan
 * las anteriores del usuario, y al cerrar sesión el token deja de servir aunque alguien lo copie.
 */
export class SesionService {
  constructor({ sesionRepository, tokenService, minutos }) {
    this.sesiones = sesionRepository;
    this.tokens = tokenService;
    this.minutos = minutos;
  }

  /** Abre una sesión nueva (cerrando las anteriores) y devuelve su token firmado. */
  async abrir(usuarioId, { ip, agente } = {}) {
    const expiraEn = new Date(Date.now() + this.minutos * 60 * 1000);
    const sesion = await this.sesiones.abrirUnica({ usuarioId, expiraEn, ip, agente: agente?.slice(0, 300) });
    return this.tokens.firmar("sesion", { sub: usuarioId, sid: sesion.id }, this.minutos);
  }

  /** Devuelve la sesión si el token es válido; si no, lanza 401 con el motivo. */
  async validar(token) {
    const payload = this.tokens.verificar(token, "sesion");
    if (!payload?.sid) throw new UnauthorizedError(token ? MENSAJES.expirada : undefined);
    const sesion = await this.sesiones.buscar(payload.sid);
    if (!sesion || sesion.usuarioId !== payload.sub) throw new UnauthorizedError(MENSAJES.expirada);
    if (!sesion.activa) throw new UnauthorizedError(MENSAJES[sesion.motivoCierre] ?? MENSAJES.LOGOUT);
    if (sesion.expiraEn <= new Date()) throw new UnauthorizedError(MENSAJES.expirada);
    return sesion;
  }

  /** Igual que validar, pero devuelve null en vez de lanzar. */
  async buscarValida(token) {
    try {
      return await this.validar(token);
    } catch (e) {
      if (e instanceof UnauthorizedError) return null;
      throw e;
    }
  }

  /** Cierra la sesión del token (si es válido). */
  async cerrar(token) {
    const payload = this.tokens.verificar(token, "sesion");
    if (payload?.sid) await this.sesiones.cerrar(payload.sid, "LOGOUT");
  }
}
