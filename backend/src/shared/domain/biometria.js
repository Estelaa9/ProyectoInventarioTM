// Reglas puras de comparación facial (sin BD ni HTTP): fáciles de probar.
export const DIM_EMBEDDING = 128;

/**
 * Similitud (%) entre dos embeddings de face-api a partir de su distancia euclídea d:
 * similitud = 100 · (1 − d² / 1,25), recortada a 0–100.
 * d = 0,25 → 95 % · d = 0,40 → 87 % · d = 0,50 → 80 % · d = 0,61 → 70 %.
 * (face-api considera «misma persona» con d < 0,6; 80 % equivale a d = 0,5.)
 */
export function similitud(a, b) {
  let d2 = 0;
  for (let i = 0; i < a.length; i++) d2 += (a[i] - b[i]) ** 2;
  return Math.max(0, Math.min(100, 100 * (1 - d2 / 1.25)));
}

/** Para cada fotograma toma la mejor similitud contra las muestras y promedia. */
export function comparar(fotogramas, muestras) {
  const porFotograma = fotogramas.map((f) => Math.max(...muestras.map((m) => similitud(f, m))));
  const promedio = porFotograma.reduce((s, x) => s + x, 0) / porFotograma.length;
  return { similitud: redondear(promedio), porFotograma: porFotograma.map(redondear) };
}

const redondear = (x) => Math.round(x * 10) / 10;
