export function Mensaje({ titulo, texto }) {
  return (
    <div className="mensaje">
      <h2>{titulo}</h2>
      {texto && <p className="texto-2">{texto}</p>}
    </div>
  );
}
