import { PrismaClient, Prisma } from "@prisma/client";

// Una sola instancia por proceso: en local evita duplicados con --watch y en
// Vercel se reutiliza entre invocaciones de la misma función.
globalThis.__prisma ??= new PrismaClient();

export const prisma = globalThis.__prisma;
export { Prisma };

/** Código de Prisma para violación de unicidad. */
export const esDuplicado = (error) => error?.code === "P2002";

/** Ejecuta fn(tx) en una transacción (holgura extra por el arranque en frío de Neon). */
export const enTransaccion = (fn) => prisma.$transaction(fn, { maxWait: 10000, timeout: 20000 });
