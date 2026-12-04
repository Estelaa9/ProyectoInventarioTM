export class PrismaSesionRepository {
  constructor({ prisma }) {
    this.prisma = prisma;
  }

  /**
   * Crea una sesión y, en la misma transacción, desactiva las sesiones activas
   * anteriores del usuario: cada cuenta queda con una sola sesión válida.
   */
  abrirUnica({ usuarioId, expiraEn, ip, agente }) {
    return this.prisma.$transaction(async (tx) => {
      await tx.sesion.updateMany({
        where: { usuarioId, activa: true },
        data: { activa: false, cerradaEn: new Date(), motivoCierre: "NUEVA_SESION" },
      });
      return tx.sesion.create({ data: { usuarioId, expiraEn, ip, agente } });
    });
  }

  buscar(id) {
    return this.prisma.sesion.findUnique({ where: { id } });
  }

  cerrar(id, motivoCierre) {
    return this.prisma.sesion.updateMany({
      where: { id, activa: true },
      data: { activa: false, cerradaEn: new Date(), motivoCierre },
    });
  }
}
