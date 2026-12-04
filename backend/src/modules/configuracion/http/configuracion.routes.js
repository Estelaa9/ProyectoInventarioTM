import { Router } from "express";
import { z } from "zod";
import { ACCIONES } from "../../../shared/domain/acciones.js";
import { validate } from "../../../shared/http/validate.js";
import { requireModule } from "../../../shared/http/middlewares/requireModule.js";

const actualizar = z.object({ umbral: z.coerce.number().int().min(50, "Mínimo 50 %.").max(99, "Máximo 99 %.") });

export const crearConfiguracionRoutes = ({ configuracionService, rostroAccion }) => {
  const router = Router();
  router.use(requireModule("configuracion"));
  router.get("/", async (_req, res) => res.json(await configuracionService.obtener()));
  router.put("/", validate(actualizar), rostroAccion(ACCIONES.CONFIGURACION_EDITAR), async (req, res) => {
    res.json(await configuracionService.actualizar(req.datos.body));
  });
  return router;
};
