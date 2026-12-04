import { http } from "../../shared/api/httpClient.js";

export const authApi = {
  sesion: () => http.get("/auth/sesion"),
  registroInicial: (datos) => http.post("/auth/registro-inicial", datos),
  login: (email, password) => http.post("/auth/login", { email, password }),
  registrarRostro: (datos) => http.post("/auth/registrar-rostro", datos),
  verificarRostro: (captura) => http.post("/auth/verificar-rostro", captura),
  cambiarPassword: (nueva) => http.post("/auth/cambiar-password", { nueva }),
  cancelar: () => http.post("/auth/cancelar"),
  logout: () => http.post("/auth/logout"),
  verificarAccion: (accion, captura) => http.post("/auth/verificar-accion", { accion, ...captura }),
};
