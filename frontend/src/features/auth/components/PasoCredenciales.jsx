import { useState } from "react";
import { Boton } from "../../../shared/ui/Boton.jsx";
import { Campo } from "../../../shared/ui/Campo.jsx";
import { authApi } from "../authApi.js";

export function PasoCredenciales({ onAvanzar }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function enviar(e) {
    e.preventDefault();
    setError("");
    setEnviando(true);
    try {
      await authApi.login(email.trim(), password);
      await onAvanzar();
    } catch (err) {
      setError(err.message);
      setEnviando(false);
    }
  }

  return (
    <form className="pila" onSubmit={enviar}>
      <Campo etiqueta="Correo" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required autoFocus />
      <Campo etiqueta="Contraseña" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
      {error && <p className="alerta alerta--error">{error}</p>}
      <Boton type="submit" cargando={enviando}>Continuar</Boton>
    </form>
  );
}
