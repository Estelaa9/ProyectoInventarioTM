import { comparar } from "../../../shared/domain/biometria.js";
import { ConflictError } from "../../../shared/errors/AppError.js";

/**
 * Compara fotogramas contra rostros guardados y registra cada intento con sus métricas.
 * - verificar:  1:1, contra el rostro de un usuario conocido (acciones sensibles).
 * - identificar: 1:N, busca a quién pertenece el rostro (ingreso solo con el rostro).
 */
export class VerificadorFacial {
  constructor({ rostroRepository, verificacionRepository, configuracionService, faceCipher }) {
    this.rostros = rostroRepository;
    this.verificaciones = verificacionRepository;
    this.config = configuracionService;
    this.cipher = faceCipher;
  }

  async verificar({ usuarioId, fotogramas, calidad, tiempoMs, tipo, accion = null }) {
    const inicio = performance.now();
    const rostro = await this.rostros.obtener(usuarioId);
    if (!rostro) throw new ConflictError("No tienes un rostro registrado.");
    const comparacion = comparar(fotogramas, this.cipher.descifrar(rostro.embeddingsCifrados));
    return this.#registrar({ usuarioId, comparacion, fotogramas, calidad, tipo, accion, inicio, tiempoMs });
  }

  /** Devuelve el usuario más parecido; se aprueba solo si supera el umbral. */
  async identificar({ fotogramas, calidad, tiempoMs }) {
    const inicio = performance.now();
    let mejor = null;
    for (const r of await this.rostros.listarActivos()) {
      const comparacion = comparar(fotogramas, this.cipher.descifrar(r.embeddingsCifrados));
      if (!mejor || comparacion.similitud > mejor.comparacion.similitud) mejor = { usuarioId: r.usuarioId, comparacion };
    }
    if (!mejor) throw new ConflictError("Aún no hay rostros registrados. Ingresa con tu correo y contraseña.");
    return this.#registrar({ ...mejor, fotogramas, calidad, tipo: "LOGIN", accion: null, inicio, tiempoMs, rechazo: "Rostro no reconocido" });
  }

  async #registrar({ usuarioId, comparacion, fotogramas, calidad, tipo, accion, inicio, tiempoMs, rechazo = "Similitud por debajo del umbral" }) {
    const umbral = await this.config.umbral();
    const { similitud, porFotograma } = comparacion;
    const aprobado = similitud >= umbral;
    const tiempoTotal = tiempoMs + Math.round(performance.now() - inicio);
    const registro = await this.verificaciones.crear({
      usuarioId, tipo, accion, aprobado, similitud, umbral, calidad, intento: 1,
      tiempoMs: tiempoTotal, fotogramas: fotogramas.length, porFotograma,
      detalle: aprobado ? "Rostro verificado" : rechazo,
    });
    return {
      verificacionId: registro.id, usuarioId, aprobado, similitud, umbral, calidad,
      tiempoMs: tiempoTotal, fotogramas: fotogramas.length, porFotograma,
    };
  }
}
