import { z } from "zod";

export const camposPaginacion = {
  pagina: z.coerce.number().int().min(1).default(1),
  porPagina: z.coerce.number().int().min(1).max(100).default(20),
};

export const paginar = ({ pagina, porPagina }) => ({ skip: (pagina - 1) * porPagina, take: porPagina });

export const paginado = (items, total, { pagina, porPagina }) => ({
  items, total, pagina, porPagina, paginas: Math.max(1, Math.ceil(total / porPagina)),
});
