import { useState } from "react";
import { ventasApi } from "./ventasApi.js";
import { VentaDetalleModal } from "./VentaDetalleModal.jsx";
import { useAuth } from "../auth/AuthContext.jsx";
import { useCarga } from "../../shared/hooks/useCarga.js";
import { Campo } from "../../shared/ui/Campo.jsx";
import { Cargando } from "../../shared/ui/Cargando.jsx";
import { Insignia } from "../../shared/ui/Insignia.jsx";
import { Paginacion } from "../../shared/ui/Paginacion.jsx";
import { Vacio } from "../../shared/ui/Vacio.jsx";
import { formatoFechaHora, moneda, nombreCompleto } from "../../shared/utils/formato.js";

export function HistorialVentas() {
  const { usuario } = useAuth();
  const [filtros, setFiltros] = useState({ estado: "", pagina: 1 });
  const { datos, cargando, error, recargar } = useCarga(() => ventasApi.listar(filtros), [filtros.estado, filtros.pagina]);
  const [abierta, setAbierta] = useState(null);

  return (
    <section className="panel">
      <div className="barra-filtros">
        <p className="texto-2">{usuario.esAdmin ? "Todas las ventas de la tienda." : "Tus ventas."}</p>
        <Campo etiqueta="Estado" tipo="select" value={filtros.estado} onChange={(e) => setFiltros({ estado: e.target.value, pagina: 1 })}>
          <option value="">Todas</option><option value="COMPLETADA">Completadas</option><option value="ANULADA">Anuladas</option>
        </Campo>
      </div>
      {cargando && <Cargando />}
      {error && <p className="alerta alerta--error">{error}</p>}
      {datos && (datos.items.length === 0 ? <Vacio>Aún no hay ventas.</Vacio> : (
        <>
          <div className="tabla-contenedor">
            <table className="tabla tabla--clic">
              <thead><tr><th>#</th><th>Fecha</th>{usuario.esAdmin && <th>Vendedor</th>}<th className="num">Ítems</th><th className="num">Total</th><th>Estado</th></tr></thead>
              <tbody>
                {datos.items.map((v) => (
                  <tr key={v.id} onClick={() => setAbierta(v.id)}>
                    <td>{v.id}</td>
                    <td>{formatoFechaHora(v.creadoEn)}</td>
                    {usuario.esAdmin && <td>{nombreCompleto(v.vendedor)}</td>}
                    <td className="num">{v._count.detalles}</td>
                    <td className="num">{moneda(v.total)}</td>
                    <td><Insignia tono={v.estado === "ANULADA" ? "error" : "exito"}>{v.estado === "ANULADA" ? "Anulada" : "Completada"}</Insignia></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Paginacion {...datos} onCambio={(pagina) => setFiltros({ ...filtros, pagina })} />
        </>
      ))}
      {abierta && <VentaDetalleModal ventaId={abierta} puedeAnular={usuario.esAdmin} onCerrar={() => setAbierta(null)} onAnulada={recargar} />}
    </section>
  );
}
