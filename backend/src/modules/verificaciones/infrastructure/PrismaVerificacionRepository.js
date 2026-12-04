import { SEGURIDAD } from "../../../shared/domain/seguridad.js";
import { paginar, paginado } from "../../../shared/http/paginacion.js";

export class PrismaVerificacionRepository {
  constructor({ prisma }) {
    this.prisma = prisma;
  }

  crear(datos) {
    return this.prisma.verificacionFacial.create({ data: datos });
  }

  /** Marca como usada una verificación de acción aprobada y vigente. true si se pudo. */
  async consumir(id) {
    const desde = new Date(Date.now() - SEGURIDAD.verificacionAccionMinutos * 60_000);
    const { count } = await this.prisma.verificacionFacial.updateMany({
      where: { id, aprobado: true, tipo: "ACCION_SENSIBLE", consumidaEn: null, creadoEn: { gte: desde } },
      data: { consumidaEn: new Date() },
    });
    return count === 1;
  }

  async listar({ usuarioId, tipo, aprobado, ...pag }) {
    const where = {
      ...(usuarioId && { usuarioId }),
      ...(tipo && { tipo }),
      ...(aprobado !== undefined && { aprobado }),
    };
    const [items, total] = await Promise.all([
      this.prisma.verificacionFacial.findMany({
        where, orderBy: { creadoEn: "desc" }, ...paginar(pag),
        include: { usuario: { select: { nombres: true, apellidos: true, email: true } } },
      }),
      this.prisma.verificacionFacial.count({ where }),
    ]);
    return paginado(items, total, pag);
  }

  /** Métricas agregadas desde una fecha. */
  async metricas(desde) {
    const [fila] = await this.prisma.$queryRaw`
      SELECT
        COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE aprobado)::int AS aprobadas,
        COALESCE(AVG(similitud) FILTER (WHERE aprobado), 0)::float AS "similitudAprobadas",
        COALESCE(AVG(similitud) FILTER (WHERE NOT aprobado), 0)::float AS "similitudRechazadas",
        COALESCE(AVG(tiempo_ms), 0)::float AS "tiempoPromedioMs",
        COALESCE(AVG(calidad), 0)::float AS "calidadPromedio"
      FROM verificaciones_faciales WHERE creado_en >= ${desde}`;
    const porDia = await this.prisma.$queryRaw`
      SELECT to_char(creado_en - interval '5 hours', 'YYYY-MM-DD') AS dia,
             COUNT(*) FILTER (WHERE aprobado)::int AS aprobadas,
             COUNT(*) FILTER (WHERE NOT aprobado)::int AS rechazadas
      FROM verificaciones_faciales WHERE creado_en >= ${desde}
      GROUP BY 1 ORDER BY 1`;
    return { ...fila, porDia };
  }
}
