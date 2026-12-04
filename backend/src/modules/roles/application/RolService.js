import { ConflictError, NotFoundError, ValidationError } from "../../../shared/errors/AppError.js";
import { esDuplicado } from "../../../shared/infrastructure/prisma.js";

/** Roles configurables. El rol de sistema (Administrador) no se puede reducir ni borrar. */
export class RolService {
  constructor({ rolRepository }) {
    this.roles = rolRepository;
  }

  listar() {
    return this.roles.listar();
  }

  listarModulos() {
    return this.roles.listarModulos();
  }

  crear(datos) {
    return this.#guardar(null, datos);
  }

  async actualizar(id, datos) {
    const rol = await this.#obtener(id);
    if (rol.esSistema && (datos.modulos || datos.activo === false)) {
      throw new ConflictError("El rol Administrador siempre tiene todos los módulos y no se puede desactivar.");
    }
    return this.#guardar(id, datos);
  }

  async eliminar(id) {
    const rol = await this.#obtener(id);
    if (rol.esSistema) throw new ConflictError("El rol Administrador no se puede eliminar.");
    if (rol.usuarios > 0) throw new ConflictError(`No se puede eliminar: ${rol.usuarios} usuario(s) tienen este rol.`);
    await this.roles.eliminar(id);
  }

  async #guardar(id, datos) {
    if (datos.modulos && !datos.modulos.includes("dashboard")) datos.modulos.unshift("dashboard");
    if (datos.modulos?.length === 0) throw new ValidationError("Elige al menos un módulo.");
    try {
      return await this.roles.guardar(id, datos);
    } catch (e) {
      if (esDuplicado(e)) throw new ConflictError("Ya existe un rol con ese nombre.");
      throw e;
    }
  }

  async #obtener(id) {
    const rol = await this.roles.buscarPorId(id);
    if (!rol) throw new NotFoundError("El rol no existe.");
    return rol;
  }
}
