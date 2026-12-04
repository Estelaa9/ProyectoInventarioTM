import { useRef, useState } from "react";
import { comprimirImagen } from "../utils/imagen.js";

/** Selector de imagen con vista previa. valor: URL actual o data URL nuevo; null = sin imagen. */
export function CampoImagen({ etiqueta = "Imagen", valor, onCambio, redonda = false }) {
  const input = useRef(null);
  const [error, setError] = useState("");

  async function elegir(e) {
    const archivo = e.target.files?.[0];
    e.target.value = "";
    if (!archivo) return;
    try {
      setError("");
      onCambio(await comprimirImagen(archivo));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="campo">
      <label>{etiqueta}</label>
      <div className="campo-imagen">
        <div className={`campo-imagen__vista ${redonda ? "redonda" : ""}`}>
          {valor ? <img src={valor} alt="" /> : <span className="texto-2">Sin imagen</span>}
        </div>
        <div className="pila pila--chica">
          <button type="button" className="boton boton--secundario boton--chico" onClick={() => input.current.click()}>
            {valor ? "Cambiar" : "Subir imagen"}
          </button>
          {valor && <button type="button" className="enlace" onClick={() => onCambio(null)}>Quitar</button>}
        </div>
        <input ref={input} type="file" accept="image/*" hidden onChange={elegir} />
      </div>
      {error && <small className="campo__error">{error}</small>}
    </div>
  );
}
