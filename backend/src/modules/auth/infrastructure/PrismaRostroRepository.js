export class PrismaRostroRepository {
  constructor({ prisma }) {
    this.prisma = prisma;
  }

  obtener(usuarioId) {
    return this.prisma.rostro.findUnique({ where: { usuarioId } });
  }

  guardar({ usuarioId, embeddingsCifrados, muestras, fotoUrl, registradoPorId }) {
    const datos = { embeddingsCifrados, muestras, fotoUrl, registradoPorId, registradoEn: new Date() };
    return this.prisma.rostro.upsert({ where: { usuarioId }, update: datos, create: { usuarioId, ...datos } });
  }

  eliminar(usuarioId) {
    return this.prisma.rostro.deleteMany({ where: { usuarioId } });
  }
}
