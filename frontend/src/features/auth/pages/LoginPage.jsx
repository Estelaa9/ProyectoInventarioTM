import { Navigate } from "react-router";
import { useAuth } from "../AuthContext.jsx";
import { authApi } from "../authApi.js";
import { PasoCredenciales } from "../components/PasoCredenciales.jsx";
import { PasoRegistroInicial } from "../components/PasoRegistroInicial.jsx";
import { PasoRegistrarRostro } from "../components/PasoRegistrarRostro.jsx";
import { PasoVerificarRostro } from "../components/PasoVerificarRostro.jsx";
import { PasoCambiarPassword } from "../components/PasoCambiarPassword.jsx";
import { Cargando } from "../../../shared/ui/Cargando.jsx";
import { NOMBRE_TIENDA } from "../../../app/config.js";

const PASOS = {
  "registro-inicial": { titulo: "Bienvenido", texto: "Crea la cuenta de administrador para empezar.", Componente: PasoRegistroInicial },
  credenciales: { titulo: "Iniciar sesión", texto: "Ingresa tu correo y contraseña.", Componente: PasoCredenciales },
  "registrar-rostro": { titulo: "Registra tu rostro", texto: "Es obligatorio en tu primer ingreso. Sigue las 5 indicaciones.", Componente: PasoRegistrarRostro },
  "verificar-rostro": { titulo: "Verifica tu identidad", texto: "Mira a la cámara para confirmar que eres tú.", Componente: PasoVerificarRostro },
  "cambiar-password": { titulo: "Crea tu contraseña", texto: "Reemplaza la contraseña temporal que te entregaron.", Componente: PasoCambiarPassword },
};

/** El paso visible lo decide el servidor (/auth/sesion): la página solo lo refleja. */
export function LoginPage() {
  const { cargando, usuario, pendiente, requiereRegistroInicial, config, refrescar } = useAuth();

  if (cargando) return <Cargando pantallaCompleta />;
  if (usuario) return <Navigate to="/" replace />;

  const clave = requiereRegistroInicial ? "registro-inicial" : pendiente?.etapa ?? "credenciales";
  const { titulo, texto, Componente } = PASOS[clave];
  const conCamara = clave === "registrar-rostro" || clave === "verificar-rostro";

  async function cancelar() {
    await authApi.cancelar().catch(() => {});
    await refrescar();
  }

  return (
    <main className="login">
      <aside className="login__portada" aria-hidden="true">
        <img src="/images/ChicaPortada.jpeg" alt="" />
      </aside>
      <section className="login__panel">
        <div className={`login__caja ${conCamara ? "login__caja--ancha" : ""}`}>
          <img className="login__logo" src="/images/Logo.jpeg" alt={NOMBRE_TIENDA} />
          <div>
            <h1>{titulo}</h1>
            <p className="texto-2">{pendiente ? `${pendiente.nombres}, ${texto.charAt(0).toLowerCase()}${texto.slice(1)}` : texto}</p>
          </div>
          <Componente key={clave} config={config} onAvanzar={refrescar} />
          {pendiente && <button type="button" className="enlace" onClick={cancelar}>Usar otra cuenta</button>}
        </div>
      </section>
    </main>
  );
}
