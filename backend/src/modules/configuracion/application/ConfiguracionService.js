import { SEGURIDAD } from "../../../shared/domain/seguridad.js";

const UMBRAL = "umbral_similitud";

export class ConfiguracionService {
  constructor({ configuracionRepository }) {
    this.repo = configuracionRepository;
  }

  async umbral() {
    const valor = Number(await this.repo.obtener(UMBRAL));
    return Number.isFinite(valor) && valor > 0 ? valor : SEGURIDAD.umbralPorDefecto;
  }

  async obtener() {
    return { umbral: await this.umbral() };
  }

  async actualizar({ umbral }) {
    await this.repo.guardar(UMBRAL, String(umbral));
    return this.obtener();
  }
}
