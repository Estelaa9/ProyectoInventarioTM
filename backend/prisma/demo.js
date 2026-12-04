// Datos de demostración (productos de la versión anterior). Ejecutar DESPUÉS de
// crear la cuenta de administrador: el stock inicial queda en el kardex a su nombre.
//   npm run db:demo
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const CATEGORIAS = ["Audio", "Tecnología", "Accesorios", "Hogar", "Calzado"];
const PROVEEDOR = { nombre: "Distribuidora Andina S.A.C.", ruc: "20123456789", telefono: "01 555 1234", email: "ventas@andina.pe" };
const PRODUCTOS = [
  ["AUD-001", "Auriculares inalámbricos", "Audio", 59.9, 15, "Audifonos.jpeg"],
  ["TEC-001", "Reloj inteligente", "Tecnología", 129.0, 8, "RelojInteligente.jpeg"],
  ["ACC-001", "Mochila urbana", "Accesorios", 39.5, 20, "mochila1.jpeg"],
  ["TEC-002", "Cámara instantánea", "Tecnología", 89.99, 5, "Camara1.jpeg"],
  ["HOG-001", "Taza de cerámica", "Hogar", 12.0, 40, "tazaCeramica.jpeg"],
  ["CAL-001", "Zapatillas deportivas", "Calzado", 74.9, 12, "zapatillas1.jpeg"],
  ["HOG-002", "Lámpara de escritorio", "Hogar", 29.9, 0, "Lampara1.jpeg"],
  ["TEC-003", "Teclado mecánico", "Tecnología", 99.0, 7, "teclado1.jpeg"],
];

async function main() {
  const admin = await prisma.usuario.findFirst({ where: { rol: { esSistema: true } }, orderBy: { id: "asc" } });
  if (!admin) throw new Error("Primero crea la cuenta de administrador desde la página de login.");

  for (const nombre of CATEGORIAS) await prisma.categoria.upsert({ where: { nombre }, update: {}, create: { nombre } });
  const categorias = Object.fromEntries((await prisma.categoria.findMany()).map((c) => [c.nombre, c.id]));
  const proveedor = await prisma.proveedor.upsert({ where: { ruc: PROVEEDOR.ruc }, update: {}, create: PROVEEDOR });

  let creados = 0;
  for (const [sku, nombre, categoria, precio, stock, imagen] of PRODUCTOS) {
    if (await prisma.producto.findUnique({ where: { sku } })) continue;
    const costo = Math.round(precio * 60) / 100; // costo ≈ 60 % del precio
    await prisma.$transaction(async (tx) => {
      const p = await tx.producto.create({
        data: { sku, nombre, precio, costo, stock, stockMinimo: 5, imagenUrl: `/images/${imagen}`, categoriaId: categorias[categoria], proveedorId: proveedor.id },
      });
      if (stock > 0) {
        await tx.movimientoInventario.create({
          data: { productoId: p.id, tipo: "ENTRADA", motivo: "COMPRA", cantidad: stock, stockAnterior: 0, stockNuevo: stock, costoUnitario: costo, usuarioId: admin.id, nota: "Stock inicial (demostración)" },
        });
      }
    });
    creados++;
  }
  console.log(`Demo lista: ${creados} productos nuevos, ${CATEGORIAS.length} categorías, 1 proveedor.`);
}

main()
  .catch((e) => { console.error(e.message); process.exitCode = 1; })
  .finally(() => prisma.$disconnect());
