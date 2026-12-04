import { ConflictError } from "../../../shared/errors/AppError.js";
import { esDuplicado } from "../../../shared/infrastructure/prisma.js";
import { paginar, paginado } from "../../../shared/http/paginacion.js";

const INCLUIR = { categoria: { select: { id: true, nombre: true } }, proveedor: { select: { id: true, nombre: true } } };

const filtroTexto = (buscar) => buscar
  ? { OR: [{ nombre: { contains: buscar, mode: "insensitive" } }, { sku: { contains: buscar, mode: "insensitive" } }] }
  : {};

export class PrismaProductoRepository {
  constructor({ prisma }) {
    this.prisma = prisma;
  }

  async listar({ buscar, categoriaId, estado = "activos", stockBajo, ...pag }) {
    const where = {
      ...filtroTexto(buscar),
      ...(categoriaId && { categoriaId }),
      ...(estado !== "todos" && { activo: estado === "activos" }),
      ...(stockBajo && { stock: { lte: this.prisma.producto.fields.stockMinimo } }),
    };
    const [items, total] = await Promise.all([
      this.prisma.producto.findMany({ where, include: INCLUIR, orderBy: { nombre: "asc" }, ...paginar(pag) }),
      this.prisma.producto.count({ where }),
    ]);
    return paginado(items, total, pag);
  }

  /** Lista corta para selectores (inventario, ventas). */
  buscarResumen({ buscar, soloActivos = true, limite = 30 }) {
    return this.prisma.producto.findMany({
      where: { ...filtroTexto(buscar), ...(soloActivos && { activo: true }) },
      select: { id: true, sku: true, nombre: true, precio: true, stock: true, stockMinimo: true, imagenUrl: true, activo: true, categoria: { select: { nombre: true } } },
      orderBy: { nombre: "asc" },
      take: limite,
    });
  }

  buscarPorId(id) {
    return this.prisma.producto.findUnique({ where: { id }, include: INCLUIR });
  }

  async opciones() {
    const [categorias, proveedores] = await Promise.all([
      this.prisma.categoria.findMany({ where: { activo: true }, select: { id: true, nombre: true }, orderBy: { nombre: "asc" } }),
      this.prisma.proveedor.findMany({ where: { activo: true }, select: { id: true, nombre: true }, orderBy: { nombre: "asc" } }),
    ]);
    return { categorias, proveedores };
  }

  crear(tx, datos) {
    return this.#unico(() => tx.producto.create({ data: datos }));
  }

  actualizar(id, datos) {
    return this.#unico(() => this.prisma.producto.update({ where: { id }, data: datos, include: INCLUIR }));
  }

  async #unico(operacion) {
    try {
      return await operacion();
    } catch (e) {
      if (esDuplicado(e)) throw new ConflictError("Ya existe un producto con ese SKU.");
      throw e;
    }
  }
}
