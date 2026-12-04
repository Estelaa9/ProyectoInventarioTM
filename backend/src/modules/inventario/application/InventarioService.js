import { ValidationError } from "../../../shared/errors/AppError.js";

/** Movimientos manuales de inventario. Las ventas registran los suyos en VentaService. */
export class InventarioService {
  constructor({ kardexRepository, productoRepository, enTransaccion }) {
    this.kardex = kardexRepository;
    this.productos = productoRepository;
    this.enTransaccion = enTransaccion;
  }

  listar(filtros) {
    return this.kardex.listar(filtros);
  }

  buscarProductos(buscar) {
    return this.productos.buscarResumen({ buscar, soloActivos: false });
  }

  registrarEntrada({ productoId, cantidad, costoUnitario, nota }, usuarioId) {
    return this.enTransaccion(async (tx) => {
      const mov = await this.kardex.registrar(tx, {
        productoId, cantidad, tipo: "ENTRADA", motivo: "COMPRA", usuarioId, costoUnitario, nota,
      });
      if (costoUnitario != null) await tx.producto.update({ where: { id: productoId }, data: { costo: costoUnitario } });
      return mov;
    });
  }

  registrarMerma({ productoId, cantidad, nota }, usuarioId, verificacionId) {
    return this.enTransaccion((tx) => this.kardex.registrar(tx, {
      productoId, cantidad: -cantidad, tipo: "SALIDA", motivo: "MERMA", usuarioId, verificacionId, nota,
    }));
  }

  /** Ajuste por conteo físico: el stock pasa a ser exactamente lo contado. */
  registrarAjuste({ productoId, stockContado, nota }, usuarioId, verificacionId) {
    return this.enTransaccion(async (tx) => {
      const actual = await this.kardex.stockBloqueado(tx, productoId);
      const diferencia = stockContado - actual;
      if (diferencia === 0) throw new ValidationError("El conteo coincide con el stock actual: no hay nada que ajustar.");
      return this.kardex.registrar(tx, {
        productoId, cantidad: diferencia, tipo: "AJUSTE", motivo: "CONTEO", usuarioId, verificacionId, nota,
      });
    });
  }
}
