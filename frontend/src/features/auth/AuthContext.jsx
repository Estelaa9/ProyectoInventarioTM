import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { authApi } from "./authApi.js";
import { httpEventos } from "../../shared/api/httpClient.js";

const AuthContext = createContext(null);

/**
 * Estado de acceso tal como lo informa el servidor (/auth/sesion):
 * usuario con sesión, login pendiente (etapa) o si falta el registro inicial.
 */
export function AuthProvider({ children }) {
  const [estado, setEstado] = useState({ cargando: true, usuario: null, pendiente: null, requiereRegistroInicial: false, config: null, error: "" });

  const refrescar = useCallback(async () => {
    try {
      const s = await authApi.sesion();
      setEstado({ cargando: false, error: "", ...s });
    } catch (e) {
      setEstado((x) => ({ ...x, cargando: false, usuario: null, error: e.message }));
    }
  }, []);

  useEffect(() => { refrescar(); }, [refrescar]);

  useEffect(() => {
    const alExpirar = () => refrescar();
    httpEventos.addEventListener("no-autorizado", alExpirar);
    return () => httpEventos.removeEventListener("no-autorizado", alExpirar);
  }, [refrescar]);

  const valor = useMemo(() => ({
    ...estado,
    refrescar,
    tieneModulo: (clave) => Boolean(estado.usuario?.modulos?.includes(clave)),
    actualizarUsuario: (datos) => setEstado((x) => ({ ...x, usuario: { ...x.usuario, ...datos } })),
    cerrarSesion: async () => {
      await authApi.logout().catch(() => {});
      await refrescar();
    },
  }), [estado, refrescar]);

  return <AuthContext value={valor}>{children}</AuthContext>;
}

export function useAuth() {
  const contexto = useContext(AuthContext);
  if (!contexto) throw new Error("useAuth debe usarse dentro de <AuthProvider>");
  return contexto;
}
