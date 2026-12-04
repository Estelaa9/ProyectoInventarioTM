import { useState } from "react";
import { usuariosApi } from "./usuariosApi.js";
import { UsuarioFormModal } from "./UsuarioFormModal.jsx";
import { CredencialesModal } from "./CredencialesModal.jsx";
import { ACCIONES } from "../acciones/acciones.js";
import { useEjecutarProtegido } from "../acciones/AccionSensibleContext.jsx";
import { useAuth } from "../auth/AuthContext.jsx";
import { useCarga } from "../../shared/hooks/useCarga.js";
import { Avatar } from "../../shared/ui/Avatar.jsx";
import { Boton } from "../../shared/ui/Boton.jsx";
import { Cargando } from "../../shared/ui/Cargando.jsx";
import { Insignia } from "../../shared/ui/Insignia.jsx";
import { useToast } from "../../shared/ui/Toasts.jsx";
import { formatoFecha } from "../../shared/utils/formato.js";

export function UsuariosPanel({ roles }) {
  const { usuario: yo } = useAuth();
  const { datos: usuarios, cargando, error, recargar } = useCarga(() => usuariosApi.listar());
  const [editando, setEditando] = useState(null);
  const [credenciales, setCredenciales] = useState(null);
  const ejecutar = useEjecutarProtegido();
  const toast = useToast();
  const avisarError = { onError: (e) => toast(e.message, "error") };

  const restablecerPassword = (u) => ejecutar(ACCIONES.USUARIO_RESTABLECER, `Nueva contraseña para ${u.nombres}`, async (token) => {
    setCredenciales(await usuariosApi.restablecerPassword(u.id, token));
  }, avisarError);

  const restablecerRostro = (u) => ejecutar(ACCIONES.USUARIO_RESTABLECER, `Restablecer rostro de ${u.nombres}`, async (token) => {
    await usuariosApi.restablecerRostro(u.id, token);
    toast("Rostro eliminado: lo registrará en su próximo ingreso");
    recargar();
  }, avisarError);

  async function desbloquear(u) {
    try {
      await usuariosApi.desbloquear(u.id);
      toast("Usuario desbloqueado");
      recargar();
    } catch (e) {
      toast(e.message, "error");
    }
  }

  return (
    <section className="panel">
      <div className="barra-filtros">
        <p className="texto-2">Cuentas de los empleados. El correo es su usuario de acceso.</p>
        <Boton onClick={() => setEditando({})}>Nuevo empleado</Boton>
      </div>
      {cargando && <Cargando />}
      {error && <p className="alerta alerta--error">{error}</p>}
      {usuarios && (
        <div className="tabla-contenedor">
          <table className="tabla">
            <thead><tr><th>Usuario</th><th>Rol</th><th>Rostro</th><th>Estado</th><th /></tr></thead>
            <tbody>
              {usuarios.map((u) => (
                <tr key={u.id}>
                  <td>
                    <div className="usuario-celda">
                      <Avatar usuario={u} tamano={36} />
                      <span><strong>{u.nombreCompleto}</strong><br /><small className="texto-2">{u.email}</small></span>
                    </div>
                  </td>
                  <td>{u.rol.nombre}</td>
                  <td>
                    {u.rostro ? (
                      <div className="usuario-celda">
                        {u.rostro.fotoUrl && <img className="avatar" src={u.rostro.fotoUrl} alt="Foto de registro" style={{ width: 36, height: 36 }} />}
                        <small className="texto-2">Registrado<br />{formatoFecha(u.rostro.registradoEn)}</small>
                      </div>
                    ) : <Insignia tono="alerta">Pendiente</Insignia>}
                  </td>
                  <td>
                    {u.bloqueadoHasta ? <Insignia tono="error">Bloqueado</Insignia>
                      : u.activo ? <Insignia tono="exito">Activo</Insignia> : <Insignia tono="apagado">Inactivo</Insignia>}
                    {u.debeCambiarPassword && <><br /><small className="texto-2">Contraseña temporal</small></>}
                  </td>
                  <td className="tabla__acciones">
                    <button type="button" className="enlace" onClick={() => setEditando(u)}>Editar</button>
                    {u.id !== yo.id && <button type="button" className="enlace" onClick={() => restablecerPassword(u)}>Contraseña</button>}
                    {u.rostro && <button type="button" className="enlace" onClick={() => restablecerRostro(u)}>Rostro</button>}
                    {u.bloqueadoHasta && <button type="button" className="enlace" onClick={() => desbloquear(u)}>Desbloquear</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {editando && (
        <UsuarioFormModal usuario={editando} roles={roles} esUnoMismo={editando.id === yo.id} onCerrar={() => setEditando(null)}
          onGuardado={(r) => {
            setEditando(null);
            if (r.credenciales) setCredenciales(r.credenciales); else toast("Usuario actualizado");
            recargar();
          }} />
      )}
      {credenciales && <CredencialesModal credenciales={credenciales} onCerrar={() => setCredenciales(null)} />}
    </section>
  );
}
