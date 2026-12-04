import { Suspense } from "react";
import { NavLink, Outlet } from "react-router";
import { MODULOS } from "../../app/modulos.js";
import { NOMBRE_TIENDA } from "../../app/config.js";
import { useAuth } from "../../features/auth/AuthContext.jsx";
import { AccionSensibleProvider } from "../../features/acciones/AccionSensibleContext.jsx";
import { Avatar } from "../ui/Avatar.jsx";
import { Cargando } from "../ui/Cargando.jsx";

export function AppLayout() {
  const { usuario, tieneModulo, cerrarSesion } = useAuth();
  const visibles = MODULOS.filter((m) => tieneModulo(m.clave));

  return (
    <AccionSensibleProvider>
      <div className="app">
        <aside className="barra">
          <div className="barra__marca">
            <img src="/images/Logo.jpeg" alt="" />
            <span>{NOMBRE_TIENDA}</span>
          </div>
          <nav className="barra__nav">
            {visibles.map((m) => (
              <NavLink key={m.clave} to={m.ruta} end={m.ruta === "/"}>{m.etiqueta}</NavLink>
            ))}
          </nav>
          <div className="barra__usuario">
            <NavLink to="/perfil" className="barra__perfil" title="Mi perfil">
              <Avatar usuario={usuario} tamano={36} />
              <span><strong>{usuario.nombres}</strong><small>{usuario.rol.nombre}</small></span>
            </NavLink>
            <button type="button" className="enlace" onClick={cerrarSesion}>Salir</button>
          </div>
        </aside>
        <main className="contenido">
          <Suspense fallback={<Cargando />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </AccionSensibleProvider>
  );
}
