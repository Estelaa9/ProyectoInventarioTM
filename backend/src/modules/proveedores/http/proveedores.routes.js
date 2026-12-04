import { Router } from "express";
import { z } from "zod";
import { ACCIONES } from "../../../shared/domain/acciones.js";
import { validate } from "../../../shared/http/validate.js";
import { idParam, texto, textoOpcional } from "../../../shared/http/esquemas.js";
import { requireModule } from "../../../shared/http/middlewares/requireModule.js";

const listar = z.object({
  buscar: z.string().trim().max(60).optional(),
  estado: z.enum(["activos", "inactivos", "todos"]).default("activos"),
});
const datos = z.object({
  nombre: texto(2, 100),
  ruc: z.string().trim().regex(/^\d{11}$/, "El RUC debe tener 11 dígitos.").nullish().or(z.literal("").transform(() => null)),
  telefono: textoOpcional(20),
  email: z.string().trim().toLowerCase().email("Correo inválido.").nullish().or(z.literal("").transform(() => null)),
  direccion: textoOpcional(200),
});

export const crearProveedoresRoutes = ({ proveedorService, rostroAccion }) => {
  const router = Router();
  router.use(requireModule("proveedores"));
  const id = validate(idParam, "params");

  router.get("/", validate(listar, "query"), async (req, res) => res.json(await proveedorService.listar(req.datos.query)));
  router.post("/", validate(datos), async (req, res) => res.status(201).json(await proveedorService.crear(req.datos.body)));
  router.patch("/:id", id, validate(datos.partial()), async (req, res) => {
    res.json(await proveedorService.actualizar(req.datos.params.id, req.datos.body));
  });
  router.patch("/:id/estado", id, validate(z.object({ activo: z.boolean() })), rostroAccion(ACCIONES.PROVEEDOR_ESTADO), async (req, res) => {
    res.json(await proveedorService.actualizar(req.datos.params.id, { activo: req.datos.body.activo }));
  });
  return router;
};
