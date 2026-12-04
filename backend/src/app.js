import express from "express";
import cookieParser from "cookie-parser";
import { Prisma } from "./shared/infrastructure/prisma.js";
import { crearContenedor, DIRECTORIO_UPLOADS } from "./container.js";
import { errorHandler, notFoundHandler } from "./shared/http/errorHandler.js";

/** Los Decimal de Prisma (precios) se envían como número, no como texto. */
function decimalesComoNumero(clave, valor) {
  return this[clave] instanceof Prisma.Decimal ? this[clave].toNumber() : valor;
}

/**
 * Crea la app SIN llamar a listen(): server.js la usa en local y
 * api/index.js (Vercel) la exporta como función.
 */
export function crearApp() {
  const { rutasPublicas, autenticar, rutasProtegidas } = crearContenedor();
  const app = express();

  app.disable("x-powered-by");
  app.set("json replacer", decimalesComoNumero);
  app.use(express.json({ limit: "3mb" })); // fotogramas del rostro e imágenes en base64
  app.use(cookieParser());
  app.use("/uploads", express.static(DIRECTORIO_UPLOADS)); // solo en local (en Vercel: Blob)

  const api = express.Router();
  api.get("/health", (_req, res) => res.json({ ok: true }));
  for (const [ruta, router] of Object.entries(rutasPublicas)) api.use(ruta, router);
  api.use(autenticar); // todo lo que sigue exige sesión
  for (const [ruta, router] of Object.entries(rutasProtegidas)) api.use(ruta, router);
  app.use("/api", api);

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
