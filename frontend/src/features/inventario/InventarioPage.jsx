import { useState } from "react";
import { inventarioApi } from "./inventarioApi.js";
import { MovimientoForm } from "./MovimientoForm.jsx";
import { useCarga } from "../../shared/hooks/useCarga.js";
import { Encabezado } from "../../shared/ui/Encabezado.jsx";
import { Campo } from "../../shared/ui/Campo.jsx";
import { Cargando } from "../../shared/ui/Cargando.jsx";
import { Insignia } from "../../shared/ui/Insignia.jsx";
import { Paginacion } from "../../shared/ui/Paginacion.jsx";
import { Vacio } from "../../shared/ui/Vacio.jsx";
import { formatoFechaHora, nombreCompleto, porcentaje } from "../../shared/utils/formato.js";

const TONO = { ENTRADA: "exito", SALIDA: "error", AJUSTE: "alerta" };
const MOTIVO = { COMPRA: "Compra", DEVOLUCION_VENTA: "Devolución", VENTA: "Venta", MERMA: "Merma", CONTEO: "Conteo" };

export default function InventarioPage() {
  const [filtros, setFiltros] = useState({ tipo: "", pagina: 1 });
  const { datos, cargando, error, recargar } = useCarga(() => inventarioApi.movimientos(filtros), [filtros.tipo, filtros.pagina]);

  return (
    <>
      <Encabezado titulo="Inventario" descripcion="Kardex: cada cambio de stock queda registrado con su responsable." />
      <div className="columnas">
        <MovimientoForm onRegistrado={recargar} />
        <section className="panel">
          <div className="barra-filtros">
            <h2>Movimientos</h2>
            <Campo etiqueta="Tipo" tipo="select" value={filtros.tipo} onChange={(e) => setFiltros({ tipo: e.target.value, pagina: 1 })}>
              <option value="">Todos</option><option value="ENTRADA">Entradas</option><option value="SALIDA">Salidas</option><option value="AJUSTE">Ajustes</option>
            </Campo>
          </div>
          {cargando && <Cargando />}
          {error && <p className="alerta alerta--error">{error}</p>}
          {datos && (datos.items.length === 0 ? <Vacio>Aún no hay movimientos.</Vacio> : (
            <>
              <div className="tabla-contenedor">
                <table className="tabla">
                  <thead><tr><th>Fecha</th><th>Producto</th><th>Tipo</th><th className="num">Cant.</th><th className="num">Stock</th><th>Responsable</th></tr></thead>
                  <tbody>
                    {datos.items.map((m) => (
                      <tr key={m.id}>
                        <td>{formatoFechaHora(m.creadoEn)}</td>
                        <td><strong>{m.producto.nombre}</strong><br /><small className="texto-2">{m.nota ?? m.producto.sku}</small></td>
                        <td><Insignia tono={TONO[m.tipo]}>{MOTIVO[m.motivo]}</Insignia></td>
                        <td className="num">{m.cantidad > 0 ? `+${m.cantidad}` : m.cantidad}</td>
                        <td className="num">{m.stockAnterior} → {m.stockNuevo}</td>
                        <td>
                          {nombreCompleto(m.usuario)}
                          {m.verificacion && <><br /><small className="texto-2">Rostro {porcentaje(m.verificacion.similitud)}</small></>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Paginacion {...datos} onCambio={(pagina) => setFiltros({ ...filtros, pagina })} />
            </>
          ))}
        </section>
      </div>
    </>
  );
}
