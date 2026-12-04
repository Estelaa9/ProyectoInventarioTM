import { ConflictError } from "../../../shared/errors/AppError.js";
import { esDuplicado } from "../../../shared/infrastructure/prisma.js";

const DUPLICADA = "Ya existe una categoría con ese nombre.";

export class PrismaCategoriaRepository {
  constructor({ prisma }) {
    this.prisma = prisma;
  }

  listar({ incluirInactivas }) {
    return this.prisma.categoria.findMany({
      where: incluirInactivas ? {} : { activo: true },
      orderBy: { nombre: "asc" },
    });
  }

  buscarPorId(id) {
    return this.prisma.categoria.findUnique({ where: { id } });
  }

  async crear(datos) {
    try {
      return await this.prisma.categoria.create({ data: datos });
    } catch (e) {
      if (esDuplicado(e)) throw new ConflictError(DUPLICADA);
      throw e;
    }
  }

  async actualizar(id, datos) {
    try {
      return await this.prisma.categoria.update({ where: { id }, data: datos });
    } catch (e) {
      if (esDuplicado(e)) throw new ConflictError(DUPLICADA);
      throw e;
    }
  }
}
