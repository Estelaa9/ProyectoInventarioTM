import { ConflictError, UnauthorizedError } from "../../../shared/errors/AppError.js";
import { esDuplicado } from "../../../shared/infrastructure/prisma.js";
import { aUsuarioPublico } from "../../usuarios/infrastructure/PrismaUsuarioRepository.js";

/** Datos que cada usuario gestiona de sí mismo. */
export class PerfilService {
  constructor({ usuarioRepository, passwordService, imageStorage }) {
    this.usuarios = usuarioRepository;
    this.passwords = passwordService;
    this.imagenes = imageStorage;
  }

  async obtener(usuarioId) {
    return aUsuarioPublico(await this.usuarios.buscarPorId(usuarioId));
  }

  async actualizar(usuarioId, { foto, passwordActual, ...datos }) {
    const actual = await this.usuarios.buscarPorId(usuarioId);
    if (datos.email && datos.email !== actual.email) {
      await this.#exigirPassword(actual, passwordActual, "Para cambiar tu correo confirma tu contraseña actual.");
    }
    if (foto !== undefined) datos.fotoPerfilUrl = foto ? await this.imagenes.guardar(foto, "perfiles") : null;
    try {
      return aUsuarioPublico(await this.usuarios.actualizar(usuarioId, datos));
    } catch (e) {
      if (esDuplicado(e)) throw new ConflictError("Ese correo ya está en uso.");
      throw e;
    }
  }

  async cambiarPassword(usuarioId, { actual, nueva }) {
    const u = await this.usuarios.buscarPorId(usuarioId);
    await this.#exigirPassword(u, actual, "La contraseña actual no es correcta.");
    await this.usuarios.actualizar(usuarioId, { passwordHash: await this.passwords.hash(nueva) });
  }

  async #exigirPassword(usuario, password, mensaje) {
    if (!password || !(await this.passwords.comparar(password, usuario.passwordHash))) throw new UnauthorizedError(mensaje);
  }
}
