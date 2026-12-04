/** Guarda el rostro de un usuario: embeddings cifrados + foto de registro. */
export class RegistroRostroService {
  constructor({ rostroRepository, faceCipher, imageStorage }) {
    this.rostros = rostroRepository;
    this.cipher = faceCipher;
    this.imagenes = imageStorage;
  }

  async registrar({ usuarioId, muestras, foto, registradoPorId }) {
    const fotoUrl = foto ? await this.imagenes.guardar(foto, "rostros") : null;
    await this.rostros.guardar({
      usuarioId,
      embeddingsCifrados: this.cipher.cifrar(muestras),
      muestras: muestras.length,
      fotoUrl,
      registradoPorId,
    });
  }
}
