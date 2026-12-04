import { z } from "zod";
import { SEGURIDAD } from "../../../shared/domain/seguridad.js";
import { LISTA_ACCIONES } from "../../../shared/domain/acciones.js";
import { email, embedding, passwordNueva, texto, imagenDataUrl } from "../../../shared/http/esquemas.js";

export const login = z.object({ email, password: z.string().min(1, "Ingresa tu contraseña.") });

export const registroInicial = z.object({
  nombres: texto(2, 60), apellidos: texto(2, 60), email, password: passwordNueva,
});

const capturaFacial = {
  fotogramas: z.array(embedding).min(SEGURIDAD.minFotogramas).max(SEGURIDAD.maxFotogramas),
  calidad: z.number().min(0).max(100),
  tiempoMs: z.number().int().min(0).max(120_000),
};

export const verificarRostro = z.object(capturaFacial);
export const verificarAccion = z.object({ ...capturaFacial, accion: z.enum(LISTA_ACCIONES) });

export const registrarRostro = z.object({
  muestras: z.array(embedding).length(SEGURIDAD.muestrasRegistro),
  foto: imagenDataUrl,
});

export const cambiarPassword = z.object({ nueva: passwordNueva });
