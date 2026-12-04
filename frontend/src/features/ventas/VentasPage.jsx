import { useState } from "react";
import { NuevaVenta } from "./NuevaVenta.jsx";
import { HistorialVentas } from "./HistorialVentas.jsx";
import { Encabezado } from "../../shared/ui/Encabezado.jsx";
import { Pestanas } from "../../shared/ui/Pestanas.jsx";

export default function VentasPage() {
  const [pestana, setPestana] = useState("nueva");
  return (
    <>
      <Encabezado titulo="Ventas" descripcion="Registra ventas y consulta el historial." />
      <Pestanas valor={pestana} onCambio={setPestana} opciones={[{ valor: "nueva", etiqueta: "Nueva venta" }, { valor: "historial", etiqueta: "Historial" }]} />
      {pestana === "nueva" ? <NuevaVenta /> : <HistorialVentas />}
    </>
  );
}
