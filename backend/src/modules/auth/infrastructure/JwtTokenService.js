import jwt from "jsonwebtoken";

/**
 * Firma y verifica tokens. Única clase que conoce jsonwebtoken.
 * `tipo` evita que un token de un uso (p. ej. pre-sesión) sirva para otro.
 */
export class JwtTokenService {
  constructor({ secreto }) {
    this.secreto = secreto;
  }

  firmar(tipo, datos, minutos) {
    return jwt.sign({ ...datos, tipo }, this.secreto, { expiresIn: minutos * 60 });
  }

  /** Devuelve el payload o null si es inválido, expiró o es de otro tipo. */
  verificar(token, tipo) {
    if (!token) return null;
    try {
      const payload = jwt.verify(token, this.secreto);
      return payload.tipo === tipo ? payload : null;
    } catch {
      return null;
    }
  }
}
