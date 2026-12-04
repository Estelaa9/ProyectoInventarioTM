export function Cargando({ pantallaCompleta = false }) {
  return <div className={pantallaCompleta ? "cargando cargando--pantalla" : "cargando"} role="status">Cargando…</div>;
}
