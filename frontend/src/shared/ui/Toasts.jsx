import { createContext, useCallback, useContext, useState } from "react";

const ToastContext = createContext(null);

/** Notificaciones breves: const toast = useToast(); toast("Guardado") / toast(msg, "error"). */
export function ToastProvider({ children }) {
  const [lista, setLista] = useState([]);

  const mostrar = useCallback((mensaje, tipo = "exito") => {
    const id = crypto.randomUUID();
    setLista((l) => [...l, { id, mensaje, tipo }]);
    setTimeout(() => setLista((l) => l.filter((t) => t.id !== id)), 3500);
  }, []);

  return (
    <ToastContext value={mostrar}>
      {children}
      <div className="toasts" aria-live="polite">
        {lista.map((t) => <div key={t.id} className={`toast toast--${t.tipo}`}>{t.mensaje}</div>)}
      </div>
    </ToastContext>
  );
}

export const useToast = () => useContext(ToastContext);
