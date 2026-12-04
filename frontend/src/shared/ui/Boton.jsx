export function Boton({ variante = "primario", chico = false, cargando = false, disabled, children, className = "", ...props }) {
  return (
    <button
      type="button"
      className={`boton boton--${variante} ${chico ? "boton--chico" : ""} ${className}`}
      disabled={disabled || cargando}
      {...props}
    >
      {cargando ? "Procesando…" : children}
    </button>
  );
}
