// Datos iniciales: módulos del sistema, roles base y configuración.
// Es idempotente: se puede ejecutar varias veces sin duplicar nada.
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const MODULOS = [
  { clave: "dashboard", nombre: "Dashboard", descripcion: "Resumen general", orden: 1 },
  { clave: "productos", nombre: "Productos", descripcion: "Catálogo, categorías, precios y stock mínimo", orden: 2 },
  { clave: "inventario", nombre: "Inventario", descripcion: "Kardex: entradas, mermas y ajustes", orden: 3 },
  { clave: "proveedores", nombre: "Proveedores", descripcion: "Registro de proveedores", orden: 4 },
  { clave: "ventas", nombre: "Ventas", descripcion: "Nueva venta e historial", orden: 5 },
  { clave: "usuarios", nombre: "Usuarios y roles", descripcion: "Cuentas de empleados, roles y rostros", orden: 6 },
  { clave: "verificaciones", nombre: "Verificaciones", descripcion: "Historial y métricas del reconocimiento facial", orden: 7 },
  { clave: "configuracion", nombre: "Configuración", descripcion: "Umbral de similitud y ajustes", orden: 8 },
];

const ROLES = [
  { nombre: "Administrador", descripcion: "Acceso total al sistema", esSistema: true, modulos: MODULOS.map((m) => m.clave) },
  { nombre: "Almacenero", descripcion: "Gestiona productos, stock y proveedores", modulos: ["dashboard", "productos", "inventario", "proveedores"] },
  { nombre: "Vendedor", descripcion: "Registra ventas", modulos: ["dashboard", "ventas"] },
];

const CONFIGURACION = [{ clave: "umbral_similitud", valor: "80" }];

async function main() {
  for (const m of MODULOS) {
    await prisma.modulo.upsert({ where: { clave: m.clave }, update: m, create: m });
  }
  const modulos = await prisma.modulo.findMany();
  const idPorClave = Object.fromEntries(modulos.map((m) => [m.clave, m.id]));

  for (const { modulos: claves, ...rol } of ROLES) {
    const creado = await prisma.rol.upsert({ where: { nombre: rol.nombre }, update: {}, create: rol });
    await prisma.rolModulo.createMany({
      data: claves.map((clave) => ({ rolId: creado.id, moduloId: idPorClave[clave] })),
      skipDuplicates: true,
    });
  }

  for (const c of CONFIGURACION) {
    await prisma.configuracion.upsert({ where: { clave: c.clave }, update: {}, create: c });
  }
  console.log(`Seed listo: ${MODULOS.length} módulos, ${ROLES.length} roles.`);
}

main()
  .catch((e) => { console.error(e); process.exitCode = 1; })
  .finally(() => prisma.$disconnect());
