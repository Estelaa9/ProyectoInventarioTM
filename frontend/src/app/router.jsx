import { createBrowserRouter } from "react-router";
import { MODULOS, PerfilPage } from "./modulos.js";
import { AppLayout } from "../shared/layout/AppLayout.jsx";
import { LoginPage } from "../features/auth/pages/LoginPage.jsx";
import { ProtectedRoute } from "../features/auth/components/ProtectedRoute.jsx";
import { RequireModule } from "../features/auth/components/RequireModule.jsx";
import { Mensaje } from "../shared/ui/Mensaje.jsx";

export const router = createBrowserRouter([
  { path: "/login", element: <LoginPage /> },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          ...MODULOS.map((m) => ({
            path: m.ruta,
            element: <RequireModule clave={m.clave}><m.Pagina /></RequireModule>,
          })),
          { path: "/perfil", element: <PerfilPage /> },
          { path: "*", element: <Mensaje titulo="Página no encontrada" /> },
        ],
      },
    ],
  },
]);
