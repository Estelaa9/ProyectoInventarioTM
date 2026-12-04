// Datos de demostración: 6 proveedores, sus productos y un historial de kardex de las últimas 4 semanas.
// Ejecutar DESPUÉS de crear la cuenta de administrador. Se puede correr varias veces: lo que ya existe se omite.
//   npm run db:demo
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const CATEGORIAS = ["Audio", "Tecnología", "Accesorios", "Hogar", "Calzado", "Bebidas", "Útiles"];

// Empresas ficticias (RUC de 11 dígitos inventados)
const PROVEEDORES = [
  { clave: "sonido", nombre: "Sonido Total Importaciones S.A.C.", ruc: "20604123871", telefono: "01 471 2280", email: "pedidos@sonidototal.pe", direccion: "Av. Garcilaso de la Vega 1250, Cercado de Lima" },
  { clave: "tecno", nombre: "TecnoAndes Distribuciones E.I.R.L.", ruc: "20512987436", telefono: "01 330 4512", email: "ventas@tecnoandes.pe", direccion: "Jr. Paruro 845, Cercado de Lima" },
  { clave: "urbano", nombre: "Estilo Urbano Perú S.A.C.", ruc: "20608745219", telefono: "01 425 7783", email: "comercial@estilourbano.pe", direccion: "Av. Gamarra 1020, La Victoria" },
  { clave: "casa", nombre: "Casa & Diseño Mayorista S.R.L.", ruc: "20547398112", telefono: "01 264 9031", email: "mayorista@casaydiseno.pe", direccion: "Av. Aviación 2875, San Borja" },
  { clave: "paso", nombre: "Paso Firme Calzados S.A.C.", ruc: "20601538874", telefono: "044 29 8814", email: "ventas@pasofirme.pe", direccion: "Calle Los Laureles 312, El Porvenir, Trujillo" },
  { clave: "bebidas", nombre: "Distribuidora Bebidas del Norte S.A.C.", ruc: "20609317745", telefono: "01 532 6610", email: "pedidos@bebidasdelnorte.pe", direccion: "Av. Industrial 3410, Independencia" },
];

// [sku, nombre, descripción, categoría, proveedor, precio, costo, stock mínimo, imagen]
const PRODUCTOS = [
  ["AUD-001", "Auriculares inalámbricos", "Bluetooth 5.3, 30 h de batería y estuche de carga.", "Audio", "sonido", 59.9, 34.5, 5, "Audifonos.jpeg"],
  ["AUD-002", "Parlante portátil", "Resistente al agua IPX7, 12 h de autonomía.", "Audio", "sonido", 89.9, 52.0, 4, "productos/parlante.svg"],
  ["AUD-003", "Audífonos con cable", "Conector 3,5 mm con micrófono integrado.", "Audio", "sonido", 19.9, 9.8, 10, "productos/audifonos-cable.svg"],
  ["AUD-004", "Micrófono USB", "Para streaming y clases virtuales, con trípode.", "Audio", "sonido", 119.0, 71.0, 3, "productos/microfono.svg"],
  ["TEC-001", "Reloj inteligente", "Pantalla AMOLED, monitor de ritmo cardiaco y GPS.", "Tecnología", "tecno", 129.0, 78.0, 4, "RelojInteligente.jpeg"],
  ["TEC-002", "Cámara instantánea", "Imprime fotos al momento; incluye 10 láminas.", "Tecnología", "tecno", 89.99, 55.0, 3, "Camara1.jpeg"],
  ["TEC-003", "Teclado mecánico", "Switches rojos, retroiluminación RGB, distribución en español.", "Tecnología", "tecno", 99.0, 58.0, 4, "teclado1.jpeg"],
  ["TEC-004", "Mouse inalámbrico", "Silencioso, 1600 DPI, receptor USB.", "Tecnología", "tecno", 35.0, 18.5, 8, "productos/mouse.svg"],
  ["TEC-005", "Cargador rápido 20 W", "USB-C con certificación de seguridad.", "Tecnología", "tecno", 45.0, 22.0, 10, "productos/cargador.svg"],
  ["TEC-006", "Smartphone 128 GB", "Pantalla de 6,5\", doble cámara y batería de 5000 mAh.", "Tecnología", "tecno", 899.0, 690.0, 3, "productos/celular.svg"],
  ["ACC-001", "Mochila urbana", "Compartimento acolchado para laptop de 15\".", "Accesorios", "urbano", 39.5, 21.0, 6, "mochila1.jpeg"],
  ["ACC-002", "Gorra deportiva", "Ajustable, tela transpirable.", "Accesorios", "urbano", 25.0, 11.0, 8, "productos/gorra.svg"],
  ["ACC-003", "Billetera de cuero", "Cuero genuino con protección RFID.", "Accesorios", "urbano", 49.9, 24.0, 5, "productos/billetera.svg"],
  ["ACC-004", "Lentes de sol", "Protección UV400, marco liviano.", "Accesorios", "urbano", 55.0, 26.0, 5, "productos/lentes.svg"],
  ["HOG-001", "Taza de cerámica", "Capacidad 350 ml, apta para microondas.", "Hogar", "casa", 12.0, 5.5, 12, "tazaCeramica.jpeg"],
  ["HOG-002", "Lámpara de escritorio", "LED regulable con brazo flexible.", "Hogar", "casa", 29.9, 16.0, 4, "Lampara1.jpeg"],
  ["HOG-003", "Botella térmica", "Acero inoxidable, 750 ml, frío 24 h.", "Hogar", "casa", 34.9, 17.5, 8, "productos/botella.svg"],
  ["HOG-004", "Set de organizadores", "3 cajas plegables de tela.", "Hogar", "casa", 42.0, 21.0, 5, "productos/organizadores.svg"],
  ["CAL-001", "Zapatillas deportivas", "Suela amortiguada, tallas 38 a 44.", "Calzado", "paso", 74.9, 42.0, 6, "zapatillas1.jpeg"],
  ["CAL-002", "Sandalias de playa", "Material antideslizante, tallas 36 a 43.", "Calzado", "paso", 22.9, 10.5, 8, "productos/sandalias.svg"],
  ["CAL-003", "Botines de cuero", "Cuero engrasado con suela de caucho.", "Calzado", "paso", 159.0, 95.0, 3, "productos/botines.svg"],
  ["BEB-001", "Agua San Luis sin gas 625 ml", "Agua de mesa en botella plástica.", "Bebidas", "bebidas", 1.5, 0.85, 24, "productos/agua.svg"],
  ["BEB-002", "Coca-Cola 500 ml", "Gaseosa en botella plástica personal.", "Bebidas", "bebidas", 3.0, 1.9, 24, "productos/gaseosa.svg"],
  ["UTI-001", "Cuaderno A4 cuadriculado", "100 hojas, tapa dura con espiral.", "Útiles", "casa", 8.5, 4.2, 20, "productos/cuaderno.svg"],
];

// Historial por producto: [días atrás, motivo, cantidad (con signo), quién] → se aplica en orden.
// quién: 0 = administrador, 1 y 2 = almaceneros (si existen; si no, el administrador).
const HISTORIAL = {
  "AUD-001": [[27, "COMPRA", 24, 1], [16, "COMPRA", 12, 2], [9, "MERMA", -1, 1], [3, "CONTEO", -1, 0]],
  "AUD-002": [[26, "COMPRA", 10, 1], [11, "COMPRA", 6, 1]],
  "AUD-003": [[26, "COMPRA", 40, 2], [5, "MERMA", -3, 2]],
  "AUD-004": [[22, "COMPRA", 6, 1], [6, "CONTEO", -2, 0]],
  "TEC-001": [[25, "COMPRA", 12, 1], [12, "COMPRA", 6, 2]],
  "TEC-002": [[25, "COMPRA", 8, 2], [8, "MERMA", -1, 2], [2, "CONTEO", -7, 0]],
  "TEC-003": [[24, "COMPRA", 10, 1], [7, "COMPRA", 5, 1]],
  "TEC-004": [[24, "COMPRA", 30, 2], [13, "CONTEO", 2, 0]],
  "TEC-005": [[23, "COMPRA", 35, 1], [4, "MERMA", -2, 1]],
  "ACC-001": [[21, "COMPRA", 25, 2], [10, "COMPRA", 10, 2]],
  "ACC-002": [[21, "COMPRA", 30, 1]],
  "ACC-003": [[20, "COMPRA", 15, 1], [9, "CONTEO", -1, 0]],
  "ACC-004": [[19, "COMPRA", 12, 2], [6, "MERMA", -2, 2]],
  "HOG-001": [[18, "COMPRA", 60, 1], [12, "MERMA", -4, 1], [4, "MERMA", -2, 2]],
  "HOG-002": [[18, "COMPRA", 8, 2], [3, "CONTEO", -5, 0]],
  "HOG-003": [[17, "COMPRA", 24, 1]],
  "HOG-004": [[15, "COMPRA", 10, 2], [1, "COMPRA", 8, 2]],
  "CAL-001": [[16, "COMPRA", 18, 1], [5, "COMPRA", 12, 1]],
  "CAL-002": [[14, "COMPRA", 36, 2], [2, "MERMA", -1, 2]],
  "CAL-003": [[13, "COMPRA", 4, 1], [1, "CONTEO", -2, 0]],
  "BEB-001": [[6, "COMPRA", 96, 1], [2, "MERMA", -2, 1]],
  "BEB-002": [[6, "COMPRA", 72, 2]],
  "TEC-006": [[5, "COMPRA", 10, 1]],
  "UTI-001": [[5, "COMPRA", 60, 2], [1, "MERMA", -1, 2]],
};

const TIPO = { COMPRA: "ENTRADA", MERMA: "SALIDA", CONTEO: "AJUSTE" };
const NOTA = {
  COMPRA: (proveedor) => `Compra a ${proveedor}`,
  MERMA: () => "Producto dañado en almacén",
  CONTEO: (_, cantidad) => (cantidad > 0 ? "Sobrante en conteo físico" : "Faltante en conteo físico"),
};

/** Fecha de hace `dias` días, en horario de tienda (Lima, UTC-5) y con minutos variados. */
function haceDias(dias, n) {
  const fecha = new Date();
  fecha.setUTCDate(fecha.getUTCDate() - dias);
  fecha.setUTCHours(14 + (n % 8), (n * 17) % 60, 0, 0); // 9:00–16:59 en Lima
  return fecha;
}

async function main() {
  const admin = await prisma.usuario.findFirst({ where: { rol: { esSistema: true } }, orderBy: { id: "asc" } });
  if (!admin) throw new Error("Primero crea la cuenta de administrador desde la página de login.");
  const almaceneros = await prisma.usuario.findMany({ where: { rol: { nombre: "Almacenero" }, activo: true }, orderBy: { id: "asc" } });
  const responsables = [admin, almaceneros[0] ?? admin, almaceneros[1] ?? almaceneros[0] ?? admin];

  for (const nombre of CATEGORIAS) await prisma.categoria.upsert({ where: { nombre }, update: {}, create: { nombre } });
  const categorias = Object.fromEntries((await prisma.categoria.findMany()).map((c) => [c.nombre, c.id]));

  const proveedores = {};
  for (const { clave, ...datos } of PROVEEDORES) {
    proveedores[clave] = await prisma.proveedor.upsert({ where: { ruc: datos.ruc }, update: {}, create: datos });
  }

  let creados = 0, movimientos = 0, n = 0;
  for (const [sku, nombre, descripcion, categoria, clave, precio, costo, stockMinimo, imagen] of PRODUCTOS) {
    if (await prisma.producto.findUnique({ where: { sku } })) continue;
    const proveedor = proveedores[clave];
    const historial = HISTORIAL[sku] ?? [];
    await prisma.$transaction(async (tx) => {
      const p = await tx.producto.create({
        data: {
          sku, nombre, descripcion, precio, costo, stock: 0, stockMinimo,
          imagenUrl: imagen ? `/images/${imagen}` : null, categoriaId: categorias[categoria], proveedorId: proveedor.id,
          creadoEn: haceDias(historial[0]?.[0] ?? 0, n),
        },
      });
      // El stock solo cambia a través del kardex, igual que en la app
      let stock = 0;
      for (const [dias, motivo, cantidad, quien] of historial) {
        const nuevo = stock + cantidad;
        if (nuevo < 0) throw new Error(`${sku}: el historial deja stock negativo.`);
        await tx.movimientoInventario.create({
          data: {
            productoId: p.id, tipo: TIPO[motivo], motivo, cantidad, stockAnterior: stock, stockNuevo: nuevo,
            costoUnitario: motivo === "COMPRA" ? costo : null, usuarioId: responsables[quien].id,
            nota: NOTA[motivo](proveedor.nombre, cantidad), creadoEn: haceDias(dias, n++),
          },
        });
        stock = nuevo;
        movimientos++;
      }
      await tx.producto.update({ where: { id: p.id }, data: { stock } });
    });
    creados++;
  }
  console.log(`Demo lista: ${PROVEEDORES.length} proveedores, ${creados} productos nuevos y ${movimientos} movimientos de kardex.`);

  if (await prisma.venta.count()) return console.log("Ya hay ventas registradas: no se agregan ventas de demostración.");
  const vendedores = await prisma.usuario.findMany({ where: { rol: { nombre: "Vendedor" }, activo: true }, orderBy: { id: "asc" } });
  await cargarVentas([...vendedores, admin], admin);
}

// ---------- Ventas de demostración ----------

const CANTIDAD_VENTAS = 48;
const ANULADAS = { 7: "El cliente devolvió el producto", 29: "Error al registrar el cobro" }; // índice de venta → motivo

/** Números pseudoaleatorios con semilla: la demo sale igual cada vez. */
function aleatorio(semilla) {
  let s = semilla;
  return () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648);
}

/** Hora de venta: días atrás, entre las 10:00 y las 19:59 de Lima. */
function horaVenta(dias, azar) {
  const fecha = new Date();
  fecha.setUTCDate(fecha.getUTCDate() - dias);
  fecha.setUTCHours(15 + Math.floor(azar() * 10), Math.floor(azar() * 60), 0, 0);
  return fecha;
}

/** ¿El historial del producto (ordenado por fecha) nunca deja el stock en negativo? */
const historialValido = (eventos) => {
  let stock = 0;
  for (const e of [...eventos].sort((a, b) => a.fecha - b.fecha)) if ((stock += e.cantidad) < 0) return false;
  return true;
};

/**
 * Crea ventas repartidas en las últimas 4 semanas. Como el kardex ya tiene movimientos con fecha,
 * cada venta se intercala en su lugar y luego se recalcula la cadena stock anterior → nuevo de cada producto.
 * Una línea que dejaría el stock en negativo en algún momento (antes o después) no se vende.
 */
async function cargarVentas(vendedores, admin) {
  const azar = aleatorio(20261204);
  const productos = await prisma.producto.findMany({ where: { activo: true }, include: { movimientos: true }, orderBy: { id: "asc" } });
  const eventos = new Map(productos.map((p) => [p.id, p.movimientos.map((m) => ({ fecha: m.creadoEn, cantidad: m.cantidad }))]));

  // 1. Planificar en memoria
  const ventas = [];
  for (let i = 0; i < CANTIDAD_VENTAS; i++) {
    const fecha = horaVenta(1 + Math.floor(azar() * 26), azar);
    const lineas = [];
    const usados = new Set();
    for (let l = 0, total = 1 + Math.floor(azar() * 3); l < total; l++) {
      const p = productos[Math.floor(azar() * productos.length)];
      if (usados.has(p.id)) continue;
      const cantidad = 1 + Math.floor(azar() * (p.precio < 30 ? 4 : 2));
      const prueba = [...eventos.get(p.id), { fecha, cantidad: -cantidad }];
      if (!historialValido(prueba)) continue;
      eventos.set(p.id, prueba);
      usados.add(p.id);
      lineas.push({ producto: p, cantidad });
    }
    if (!lineas.length) continue;
    const motivoAnulacion = ANULADAS[i];
    if (motivoAnulacion) {
      // La anulación devuelve el stock unas horas después
      const anuladaEn = new Date(fecha.getTime() + 3 * 3600 * 1000);
      for (const { producto, cantidad } of lineas) eventos.get(producto.id).push({ fecha: anuladaEn, cantidad });
      ventas.push({ fecha, lineas, vendedor: vendedores[i % vendedores.length], motivoAnulacion, anuladaEn });
    } else {
      ventas.push({ fecha, lineas, vendedor: vendedores[i % vendedores.length] });
    }
  }
  ventas.sort((a, b) => a.fecha - b.fecha);

  // 2. Guardar ventas y sus movimientos, y recalcular el kardex de los productos vendidos
  const afectados = new Set();
  await prisma.$transaction(async (tx) => {
    for (const v of ventas) {
      const detalles = v.lineas.map(({ producto, cantidad }) => ({
        productoId: producto.id, cantidad, precioUnitario: producto.precio, subtotal: Math.round(Number(producto.precio) * 100 * cantidad) / 100,
      }));
      const total = Math.round(detalles.reduce((s, d) => s + d.subtotal * 100, 0)) / 100;
      const venta = await tx.venta.create({
        data: {
          vendedorId: v.vendedor.id, total, creadoEn: v.fecha, detalles: { create: detalles },
          ...(v.motivoAnulacion && { estado: "ANULADA", anuladaPorId: admin.id, anuladaEn: v.anuladaEn, motivoAnulacion: v.motivoAnulacion }),
        },
      });
      for (const d of detalles) {
        afectados.add(d.productoId);
        // Valores provisionales coherentes; la cadena real se calcula abajo
        await tx.movimientoInventario.create({
          data: { productoId: d.productoId, tipo: "SALIDA", motivo: "VENTA", cantidad: -d.cantidad, stockAnterior: d.cantidad, stockNuevo: 0, usuarioId: v.vendedor.id, ventaId: venta.id, creadoEn: v.fecha },
        });
        if (v.motivoAnulacion) {
          await tx.movimientoInventario.create({
            data: { productoId: d.productoId, tipo: "ENTRADA", motivo: "DEVOLUCION_VENTA", cantidad: d.cantidad, stockAnterior: 0, stockNuevo: d.cantidad, usuarioId: admin.id, ventaId: venta.id, nota: `Anulación de venta #${venta.id}`, creadoEn: v.anuladaEn },
          });
        }
      }
    }
    for (const productoId of afectados) {
      const movimientos = await tx.movimientoInventario.findMany({ where: { productoId }, orderBy: [{ creadoEn: "asc" }, { id: "asc" }] });
      let stock = 0;
      for (const m of movimientos) {
        const nuevo = stock + m.cantidad;
        if (m.stockAnterior !== stock || m.stockNuevo !== nuevo) {
          await tx.movimientoInventario.update({ where: { id: m.id }, data: { stockAnterior: stock, stockNuevo: nuevo } });
        }
        stock = nuevo;
      }
      await tx.producto.update({ where: { id: productoId }, data: { stock } });
    }
  }, { timeout: 180000, maxWait: 20000 });

  const anuladas = ventas.filter((v) => v.motivoAnulacion).length;
  console.log(`Ventas: ${ventas.length} registradas (${anuladas} anuladas) en ${afectados.size} productos.`);
}

main()
  .catch((e) => { console.error(e.message); process.exitCode = 1; })
  .finally(() => prisma.$disconnect());
