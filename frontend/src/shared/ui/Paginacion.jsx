export function Paginacion({ pagina, paginas, total, onCambio }) {
  if (paginas <= 1) return <p className="texto-2 paginacion">{total} registro(s)</p>;
  return (
    <div className="paginacion">
      <span className="texto-2">{total} registros · página {pagina} de {paginas}</span>
      <button type="button" className="enlace" disabled={pagina <= 1} onClick={() => onCambio(pagina - 1)}>Anterior</button>
      <button type="button" className="enlace" disabled={pagina >= paginas} onClick={() => onCambio(pagina + 1)}>Siguiente</button>
    </div>
  );
}
