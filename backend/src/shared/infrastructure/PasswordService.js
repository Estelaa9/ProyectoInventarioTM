import crypto from "node:crypto";
import bcrypt from "bcryptjs";

const ALFABETO = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789"; // sin 0/O/1/l/I

export class PasswordService {
  hash(password) {
    return bcrypt.hash(password, 10);
  }

  comparar(password, hash) {
    return bcrypt.compare(password, hash);
  }

  /** Contraseña aleatoria legible de 12 caracteres (para cuentas creadas por el admin). */
  generar(longitud = 12) {
    const bytes = crypto.randomBytes(longitud);
    return Array.from(bytes, (b) => ALFABETO[b % ALFABETO.length]).join("");
  }
}
