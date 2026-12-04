import { Router } from "express";
import { z } from "zod";
import { ACCIONES } from "../../../shared/domain/acciones.js";
import { validate } from "../../../shared/http/validate.js";
import { email, idParam, texto, textoOpcional } from "../../../shared/http/esquemas.js";
import { requireModule } from "../../../shared/http/middlewares/requireModule.js";

const crear = z.object({
  nombres: texto(2, 60), apellidos: texto(2, 60), email, telefono: textoOpcional(20),
  rolId: z.coerce.number().int().positive(),
});
const actualizar = crear.extend({ activo: z.boolean() }).partial()
  .refine((d) => Object.keys(d).length > 0, "No hay cambios.");

export const crearUsuariosRoutes = ({ usuarioService, rostroAccion }) => {
  const router = Router();
  router.use(requireModule("usuarios"));
  const id = validate(idParam, "params");

  router.get("/", async (_req, res) => res.json(await usuarioService.listar()));

  // Crear cuenta no pide rostro: el admin solo recibe las credenciales para entregarlas.
  router.post("/", validate(crear), async (req, res) => {
    res.status(201).json(await usuarioService.crear(req.datos.body));
  });

  router.patch("/:id", id, validate(actualizar), rostroAccion(ACCIONES.USUARIO_EDITAR), async (req, res) => {
    res.json(await usuarioService.actualizar(req.usuario.id, req.datos.params.id, req.datos.body));
  });

  router.post("/:id/restablecer-acceso", id, rostroAccion(ACCIONES.USUARIO_RESTABLECER), async (req, res) => {
    res.json(await usuarioService.restablecerAcceso(req.usuario.id, req.datos.params.id));
  });

  router.post("/:id/desbloquear", id, async (req, res) => {
    await usuarioService.desbloquear(req.datos.params.id);
    res.status(204).end();
  });

  return router;
};
