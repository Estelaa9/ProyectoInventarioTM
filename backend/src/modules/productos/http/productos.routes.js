import { Router } from "express";
import { z } from "zod";
import { ACCIONES } from "../../../shared/domain/acciones.js";
import { validate } from "../../../shared/http/validate.js";
import { dinero, idParam, imagenDataUrl, texto, textoOpcional } from "../../../shared/http/esquemas.js";
import { camposPaginacion } from "../../../shared/http/paginacion.js";
import { requireModule } from "../../../shared/http/middlewares/requireModule.js";

const idOpcional = z.coerce.number().int().positive().nullish();

const listar = z.object({
  ...camposPaginacion,
  buscar: z.string().trim().max(60).optional(),
  categoriaId: z.coerce.number().int().positive().optional(),
  estado: z.enum(["activos", "inactivos", "todos"]).default("activos"),
  stockBajo: z.enum(["true", "false"]).optional().transform((v) => v === "true"),
});

const datosProducto = {
  sku: texto(2, 30).transform((v) => v.toUpperCase()),
  nombre: texto(2, 80),
  descripcion: textoOpcional(300),
  categoriaId: idOpcional,
  proveedorId: idOpcional,
  costo: dinero,
  stockMinimo: z.coerce.number().int().min(0).max(100000),
  imagen: imagenDataUrl,
};
const crear = z.object({ ...datosProducto, precio: dinero, stockInicial: z.coerce.number().int().min(0).max(100000).default(0) });
const actualizar = z.object(datosProducto).partial().refine((d) => Object.keys(d).length > 0, "No hay cambios.");

export const crearProductosRoutes = ({ productoService, rostroAccion }) => {
  const router = Router();
  router.use(requireModule("productos"));
  const id = validate(idParam, "params");

  router.get("/", validate(listar, "query"), async (req, res) => res.json(await productoService.listar(req.datos.query)));
  router.get("/opciones", async (_req, res) => res.json(await productoService.opciones()));
  router.get("/:id", id, async (req, res) => res.json(await productoService.obtener(req.datos.params.id)));
  router.post("/", validate(crear), async (req, res) => {
    res.status(201).json(await productoService.crear(req.datos.body, req.usuario.id));
  });
  router.patch("/:id", id, validate(actualizar), async (req, res) => {
    res.json(await productoService.actualizar(req.datos.params.id, req.datos.body));
  });
  router.patch("/:id/precio", id, validate(z.object({ precio: dinero })), rostroAccion(ACCIONES.PRODUCTO_PRECIO), async (req, res) => {
    res.json(await productoService.cambiarPrecio(req.datos.params.id, req.datos.body.precio));
  });
  router.patch("/:id/estado", id, validate(z.object({ activo: z.boolean() })), rostroAccion(ACCIONES.PRODUCTO_ESTADO), async (req, res) => {
    res.json(await productoService.cambiarEstado(req.datos.params.id, req.datos.body.activo));
  });
  return router;
};
