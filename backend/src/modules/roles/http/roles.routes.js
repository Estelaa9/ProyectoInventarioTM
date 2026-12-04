import { Router } from "express";
import { z } from "zod";
import { ACCIONES } from "../../../shared/domain/acciones.js";
import { validate } from "../../../shared/http/validate.js";
import { idParam, texto, textoOpcional } from "../../../shared/http/esquemas.js";
import { requireModule } from "../../../shared/http/middlewares/requireModule.js";

const crear = z.object({
  nombre: texto(2, 40), descripcion: textoOpcional(160),
  modulos: z.array(z.string()).max(20),
});
const actualizar = crear.extend({ activo: z.boolean() }).partial();

export const crearRolesRoutes = ({ rolService, rostroAccion }) => {
  const router = Router();
  router.use(requireModule("usuarios")); // roles se gestionan dentro de "Usuarios y roles"
  const id = validate(idParam, "params");

  router.get("/", async (_req, res) => res.json(await rolService.listar()));
  router.get("/modulos", async (_req, res) => res.json(await rolService.listarModulos()));
  router.post("/", validate(crear), rostroAccion(ACCIONES.ROL_GUARDAR), async (req, res) => {
    res.status(201).json(await rolService.crear(req.datos.body));
  });
  router.patch("/:id", id, validate(actualizar), rostroAccion(ACCIONES.ROL_GUARDAR), async (req, res) => {
    res.json(await rolService.actualizar(req.datos.params.id, req.datos.body));
  });
  router.delete("/:id", id, rostroAccion(ACCIONES.ROL_ELIMINAR), async (req, res) => {
    await rolService.eliminar(req.datos.params.id);
    res.status(204).end();
  });
  return router;
};
