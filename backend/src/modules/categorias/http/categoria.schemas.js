import { z } from "zod";

export const idParam = z.object({ id: z.coerce.number().int().positive() });

export const crearCategoria = z.object({
  nombre: z.string().trim().min(2, "Mínimo 2 caracteres.").max(60),
});

export const actualizarCategoria = crearCategoria
  .extend({ activo: z.boolean() })
  .partial()
  .refine((d) => Object.keys(d).length > 0, "No hay cambios.");

export const listarQuery = z.object({
  inactivas: z.enum(["true", "false"]).optional().transform((v) => v === "true"),
});
