import { Router } from "express";
import { z } from "zod";
import { ACCIONES } from "../../../shared/domain/acciones.js";
import { validate } from "../../../shared/http/validate.js";
import { dinero, textoOpcional } from "../../../shared/http/esquemas.js";
import { camposPaginacion } from "../../../shared/http/paginacion.js";
import { requireModule } from "../../../shared/http/middlewares/requireModule.js";

const productoId = z.coerce.number().int().positive();
const cantidad = z.coerce.number().int().positive("La cantidad debe ser mayor a 0.").max(100000);

const listar = z.object({
  ...camposPaginacion,
  productoId: productoId.optional(),
  tipo: z.enum(["ENTRADA", "SALIDA", "AJUSTE"]).optional(),
  desde: z.coerce.date().optional(),
  hasta: z.coerce.date().optional(),
});
const entrada = z.object({ productoId, cantidad, costoUnitario: dinero.optional(), nota: textoOpcional(200) });
const merma = z.object({ productoId, cantidad, nota: z.string().trim().min(3, "Indica el motivo de la merma.").max(200) });
const ajuste = z.object({ productoId, stockContado: z.coerce.number().int().min(0).max(1000000), nota: textoOpcional(200) });

export const crearInventarioRoutes = ({ inventarioService, rostroAccion }) => {
  const router = Router();
  router.use(requireModule("inventario"));

  router.get("/movimientos", validate(listar, "query"), async (req, res) => res.json(await inventarioService.listar(req.datos.query)));
  router.get("/productos", async (req, res) => res.json(await inventarioService.buscarProductos(String(req.query.buscar ?? ""))));
  router.post("/entradas", validate(entrada), async (req, res) => {
    res.status(201).json(await inventarioService.registrarEntrada(req.datos.body, req.usuario.id));
  });
  router.post("/mermas", validate(merma), rostroAccion(ACCIONES.INVENTARIO_MERMA), async (req, res) => {
    res.status(201).json(await inventarioService.registrarMerma(req.datos.body, req.usuario.id, req.verificacionId));
  });
  router.post("/ajustes", validate(ajuste), rostroAccion(ACCIONES.INVENTARIO_AJUSTE), async (req, res) => {
    res.status(201).json(await inventarioService.registrarAjuste(req.datos.body, req.usuario.id, req.verificacionId));
  });
  return router;
};
