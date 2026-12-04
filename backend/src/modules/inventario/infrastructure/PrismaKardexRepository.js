import { ConflictError, NotFoundError } from "../../../shared/errors/AppError.js";
import { paginar, paginado } from "../../../shared/http/paginacion.js";

/**
 * ÚNICO lugar donde cambia el stock. Siempre dentro de una transacción (tx):
 * actualiza el producto de forma atómica y deja el movimiento en el kardex.
 */
export class PrismaKardexRepository {
  constructor({ prisma }) {
    this.prisma = prisma;
  }

  /** cantidad con signo (+ entra, - sale). Falla si dejaría stock negativo. */
  async registrar(tx, { productoId, cantidad, tipo, motivo, usuarioId, verificacionId = null, ventaId = null, costoUnitario = null, nota = null }) {
    const { count } = await tx.producto.updateMany({
      where: { id: productoId, stock: { gte: Math.max(0, -cantidad) } },
      data: { stock: { increment: cantidad } },
    });
    if (count === 0) {
      const p = await tx.producto.findUnique({ where: { id: productoId }, select: { nombre: true, stock: true } });
      if (!p) throw new NotFoundError("El producto no existe.");
      throw new ConflictError(`Stock insuficiente de "${p.nombre}" (disponible: ${p.stock}).`);
    }
    const { stock } = await tx.producto.findUnique({ where: { id: productoId }, select: { stock: true } });
    return tx.movimientoInventario.create({
      data: {
        productoId, cantidad, tipo, motivo, usuarioId, verificacionId, ventaId, costoUnitario, nota,
        stockAnterior: stock - cantidad, stockNuevo: stock,
      },
    });
  }

  /** Bloquea la fila del producto hasta el fin de la transacción y devuelve su stock. */
  async stockBloqueado(tx, productoId) {
    const [fila] = await tx.$queryRaw`SELECT stock FROM productos WHERE id = ${productoId} FOR UPDATE`;
    if (!fila) throw new NotFoundError("El producto no existe.");
    return fila.stock;
  }

  async listar({ productoId, tipo, desde, hasta, ...pag }) {
    const where = {
      ...(productoId && { productoId }),
      ...(tipo && { tipo }),
      ...((desde || hasta) && { creadoEn: { ...(desde && { gte: desde }), ...(hasta && { lte: hasta }) } }),
    };
    const [items, total] = await Promise.all([
      this.prisma.movimientoInventario.findMany({
        where, orderBy: { id: "desc" }, ...paginar(pag),
        include: {
          producto: { select: { id: true, sku: true, nombre: true } },
          usuario: { select: { nombres: true, apellidos: true } },
          verificacion: { select: { similitud: true } },
        },
      }),
      this.prisma.movimientoInventario.count({ where }),
    ]);
    return paginado(items, total, pag);
  }
}
