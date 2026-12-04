// Única fuente de configuración. Falla al arrancar si falta algo obligatorio.
const REQUERIDAS = ["DATABASE_URL_POOLED", "JWT_SECRET", "FACE_ENCRYPTION_KEY"];

for (const nombre of REQUERIDAS) {
  if (!process.env[nombre]) throw new Error(`Falta la variable de entorno ${nombre}`);
}

export const env = Object.freeze({
  esProduccion: process.env.NODE_ENV === "production",
  puerto: Number(process.env.PORT ?? 3000),
  jwtSecret: process.env.JWT_SECRET,
  faceEncryptionKey: process.env.FACE_ENCRYPTION_KEY,
  usarVercelBlob: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
  sesionMinutos: 8 * 60,
  preSesionMinutos: 10,
});
