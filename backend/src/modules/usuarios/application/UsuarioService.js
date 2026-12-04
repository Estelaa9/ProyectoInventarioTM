import { ConflictError, ForbiddenError, NotFoundError } from "../../../shared/errors/AppError.js";
import { esDuplicado } from "../../../shared/infrastructure/prisma.js";
import { aUsuarioPublico } from "../infrastructure/PrismaUsuarioRepository.js";

/** Gestión de cuentas de empleados por el administrador. */
export class UsuarioService {
  constructor({ usuarioRepository, rolRepository, rostroRepository, passwordService }) {
    this.usuarios = usuarioRepository;
    this.roles = rolRepository;
    this.rostros = rostroRepository;
    this.passwords = passwordService;
  }

  listar() {
    return this.usuarios.listar();
  }

  /** Crea la cuenta con contraseña aleatoria; se devuelve UNA sola vez para entregarla. */
  async crear(datos) {
    await this.#exigirRol(datos.rolId);
    const password = this.passwords.generar();
    const passwordHash = await this.passwords.hash(password);
    const u = await this.#guardar(() => this.usuarios.crear({ ...datos, passwordHash, debeCambiarPassword: true }));
    return { usuario: aUsuarioPublico(u), credenciales: { email: u.email, password } };
  }

  async actualizar(adminId, id, datos) {
    await this.#obtener(id);
    if (id === adminId && (datos.activo === false || datos.rolId !== undefined)) {
      throw new ForbiddenError("No puedes desactivarte ni cambiar tu propio rol.");
    }
    if (datos.rolId) await this.#exigirRol(datos.rolId);
    return aUsuarioPublico(await this.#guardar(() => this.usuarios.actualizar(id, datos)));
  }

  /**
   * Restablece el acceso: contraseña temporal nueva + borra el rostro + desbloquea.
   * En su próximo ingreso deberá registrar el rostro y crear su contraseña.
   */
  async restablecerAcceso(adminId, id) {
    if (id === adminId) throw new ForbiddenError("Cambia tu propia contraseña desde Mi perfil.");
    const u = await this.#obtener(id);
    const password = this.passwords.generar();
    await this.usuarios.actualizar(id, {
      passwordHash: await this.passwords.hash(password), debeCambiarPassword: true, intentosFallidos: 0, bloqueadoHasta: null,
    });
    await this.rostros.eliminar(id);
    return { email: u.email, password };
  }

  async desbloquear(id) {
    await this.#obtener(id);
    await this.usuarios.reiniciarIntentos(id);
  }

  async #obtener(id) {
    const u = await this.usuarios.buscarPorId(id);
    if (!u) throw new NotFoundError("El usuario no existe.");
    return u;
  }

  async #exigirRol(rolId) {
    const rol = await this.roles.buscarPorId(rolId);
    if (!rol?.activo) throw new NotFoundError("El rol no existe o está inactivo.");
  }

  async #guardar(operacion) {
    try {
      return await operacion();
    } catch (e) {
      if (esDuplicado(e)) throw new ConflictError("Ya existe un usuario con ese correo.");
      throw e;
    }
  }
}

