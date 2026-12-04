import { Router } from "express";
import { z } from "zod";
import { validate } from "../../../shared/http/validate.js";
import { email, imagenDataUrl, passwordNueva, texto, textoOpcional } from "../../../shared/http/esquemas.js";

const actualizar = z.object({
  nombres: texto(2, 60), apellidos: texto(2, 60), email, telefono: textoOpcional(20),
  foto: imagenDataUrl, passwordActual: z.string().optional(),
}).partial();

const cambiarPassword = z.object({ actual: z.string().min(1, "Ingresa tu contraseña actual."), nueva: passwordNueva });

export const crearPerfilRoutes = ({ perfilService }) => {
  const router = Router();
  router.get("/", async (req, res) => res.json(await perfilService.obtener(req.usuario.id)));
  router.patch("/", validate(actualizar), async (req, res) => res.json(await perfilService.actualizar(req.usuario.id, req.datos.body)));
  router.put("/password", validate(cambiarPassword), async (req, res) => {
    await perfilService.cambiarPassword(req.usuario.id, req.datos.body);
    res.status(204).end();
  });
  return router;
};
