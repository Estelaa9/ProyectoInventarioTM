import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { ValidationError } from "../errors/AppError.js";

const TIPOS = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const MAX_BYTES = 1.5 * 1024 * 1024;

/** Convierte un data URL (data:image/jpeg;base64,...) en { buffer, tipo, extension }. */
function decodificar(dataUrl) {
  const m = /^data:(image\/[a-z]+);base64,(.+)$/.exec(dataUrl ?? "");
  if (!m || !TIPOS[m[1]]) throw new ValidationError("La imagen debe ser JPG, PNG o WEBP.");
  const buffer = Buffer.from(m[2], "base64");
  if (buffer.length > MAX_BYTES) throw new ValidationError("La imagen no puede superar 1,5 MB.");
  return { buffer, tipo: m[1], extension: TIPOS[m[1]] };
}

const nombreUnico = (carpeta, ext) => `${carpeta}/${crypto.randomUUID()}.${ext}`;

/** Producción: Vercel Blob (Vercel no guarda archivos en disco). */
export class VercelBlobStorage {
  async guardar(dataUrl, carpeta) {
    const { put } = await import("@vercel/blob");
    const { buffer, tipo, extension } = decodificar(dataUrl);
    const blob = await put(nombreUnico(carpeta, extension), buffer, { access: "public", contentType: tipo });
    return blob.url;
  }
}

/** Desarrollo: carpeta backend/uploads, servida en /uploads. */
export class LocalImageStorage {
  constructor({ directorio }) {
    this.directorio = directorio;
  }

  async guardar(dataUrl, carpeta) {
    const { buffer, extension } = decodificar(dataUrl);
    const relativo = nombreUnico(carpeta, extension);
    const destino = path.join(this.directorio, relativo);
    await fs.mkdir(path.dirname(destino), { recursive: true });
    await fs.writeFile(destino, buffer);
    return `/uploads/${relativo}`;
  }
}
