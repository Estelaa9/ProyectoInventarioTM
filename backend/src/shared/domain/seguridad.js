// Parámetros de seguridad del acceso.
export const SEGURIDAD = Object.freeze({
  maxIntentos: 3,          // intentos fallidos antes de bloquear
  bloqueoMinutos: 5,
  muestrasRegistro: 5,     // capturas al registrar un rostro
  minFotogramas: 5,        // fotogramas mínimos al verificar
  maxFotogramas: 30,
  verificacionAccionMinutos: 2, // vigencia del permiso de una acción sensible
  umbralPorDefecto: 80,
});
