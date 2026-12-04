import { paginar, paginado } from "../../../shared/http/paginacion.js";

const DETALLE = {
  vendedor: { select: { id: true, nombres: true, apellidos: true } },
  anuladaPor: { select: { nombres: true, apellidos: true } },
  detalles: { include: { producto: { select: { id: true, sku: true, nombre: true, imagenUrl: true } } } },
};

export class PrismaVentaRepository {
  constructor({ prisma }) {
    this.prisma = prisma;
  }

  async listar({ vendedorId, estado, desde, hasta, ...pag }) {
    const where = {
      ...(vendedorId && { vendedorId }),
      ...(estado && { estado }),
      ...((desde || hasta) && { creadoEn: { ...(desde && { gte: desde }), ...(hasta && { lte: hasta }) } }),
    };
    const [items, total] = await Promise.all([
      this.prisma.venta.findMany({
        where, orderBy: { id: "desc" }, ...paginar(pag),
        include: { vendedor: { select: { nombres: true, apellidos: true } }, _count: { select: { detalles: true } } },
      }),
      this.prisma.venta.count({ where }),
    ]);
    return paginado(items, total, pag);
  }

  buscarPorId(id, tx = this.prisma) {
    return tx.venta.findUnique({ where: { id }, include: DETALLE });
  }

  crear(tx, { vendedorId, total, detalles }) {
    return tx.venta.create({ data: { vendedorId, total, detalles: { create: detalles } } });
  }

  /** Pasa a ANULADA solo si estaba COMPLETADA (evita anular dos veces). */
  async anular(tx, id, { anuladaPorId, motivoAnulacion }) {
    const { count } = await tx.venta.updateMany({
      where: { id, estado: "COMPLETADA" },
      data: { estado: "ANULADA", anuladaPorId, motivoAnulacion, anuladaEn: new Date() },
    });
    return count === 1;
  }
}
