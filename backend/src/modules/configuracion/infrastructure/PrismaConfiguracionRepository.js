export class PrismaConfiguracionRepository {
  constructor({ prisma }) {
    this.prisma = prisma;
  }

  async obtener(clave) {
    return (await this.prisma.configuracion.findUnique({ where: { clave } }))?.valor ?? null;
  }

  guardar(clave, valor) {
    return this.prisma.configuracion.upsert({ where: { clave }, update: { valor }, create: { clave, valor } });
  }
}
