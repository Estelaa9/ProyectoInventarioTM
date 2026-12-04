import { ConflictError, ForbiddenError, NotFoundError } from "../../../shared/errors/AppError.js";

const aCentimos = (x) => Math.round(Number(x) * 100);

/** Ventas: cada línea descuenta stock en el kardex dentro de la misma transacción. */
export class VentaService {
  constructor({ ventaRepository, productoRepository, kardexRepository, enTransaccion }) {
    this.ventas = ventaRepository;
    this.productos = productoRepository;
    this.kardex = kardexRepository;
    this.enTransaccion = enTransaccion;
  }

  catalogo(buscar) {
    return this.productos.buscarResumen({ buscar, soloActivos: true, limite: 40 });
  }

  /** El administrador ve todas; los demás, solo las suyas. */
  listar(usuario, filtros) {
    return this.ventas.listar({ ...filtros, vendedorId: usuario.esAdmin ? filtros.vendedorId : usuario.id });
  }

  async obtener(usuario, id) {
    const venta = await this.ventas.buscarPorId(id);
    if (!venta) throw new NotFoundError("La venta no existe.");
    if (!usuario.esAdmin && venta.vendedorId !== usuario.id) throw new ForbiddenError("Solo puedes ver tus propias ventas.");
    return venta;
  }

  async registrar({ items }, vendedorId) {
    const cantidades = new Map();
    for (const { productoId, cantidad } of items) cantidades.set(productoId, (cantidades.get(productoId) ?? 0) + cantidad);

    const { id } = await this.enTransaccion(async (tx) => {
      const productos = await tx.producto.findMany({ where: { id: { in: [...cantidades.keys()] } } });
      if (productos.length !== cantidades.size) throw new NotFoundError("Algún producto ya no existe.");
      const inactivo = productos.find((p) => !p.activo);
      if (inactivo) throw new ConflictError(`"${inactivo.nombre}" ya no está a la venta.`);

      const detalles = productos.map((p) => {
        const cantidad = cantidades.get(p.id);
        return { productoId: p.id, cantidad, precioUnitario: p.precio, subtotal: (aCentimos(p.precio) * cantidad) / 100 };
      });
      const total = detalles.reduce((s, d) => s + aCentimos(d.subtotal), 0) / 100;
      const venta = await this.ventas.crear(tx, { vendedorId, total, detalles });

      for (const d of detalles) {
        await this.kardex.registrar(tx, {
          productoId: d.productoId, cantidad: -d.cantidad, tipo: "SALIDA", motivo: "VENTA", usuarioId: vendedorId, ventaId: venta.id,
        });
      }
      return venta;
    });
    return this.ventas.buscarPorId(id);
  }

  /** Anula y devuelve el stock con movimientos DEVOLUCION_VENTA. */
  async anular(id, motivo, usuario, verificacionId) {
    await this.enTransaccion(async (tx) => {
      const venta = await this.ventas.buscarPorId(id, tx);
      if (!venta) throw new NotFoundError("La venta no existe.");
      if (!(await this.ventas.anular(tx, id, { anuladaPorId: usuario.id, motivoAnulacion: motivo }))) {
        throw new ConflictError("La venta ya estaba anulada.");
      }
      for (const d of venta.detalles) {
        await this.kardex.registrar(tx, {
          productoId: d.productoId, cantidad: d.cantidad, tipo: "ENTRADA", motivo: "DEVOLUCION_VENTA",
          usuarioId: usuario.id, ventaId: id, verificacionId, nota: `Anulación de venta #${id}`,
        });
      }
    });
    return this.ventas.buscarPorId(id);
  }
}
