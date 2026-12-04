import { Router } from "express";
import { validate } from "../../../shared/http/validate.js";
import { requireModule } from "../../../shared/http/middlewares/requireModule.js";
import * as s from "./categoria.schemas.js";

export const crearCategoriaRoutes = ({ categoriaService }) => {
  const router = Router();
  router.use(requireModule("productos")); // las categorías son parte de Productos

  router.get("/", validate(s.listarQuery, "query"), async (req, res) => {
    res.json(await categoriaService.listar({ incluirInactivas: req.datos.query.inactivas }));
  });
  router.post("/", validate(s.crearCategoria), async (req, res) => {
    res.status(201).json(await categoriaService.crear(req.datos.body));
  });
  router.patch("/:id", validate(s.idParam, "params"), validate(s.actualizarCategoria), async (req, res) => {
    res.json(await categoriaService.actualizar(req.datos.params.id, req.datos.body));
  });
  return router;
};
