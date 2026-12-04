// Raíz de composición: el ÚNICO lugar que decide qué implementación concreta
// recibe cada pieza (Prisma, JWT, almacenamiento...). Cambiar una tecnología = cambiar este archivo.
import path from "node:path";
import { fileURLToPath } from "node:url";
import { env } from "./config/env.js";
import { prisma, enTransaccion } from "./shared/infrastructure/prisma.js";
import { FaceCipher } from "./shared/infrastructure/FaceCipher.js";
import { PasswordService } from "./shared/infrastructure/PasswordService.js";
import { LocalImageStorage, VercelBlobStorage } from "./shared/infrastructure/ImageStorage.js";
import { crearAutenticacion } from "./shared/http/middlewares/authenticate.js";
import { crearRequireFaceVerification } from "./shared/http/middlewares/requireFaceVerification.js";

import { JwtTokenService } from "./modules/auth/infrastructure/JwtTokenService.js";
import { PrismaRostroRepository } from "./modules/auth/infrastructure/PrismaRostroRepository.js";
import { PrismaSesionRepository } from "./modules/auth/infrastructure/PrismaSesionRepository.js";
import { SesionService } from "./modules/auth/application/SesionService.js";
import { VerificadorFacial } from "./modules/auth/application/VerificadorFacial.js";
import { RegistroRostroService } from "./modules/auth/application/RegistroRostroService.js";
import { LoginService } from "./modules/auth/application/LoginService.js";
import { VerificacionAccionService } from "./modules/auth/application/VerificacionAccionService.js";
import { crearAuthRoutes } from "./modules/auth/http/auth.routes.js";

import { PrismaUsuarioRepository } from "./modules/usuarios/infrastructure/PrismaUsuarioRepository.js";
import { UsuarioService } from "./modules/usuarios/application/UsuarioService.js";
import { crearUsuariosRoutes } from "./modules/usuarios/http/usuarios.routes.js";
import { PerfilService } from "./modules/perfil/application/PerfilService.js";
import { crearPerfilRoutes } from "./modules/perfil/http/perfil.routes.js";
import { PrismaRolRepository } from "./modules/roles/infrastructure/PrismaRolRepository.js";
import { RolService } from "./modules/roles/application/RolService.js";
import { crearRolesRoutes } from "./modules/roles/http/roles.routes.js";

import { PrismaCategoriaRepository } from "./modules/categorias/infrastructure/PrismaCategoriaRepository.js";
import { CategoriaService } from "./modules/categorias/application/CategoriaService.js";
import { crearCategoriaRoutes } from "./modules/categorias/http/categoria.routes.js";
import { PrismaProductoRepository } from "./modules/productos/infrastructure/PrismaProductoRepository.js";
import { ProductoService } from "./modules/productos/application/ProductoService.js";
import { crearProductosRoutes } from "./modules/productos/http/productos.routes.js";
import { PrismaProveedorRepository } from "./modules/proveedores/infrastructure/PrismaProveedorRepository.js";
import { ProveedorService } from "./modules/proveedores/application/ProveedorService.js";
import { crearProveedoresRoutes } from "./modules/proveedores/http/proveedores.routes.js";
import { PrismaKardexRepository } from "./modules/inventario/infrastructure/PrismaKardexRepository.js";
import { InventarioService } from "./modules/inventario/application/InventarioService.js";
import { crearInventarioRoutes } from "./modules/inventario/http/inventario.routes.js";
import { PrismaVentaRepository } from "./modules/ventas/infrastructure/PrismaVentaRepository.js";
import { VentaService } from "./modules/ventas/application/VentaService.js";
import { crearVentasRoutes } from "./modules/ventas/http/ventas.routes.js";

import { PrismaVerificacionRepository } from "./modules/verificaciones/infrastructure/PrismaVerificacionRepository.js";
import { crearVerificacionesRoutes } from "./modules/verificaciones/http/verificaciones.routes.js";
import { PrismaConfiguracionRepository } from "./modules/configuracion/infrastructure/PrismaConfiguracionRepository.js";
import { ConfiguracionService } from "./modules/configuracion/application/ConfiguracionService.js";
import { crearConfiguracionRoutes } from "./modules/configuracion/http/configuracion.routes.js";
import { PrismaDashboardRepository } from "./modules/dashboard/infrastructure/PrismaDashboardRepository.js";
import { DashboardService } from "./modules/dashboard/application/DashboardService.js";
import { crearDashboardRoutes } from "./modules/dashboard/http/dashboard.routes.js";

export const DIRECTORIO_UPLOADS = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "uploads");

export function crearContenedor() {
  // --- Infraestructura ---
  const tokenService = new JwtTokenService({ secreto: env.jwtSecret });
  const faceCipher = new FaceCipher({ claveBase64: env.faceEncryptionKey });
  const passwordService = new PasswordService();
  const imageStorage = env.usarVercelBlob ? new VercelBlobStorage() : new LocalImageStorage({ directorio: DIRECTORIO_UPLOADS });

  // --- Repositorios ---
  const usuarioRepository = new PrismaUsuarioRepository({ prisma });
  const rolRepository = new PrismaRolRepository({ prisma });
  const rostroRepository = new PrismaRostroRepository({ prisma });
  const sesionRepository = new PrismaSesionRepository({ prisma });
  const verificacionRepository = new PrismaVerificacionRepository({ prisma });
  const configuracionRepository = new PrismaConfiguracionRepository({ prisma });
  const categoriaRepository = new PrismaCategoriaRepository({ prisma });
  const productoRepository = new PrismaProductoRepository({ prisma });
  const proveedorRepository = new PrismaProveedorRepository({ prisma });
  const kardexRepository = new PrismaKardexRepository({ prisma });
  const ventaRepository = new PrismaVentaRepository({ prisma });
  const dashboardRepository = new PrismaDashboardRepository({ prisma });

  // --- Casos de uso ---
  const configuracionService = new ConfiguracionService({ configuracionRepository });
  const sesionService = new SesionService({ sesionRepository, tokenService, minutos: env.sesionMinutos });
  const verificadorFacial = new VerificadorFacial({ rostroRepository, verificacionRepository, configuracionService, faceCipher });
  const registroRostroService = new RegistroRostroService({ rostroRepository, faceCipher, imageStorage });
  const loginService = new LoginService({ usuarioRepository, rolRepository, passwordService, verificadorFacial, registroRostroService });
  const verificacionAccionService = new VerificacionAccionService({ verificadorFacial, tokenService });
  const usuarioService = new UsuarioService({ usuarioRepository, rolRepository, rostroRepository, passwordService });
  const perfilService = new PerfilService({ usuarioRepository, passwordService, imageStorage });
  const rolService = new RolService({ rolRepository });
  const categoriaService = new CategoriaService({ categoriaRepository });
  const productoService = new ProductoService({ productoRepository, kardexRepository, imageStorage, enTransaccion });
  const proveedorService = new ProveedorService({ proveedorRepository });
  const inventarioService = new InventarioService({ kardexRepository, productoRepository, enTransaccion });
  const ventaService = new VentaService({ ventaRepository, productoRepository, kardexRepository, enTransaccion });
  const dashboardService = new DashboardService({ dashboardRepository, verificacionRepository });

  // --- HTTP ---
  const autenticar = crearAutenticacion({ sesionService, usuarioRepository });
  const rostroAccion = crearRequireFaceVerification({ tokenService, verificacionRepository });

  return {
    rutasPublicas: {
      "/auth": crearAuthRoutes({ loginService, verificacionAccionService, configuracionService, usuarioRepository, tokenService, sesionService, autenticar }),
    },
    autenticar,
    rutasProtegidas: {
      "/perfil": crearPerfilRoutes({ perfilService }),
      "/dashboard": crearDashboardRoutes({ dashboardService }),
      "/categorias": crearCategoriaRoutes({ categoriaService }),
      "/productos": crearProductosRoutes({ productoService, rostroAccion }),
      "/proveedores": crearProveedoresRoutes({ proveedorService, rostroAccion }),
      "/inventario": crearInventarioRoutes({ inventarioService, rostroAccion }),
      "/ventas": crearVentasRoutes({ ventaService, rostroAccion }),
      "/usuarios": crearUsuariosRoutes({ usuarioService, rostroAccion }),
      "/roles": crearRolesRoutes({ rolService, rostroAccion }),
      "/verificaciones": crearVerificacionesRoutes({ verificacionRepository }),
      "/configuracion": crearConfiguracionRoutes({ configuracionService, rostroAccion }),
    },
  };
}
