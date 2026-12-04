import crypto from "node:crypto";

/** Cifra/descifra los embeddings faciales con AES-256-GCM (dato biométrico). */
export class FaceCipher {
  constructor({ claveBase64 }) {
    this.clave = Buffer.from(claveBase64, "base64");
    if (this.clave.length !== 32) throw new Error("FACE_ENCRYPTION_KEY debe ser de 32 bytes en base64");
  }

  cifrar(datos) {
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv("aes-256-gcm", this.clave, iv);
    const cuerpo = Buffer.concat([cipher.update(JSON.stringify(datos), "utf8"), cipher.final()]);
    return [iv, cipher.getAuthTag(), cuerpo].map((b) => b.toString("base64")).join(".");
  }

  descifrar(texto) {
    const [iv, tag, cuerpo] = texto.split(".").map((p) => Buffer.from(p, "base64"));
    const decipher = crypto.createDecipheriv("aes-256-gcm", this.clave, iv);
    decipher.setAuthTag(tag);
    return JSON.parse(Buffer.concat([decipher.update(cuerpo), decipher.final()]).toString("utf8"));
  }
}
