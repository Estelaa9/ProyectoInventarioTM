import { Router } from "express";
import { z } from "zod";
import { ACCIONES } from "../../../shared/domain/acciones.js";
import { validate } from "../../../shared/http/validate.js";
import { idParam } from "../../../shared/http/esquemas.js";
import { camposPaginacion } from "../../../shared/http/paginacion.js";
import { requireModule } from "../../../shared/http/middlewares/requireModule.js";
import { requireAdmin } from "../../../shared/http/middlewares/requireAdmin.js";

const listar = z.object({
  ...camposPaginacion,
  estado: z.enum(["COMPLETADA", "ANULADA"]).optional(),
  vendedorId: z.coerce.number().int().positive().optional(),
  desde: z.coerce.date().optional(),
  hasta: z.coerce.date().optional(),
});
const registrar = z.object({
  items: z.array(z.object({
    productoId: z.coerce.number().int().positive(),
    cantidad: z.coerce.number().int().positive().max(10000),
  })).min(1, "Agrega al menos un producto.").max(100),
});
const anular = z.object({ motivo: z.string().trim().min(3, "Indica el motivo.").max(200) });

export const crearVentasRoutes = ({ ventaService, rostroAccion }) => {
  const router = Router();
  router.use(requireModule("ventas"));
  const id = validate(idParam, "params");

  router.get("/catalogo", async (req, res) => res.json(await ventaService.catalogo(String(req.query.buscar ?? ""))));
  router.get("/", validate(listar, "query"), async (req, res) => res.json(await ventaService.listar(req.usuario, req.datos.query)));
  router.get("/:id", id, async (req, res) => res.json(await ventaService.obtener(req.usuario, req.datos.params.id)));
  router.post("/", validate(registrar), async (req, res) => {
    res.status(201).json(await ventaService.registrar(req.datos.body, req.usuario.id));
  });
  router.post("/:id/anular", requireAdmin, id, validate(anular), rostroAccion(ACCIONES.VENTA_ANULAR), async (req, res) => {
    res.json(await ventaService.anular(req.datos.params.id, req.datos.body.motivo, req.usuario, req.verificacionId));
  });
  return router;
};
