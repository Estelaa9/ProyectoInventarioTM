export class PrismaRostroRepository {
  constructor({ prisma }) {
    this.prisma = prisma;
  }

  obtener(usuarioId) {
    return this.prisma.rostro.findUnique({ where: { usuarioId } });
  }

  /** Rostros de usuarios que pueden ingresar (cuenta y rol activos). */
  listarActivos() {
    return this.prisma.rostro.findMany({
      where: { usuario: { activo: true, rol: { activo: true } } },
      select: { usuarioId: true, embeddingsCifrados: true },
    });
  }

  guardar({ usuarioId, embeddingsCifrados, muestras, fotoUrl, registradoPorId }) {
    const datos = { embeddingsCifrados, muestras, fotoUrl, registradoPorId, registradoEn: new Date() };
    return this.prisma.rostro.upsert({ where: { usuarioId }, update: datos, create: { usuarioId, ...datos } });
  }

  eliminar(usuarioId) {
    return this.prisma.rostro.deleteMany({ where: { usuarioId } });
  }
}
