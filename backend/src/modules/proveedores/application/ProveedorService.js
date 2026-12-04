import { ConflictError, NotFoundError } from "../../../shared/errors/AppError.js";
import { esDuplicado } from "../../../shared/infrastructure/prisma.js";

export class ProveedorService {
  constructor({ proveedorRepository }) {
    this.repo = proveedorRepository;
  }

  listar(filtros) {
    return this.repo.listar(filtros);
  }

  crear(datos) {
    return this.#guardar(() => this.repo.crear(datos));
  }

  async actualizar(id, datos) {
    await this.#obtener(id);
    return this.#guardar(() => this.repo.actualizar(id, datos));
  }

  async #obtener(id) {
    const p = await this.repo.buscarPorId(id);
    if (!p) throw new NotFoundError("El proveedor no existe.");
    return p;
  }

  async #guardar(operacion) {
    try {
      return await operacion();
    } catch (e) {
      if (esDuplicado(e)) throw new ConflictError("Ya existe un proveedor con ese RUC.");
      throw e;
    }
  }
}
