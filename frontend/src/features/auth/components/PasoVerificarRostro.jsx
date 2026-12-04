import { useState } from "react";
import { VerificacionFacial } from "../../../lib/face/VerificacionFacial.jsx";
import { ResultadoVerificacion } from "../../../lib/face/ResultadoVerificacion.jsx";
import { authApi } from "../authApi.js";

export function PasoVerificarRostro({ config, onAvanzar }) {
  const [resultado, setResultado] = useState(null);

  async function verificar(captura) {
    const r = await authApi.verificarRostro(captura);
    setResultado(r);
    if (r.aprobado) setTimeout(onAvanzar, 1200);
    if (r.bloqueado) setTimeout(onAvanzar, 3500);
  }

  return (
    <div className="pila">
      {!resultado?.bloqueado && !resultado?.aprobado && (
        <VerificacionFacial fotogramas={config?.minFotogramas ?? 5} onCaptura={verificar}
          textoBoton={resultado ? "Intentar de nuevo" : "Verificar rostro"} />
      )}
      {resultado && <ResultadoVerificacion r={resultado} />}
      {resultado && !resultado.aprobado && !resultado.bloqueado && (
        <p className="texto-2">Te quedan {resultado.intentosRestantes} intento(s) antes de un bloqueo temporal.</p>
      )}
      {resultado?.bloqueado && (
        <p className="alerta alerta--error">Cuenta bloqueada por {resultado.bloqueoMinutos} minutos por intentos fallidos.</p>
      )}
    </div>
  );
}
