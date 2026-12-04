import { lazy } from "react";

// Registro de módulos del frontend. La "clave" coincide con la tabla `modulos`
// del backend: el menú y las rutas aparecen solo si el rol tiene esa clave.
// Agregar un módulo = agregar una línea aquí (y su carpeta en features/).
export const MODULOS = [
  { clave: "dashboard", ruta: "/", etiqueta: "Dashboard", Pagina: lazy(() => import("../features/dashboard/DashboardPage.jsx")) },
  { clave: "ventas", ruta: "/ventas", etiqueta: "Ventas", Pagina: lazy(() => import("../features/ventas/VentasPage.jsx")) },
  { clave: "productos", ruta: "/productos", etiqueta: "Productos", Pagina: lazy(() => import("../features/productos/ProductosPage.jsx")) },
  { clave: "inventario", ruta: "/inventario", etiqueta: "Inventario", Pagina: lazy(() => import("../features/inventario/InventarioPage.jsx")) },
  { clave: "proveedores", ruta: "/proveedores", etiqueta: "Proveedores", Pagina: lazy(() => import("../features/proveedores/ProveedoresPage.jsx")) },
  { clave: "usuarios", ruta: "/usuarios", etiqueta: "Usuarios y roles", Pagina: lazy(() => import("../features/usuarios/UsuariosPage.jsx")) },
  { clave: "verificaciones", ruta: "/verificaciones", etiqueta: "Verificaciones", Pagina: lazy(() => import("../features/verificaciones/VerificacionesPage.jsx")) },
  { clave: "configuracion", ruta: "/configuracion", etiqueta: "Configuración", Pagina: lazy(() => import("../features/configuracion/ConfiguracionPage.jsx")) },
];

/** Páginas disponibles para todo usuario con sesión (no dependen del rol). */
export const PerfilPage = lazy(() => import("../features/perfil/PerfilPage.jsx"));
