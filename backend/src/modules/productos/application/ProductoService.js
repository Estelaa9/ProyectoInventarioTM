import { NotFoundError } from "../../../shared/errors/AppError.js";

/** Catálogo. El stock no se edita aquí: solo vía kardex (stock inicial incluido). */
export class ProductoService {
  constructor({ productoRepository, kardexRepository, imageStorage, enTransaccion }) {
    this.productos = productoRepository;
    this.kardex = kardexRepository;
    this.imagenes = imageStorage;
    this.enTransaccion = enTransaccion;
  }

  listar(filtros) {
    return this.productos.listar(filtros);
  }

  opciones() {
    return this.productos.opciones();
  }

  async obtener(id) {
    const p = await this.productos.buscarPorId(id);
    if (!p) throw new NotFoundError("El producto no existe.");
    return p;
  }

  async crear({ imagen, stockInicial = 0, ...datos }, usuarioId) {
    const imagenUrl = imagen ? await this.imagenes.guardar(imagen, "productos") : null;
    const { id } = await this.enTransaccion(async (tx) => {
      const producto = await this.productos.crear(tx, { ...datos, imagenUrl, stock: 0 });
      if (stockInicial > 0) {
        await this.kardex.registrar(tx, {
          productoId: producto.id, cantidad: stockInicial, tipo: "ENTRADA", motivo: "COMPRA",
          usuarioId, costoUnitario: datos.costo ?? null, nota: "Stock inicial",
        });
      }
      return producto;
    });
    return this.obtener(id);
  }

  async actualizar(id, { imagen, ...datos }) {
    await this.obtener(id);
    if (imagen !== undefined) datos.imagenUrl = imagen ? await this.imagenes.guardar(imagen, "productos") : null;
    return this.productos.actualizar(id, datos);
  }

  async cambiarPrecio(id, precio) {
    await this.obtener(id);
    return this.productos.actualizar(id, { precio });
  }

  async cambiarEstado(id, activo) {
    await this.obtener(id);
    return this.productos.actualizar(id, { activo });
  }
}
