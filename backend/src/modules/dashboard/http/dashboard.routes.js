import { Router } from "express";
import { requireModule } from "../../../shared/http/middlewares/requireModule.js";

export const crearDashboardRoutes = ({ dashboardService }) => {
  const router = Router();
  router.use(requireModule("dashboard"));
  router.get("/", async (req, res) => res.json(await dashboardService.resumen(req.usuario)));
  return router;
};
