import { ForbiddenError, UnauthorizedError, ConflictError } from "../../../shared/errors/AppError.js";
import { SEGURIDAD } from "../../../shared/domain/seguridad.js";

/**
 * Login por etapas:
 *   credenciales → (registrar-rostro | verificar-rostro) → [cambiar-password] → completo
 * Cada método devuelve la siguiente etapa; el controlador decide las cookies.
 */
export class LoginService {
  constructor({ usuarioRepository, rolRepository, passwordService, verificadorFacial, registroRostroService }) {
    this.usuarios = usuarioRepository;
    this.roles = rolRepository;
    this.passwords = passwordService;
    this.verificador = verificadorFacial;
    this.registroRostro = registroRostroService;
  }

  async iniciar({ email, password }) {
    const u = await this.usuarios.buscarPorEmail(email);
    this.#asegurarNoBloqueado(u);
    const correcta = u && (await this.passwords.comparar(password, u.passwordHash));
    if (!correcta) {
      if (u) await this.usuarios.registrarFallo(u.id, SEGURIDAD);
      throw new UnauthorizedError("Correo o contraseña incorrectos.");
    }
    if (!u.activo || !u.rol.activo) throw new ForbiddenError("Tu cuenta está desactivada. Contacta al administrador.");
    return { usuarioId: u.id, etapa: u.rostro ? "verificar-rostro" : "registrar-rostro" };
  }

  async verificarRostro(usuarioId, { fotogramas, calidad, tiempoMs }) {
    const u = await this.usuarios.buscarPorId(usuarioId);
    this.#asegurarNoBloqueado(u);
    const resultado = await this.verificador.verificar({
      usuarioId, fotogramas, calidad, tiempoMs, tipo: "LOGIN", intento: u.intentosFallidos + 1,
    });
    if (resultado.aprobado) {
      await this.usuarios.reiniciarIntentos(usuarioId);
      return { ...resultado, etapa: this.#etapaFinal(u) };
    }
    const { bloqueado, restantes } = await this.usuarios.registrarFallo(usuarioId, SEGURIDAD);
    return { ...resultado, bloqueado, intentosRestantes: restantes, bloqueoMinutos: SEGURIDAD.bloqueoMinutos, etapa: bloqueado ? null : "verificar-rostro" };
  }

  async registrarRostro(usuarioId, { muestras, foto }) {
    const u = await this.usuarios.buscarPorId(usuarioId);
    if (u.rostro) throw new ConflictError("Ya tienes un rostro registrado.");
    await this.registroRostro.registrar({ usuarioId, muestras, foto, registradoPorId: usuarioId });
    return { etapa: this.#etapaFinal(u) };
  }

  async cambiarPasswordInicial(usuarioId, nueva) {
    await this.usuarios.actualizar(usuarioId, { passwordHash: await this.passwords.hash(nueva), debeCambiarPassword: false });
    return { etapa: "completo" };
  }

  /** Primera cuenta del sistema: Administrador. Solo si no existe ningún usuario. */
  async registroInicial({ nombres, apellidos, email, password }) {
    if ((await this.usuarios.contar()) > 0) throw new ConflictError("El sistema ya tiene usuarios registrados.");
    const rol = await this.roles.buscarSistema();
    const u = await this.usuarios.crear({
      nombres, apellidos, email, rolId: rol.id, passwordHash: await this.passwords.hash(password),
    });
    return { usuarioId: u.id, etapa: "registrar-rostro" };
  }

  #etapaFinal(u) {
    return u.debeCambiarPassword ? "cambiar-password" : "completo";
  }

  #asegurarNoBloqueado(u) {
    if (u?.bloqueadoHasta && u.bloqueadoHasta > new Date()) {
      const minutos = Math.ceil((u.bloqueadoHasta - Date.now()) / 60_000);
      throw new ForbiddenError(`Cuenta bloqueada por intentos fallidos. Intenta de nuevo en ${minutos} min.`);
    }
  }
}
