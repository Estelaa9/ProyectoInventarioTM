import { Router } from "express";
import { z } from "zod";
import { inicioDelDia } from "../../../shared/domain/fechas.js";
import { validate } from "../../../shared/http/validate.js";
import { camposPaginacion } from "../../../shared/http/paginacion.js";
import { requireModule } from "../../../shared/http/middlewares/requireModule.js";

const listar = z.object({
  ...camposPaginacion,
  usuarioId: z.coerce.number().int().positive().optional(),
  tipo: z.enum(["LOGIN", "ACCION_SENSIBLE"]).optional(),
  aprobado: z.enum(["true", "false"]).optional().transform((v) => (v === undefined ? undefined : v === "true")),
});
const metricas = z.object({ dias: z.coerce.number().int().min(1).max(365).default(30) });

/** Solo lectura: el registro lo escribe VerificadorFacial. */
export const crearVerificacionesRoutes = ({ verificacionRepository }) => {
  const router = Router();
  router.use(requireModule("verificaciones"));
  router.get("/", validate(listar, "query"), async (req, res) => res.json(await verificacionRepository.listar(req.datos.query)));
  router.get("/metricas", validate(metricas, "query"), async (req, res) => {
    res.json(await verificacionRepository.metricas(inicioDelDia(req.datos.query.dias - 1)));
  });
  return router;
};
