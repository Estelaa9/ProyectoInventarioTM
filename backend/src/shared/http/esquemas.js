import { z } from "zod";

// Esquemas reutilizables entre módulos.
export const idParam = z.object({ id: z.coerce.number().int().positive() });
export const texto = (min, max) => z.string().trim().min(min, `Mínimo ${min} caracteres.`).max(max, `Máximo ${max} caracteres.`);
export const textoOpcional = (max) => z.string().trim().max(max).transform((v) => v || null).nullish();
export const email = z.string().trim().toLowerCase().email("Correo inválido.");
export const dinero = z.coerce.number().min(0, "No puede ser negativo.").max(999999.99).multipleOf(0.01, "Máximo 2 decimales.");
export const imagenDataUrl = z.string().startsWith("data:image/", "Imagen inválida.").nullish();
export const embedding = z.array(z.number().finite()).length(128);
export const passwordNueva = z.string().min(8, "Mínimo 8 caracteres.").max(72)
  .regex(/[A-Za-z]/, "Debe tener al menos una letra.").regex(/\d/, "Debe tener al menos un número.");
