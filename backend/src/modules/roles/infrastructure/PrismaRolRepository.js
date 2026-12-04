const INCLUIR = { modulos: { include: { modulo: true } }, _count: { select: { usuarios: true } } };

const aRol = (r) => ({
  id: r.id,
  nombre: r.nombre,
  descripcion: r.descripcion,
  esSistema: r.esSistema,
  activo: r.activo,
  modulos: r.modulos.sort((a, b) => a.modulo.orden - b.modulo.orden).map((rm) => rm.modulo.clave),
  usuarios: r._count.usuarios,
});

export class PrismaRolRepository {
  constructor({ prisma }) {
    this.prisma = prisma;
  }

  async listar() {
    return (await this.prisma.rol.findMany({ include: INCLUIR, orderBy: [{ esSistema: "desc" }, { nombre: "asc" }] })).map(aRol);
  }

  async buscarPorId(id) {
    const r = await this.prisma.rol.findUnique({ where: { id }, include: INCLUIR });
    return r && aRol(r);
  }

  buscarSistema() {
    return this.prisma.rol.findFirst({ where: { esSistema: true } });
  }

  listarModulos() {
    return this.prisma.modulo.findMany({ orderBy: { orden: "asc" } });
  }

  /** Guarda el rol y reemplaza su lista de módulos en una transacción. */
  async guardar(id, { modulos, ...datos }) {
    const rolId = await this.prisma.$transaction(async (tx) => {
      const rol = id ? await tx.rol.update({ where: { id }, data: datos }) : await tx.rol.create({ data: datos });
      if (modulos) {
        const ids = await tx.modulo.findMany({ where: { clave: { in: modulos } }, select: { id: true } });
        await tx.rolModulo.deleteMany({ where: { rolId: rol.id } });
        await tx.rolModulo.createMany({ data: ids.map((m) => ({ rolId: rol.id, moduloId: m.id })) });
      }
      return rol.id;
    });
    return this.buscarPorId(rolId);
  }

  eliminar(id) {
    return this.prisma.rol.delete({ where: { id } });
  }
}
