import { NotFoundError } from "../../../shared/errors/AppError.js";

/**
 * Casos de uso de categorías. Depende de un repositorio (inyectado), no de
 * Prisma ni de Express: se puede probar con un repositorio falso.
 */
export class CategoriaService {
  constructor({ categoriaRepository }) {
    this.repo = categoriaRepository;
  }

  listar({ incluirInactivas = false } = {}) {
    return this.repo.listar({ incluirInactivas });
  }

  crear({ nombre }) {
    return this.repo.crear({ nombre });
  }

  async actualizar(id, cambios) {
    await this.#obtener(id);
    return this.repo.actualizar(id, cambios);
  }

  async #obtener(id) {
    const categoria = await this.repo.buscarPorId(id);
    if (!categoria) throw new NotFoundError("La categoría no existe.");
    return categoria;
  }
}
