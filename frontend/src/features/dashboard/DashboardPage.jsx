import { Link } from "react-router";
import { http } from "../../shared/api/httpClient.js";
import { useAuth } from "../auth/AuthContext.jsx";
import { useCarga } from "../../shared/hooks/useCarga.js";
import { Encabezado } from "../../shared/ui/Encabezado.jsx";
import { Cargando } from "../../shared/ui/Cargando.jsx";
import { Barras } from "../../shared/ui/Barras.jsx";
import { Insignia } from "../../shared/ui/Insignia.jsx";
import { moneda, porcentaje } from "../../shared/utils/formato.js";

/** Cada sección aparece solo si el rol tiene el módulo correspondiente (lo decide el backend). */
export default function DashboardPage() {
  const { usuario } = useAuth();
  const { datos, cargando, error } = useCarga(() => http.get("/dashboard"));

  return (
    <>
      <Encabezado titulo={`Hola, ${usuario.nombres.split(" ")[0]}`} descripcion={`${usuario.rol.nombre} · resumen del día`} />
      {cargando && <Cargando />}
      {error && <p className="alerta alerta--error">{error}</p>}
      {datos?.ventas && <SeccionVentas v={datos.ventas} />}
      {datos?.inventario && <SeccionInventario i={datos.inventario} />}
      {datos?.ia && <SeccionIA ia={datos.ia} />}
    </>
  );
}

const Tarjeta = ({ titulo, valor, nota }) => (
  <article className="tarjeta"><span className="texto-2">{titulo}</span><strong>{valor}</strong>{nota && <small className="texto-2">{nota}</small>}</article>
);

function SeccionVentas({ v }) {
  const semana = v.semana.reduce((s, d) => s + d.total, 0);
  return (
    <section className="pila">
      <h2>{v.soloPropias ? "Tus ventas" : "Ventas"}</h2>
      <div className="tarjetas">
        <Tarjeta titulo="Vendido hoy" valor={moneda(v.hoy.total)} nota={`${v.hoy.cantidad} venta(s)`} />
        <Tarjeta titulo="Últimos 7 días" valor={moneda(semana)} />
      </div>
      <section className="panel">
        <Barras datos={v.semana.map((d) => ({ etiqueta: d.dia.slice(5), valores: [d.total] }))} formato={(n) => `S/ ${Math.round(n)}`} />
      </section>
    </section>
  );
}

function SeccionInventario({ i }) {
  return (
    <section className="pila">
      <h2>Inventario</h2>
      <div className="tarjetas">
        <Tarjeta titulo="Productos activos" valor={i.productos} />
        <Tarjeta titulo="Valor del inventario" valor={moneda(i.valorInventario)} nota="a precio de costo" />
        <Tarjeta titulo="Con stock bajo" valor={i.conStockBajo} nota={`${i.agotados} agotado(s)`} />
        <Tarjeta titulo="Movimientos hoy" valor={i.movimientosHoy} nota="entradas, mermas y ajustes" />
      </div>
      {i.stockBajo.length > 0 && (
        <section className="panel">
          <h3>Reponer pronto</h3>
          <ul className="lista-simple">
            {i.stockBajo.map((p) => (
              <li key={p.id}>
                <span>{p.nombre} <small className="texto-2">{p.sku}</small></span>
                <Insignia tono={p.stock === 0 ? "error" : "alerta"}>{p.stock} / mín. {p.stockMinimo}</Insignia>
              </li>
            ))}
          </ul>
        </section>
      )}
    </section>
  );
}

function SeccionIA({ ia }) {
  return (
    <section className="pila">
      <h2>Reconocimiento facial <small className="texto-2">últimos 30 días</small></h2>
      <div className="tarjetas">
        <Tarjeta titulo="Verificaciones" valor={ia.total} />
        <Tarjeta titulo="Tasa de aprobación" valor={porcentaje(ia.total ? (ia.aprobadas / ia.total) * 100 : 0)} />
        <Tarjeta titulo="Similitud media" valor={porcentaje(ia.similitudAprobadas)} nota="en intentos aprobados" />
        <Tarjeta titulo="Tiempo promedio" valor={`${(ia.tiempoPromedioMs / 1000).toFixed(1)} s`} />
      </div>
      <Link to="/verificaciones" className="enlace">Ver detalle de verificaciones</Link>
    </section>
  );
}
