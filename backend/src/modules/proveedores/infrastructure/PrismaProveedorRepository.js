export class PrismaProveedorRepository {
  constructor({ prisma }) {
    this.prisma = prisma;
  }

  listar({ buscar, estado = "activos" }) {
    return this.prisma.proveedor.findMany({
      where: {
        ...(estado !== "todos" && { activo: estado === "activos" }),
        ...(buscar && { OR: [{ nombre: { contains: buscar, mode: "insensitive" } }, { ruc: { contains: buscar } }] }),
      },
      include: { _count: { select: { productos: true } } },
      orderBy: { nombre: "asc" },
    });
  }

  buscarPorId(id) {
    return this.prisma.proveedor.findUnique({ where: { id } });
  }

  crear(datos) {
    return this.prisma.proveedor.create({ data: datos });
  }

  actualizar(id, datos) {
    return this.prisma.proveedor.update({ where: { id }, data: datos });
  }
}
