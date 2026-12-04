export class PrismaDashboardRepository {
  constructor({ prisma }) {
    this.prisma = prisma;
  }

  async inventario() {
    const [[totales], stockBajo] = await Promise.all([
      this.prisma.$queryRaw`
        SELECT COUNT(*)::int AS productos,
               COALESCE(SUM(stock * costo), 0)::float AS "valorInventario",
               COUNT(*) FILTER (WHERE stock <= stock_minimo)::int AS "conStockBajo",
               COUNT(*) FILTER (WHERE stock = 0)::int AS agotados
        FROM productos WHERE activo`,
      this.prisma.producto.findMany({
        where: { activo: true, stock: { lte: this.prisma.producto.fields.stockMinimo } },
        select: { id: true, nombre: true, sku: true, stock: true, stockMinimo: true },
        orderBy: { stock: "asc" },
        take: 6,
      }),
    ]);
    return { ...totales, stockBajo };
  }

  movimientosDesde(desde) {
    return this.prisma.movimientoInventario.count({ where: { creadoEn: { gte: desde }, motivo: { not: "VENTA" } } });
  }

  ventasDesde(desde, vendedorId) {
    return this.prisma.venta.findMany({
      where: { estado: "COMPLETADA", creadoEn: { gte: desde }, ...(vendedorId && { vendedorId }) },
      select: { total: true, creadoEn: true },
    });
  }
}
