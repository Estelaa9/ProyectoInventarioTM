import { fechaLocal, inicioDelDia } from "../../../shared/domain/fechas.js";

/** Arma el resumen según los módulos del usuario (cada rol ve lo suyo). */
export class DashboardService {
  constructor({ dashboardRepository, verificacionRepository }) {
    this.repo = dashboardRepository;
    this.verificaciones = verificacionRepository;
  }

  async resumen(usuario) {
    const tiene = (m) => usuario.modulos.includes(m);
    const [inventario, ventas, ia] = await Promise.all([
      tiene("productos") || tiene("inventario") ? this.#inventario() : null,
      tiene("ventas") ? this.#ventas(usuario.esAdmin ? null : usuario.id) : null,
      tiene("verificaciones") ? this.verificaciones.metricas(inicioDelDia(29)) : null,
    ]);
    return { inventario, ventas, ia };
  }

  async #inventario() {
    const [datos, movimientosHoy] = await Promise.all([this.repo.inventario(), this.repo.movimientosDesde(inicioDelDia())]);
    return { ...datos, movimientosHoy };
  }

  /** Ventas de hoy y de los últimos 7 días (por día). */
  async #ventas(vendedorId) {
    const ventas = await this.repo.ventasDesde(inicioDelDia(6), vendedorId);
    const dias = Array.from({ length: 7 }, (_, i) => ({ dia: fechaLocal(inicioDelDia(6 - i)), cantidad: 0, total: 0 }));
    const porDia = new Map(dias.map((d) => [d.dia, d]));
    for (const v of ventas) {
      const d = porDia.get(fechaLocal(v.creadoEn));
      if (d) { d.cantidad += 1; d.total = Math.round((d.total + Number(v.total)) * 100) / 100; }
    }
    return { hoy: dias.at(-1), semana: dias, soloPropias: Boolean(vendedorId) };
  }
}
