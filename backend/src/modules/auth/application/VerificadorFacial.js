import { comparar } from "../../../shared/domain/biometria.js";
import { ConflictError } from "../../../shared/errors/AppError.js";

/**
 * Compara fotogramas contra el rostro guardado del usuario y registra el
 * intento con sus métricas. Lo usan el login y las acciones sensibles.
 */
export class VerificadorFacial {
  constructor({ rostroRepository, verificacionRepository, configuracionService, faceCipher }) {
    this.rostros = rostroRepository;
    this.verificaciones = verificacionRepository;
    this.config = configuracionService;
    this.cipher = faceCipher;
  }

  async verificar({ usuarioId, fotogramas, calidad, tiempoMs, tipo, accion = null, intento = 1 }) {
    const inicio = performance.now();
    const rostro = await this.rostros.obtener(usuarioId);
    if (!rostro) throw new ConflictError("No tienes un rostro registrado.");

    const umbral = await this.config.umbral();
    const { similitud, porFotograma } = comparar(fotogramas, this.cipher.descifrar(rostro.embeddingsCifrados));
    const aprobado = similitud >= umbral;
    const tiempoTotal = tiempoMs + Math.round(performance.now() - inicio);

    const registro = await this.verificaciones.crear({
      usuarioId, tipo, accion, aprobado, similitud, umbral, calidad, intento,
      tiempoMs: tiempoTotal,
      fotogramas: fotogramas.length,
      porFotograma,
      detalle: aprobado ? "Rostro verificado" : "Similitud por debajo del umbral",
    });

    return {
      verificacionId: registro.id, aprobado, similitud, umbral, calidad, intento,
      tiempoMs: tiempoTotal, fotogramas: fotogramas.length, porFotograma,
    };
  }
}
