import { Router } from "express";
import { env } from "../../../config/env.js";
import { SEGURIDAD } from "../../../shared/domain/seguridad.js";
import { UnauthorizedError } from "../../../shared/errors/AppError.js";
import { validate } from "../../../shared/http/validate.js";
import { COOKIE_PRE_SESION, COOKIE_SESION, borrarCookie, ponerCookie } from "../../../shared/http/cookies.js";
import * as s from "./auth.schemas.js";

/**
 * Rutas públicas de acceso. Entre etapas, el progreso del login viaja en una
 * cookie httpOnly firmada ("pre_sesion") con { usuario, etapa }.
 * Al completar el ingreso se abre una sesión en la base de datos (ver SesionService).
 */
export const crearAuthRoutes = ({ loginService, verificacionAccionService, configuracionService, usuarioRepository, tokenService, sesionService, autenticar }) => {
  const router = Router();

  const avanzar = async (req, res, usuarioId, etapa) => {
    if (etapa === "completo") {
      borrarCookie(res, COOKIE_PRE_SESION);
      const ip = req.get("x-forwarded-for")?.split(",")[0].trim() || req.ip; // en Vercel llega por un proxy
      const token = await sesionService.abrir(usuarioId, { ip, agente: req.get("user-agent") });
      ponerCookie(res, COOKIE_SESION, token, env.sesionMinutos);
    } else if (etapa) {
      ponerCookie(res, COOKIE_PRE_SESION, tokenService.firmar("pre", { sub: usuarioId, etapa }, env.preSesionMinutos), env.preSesionMinutos);
    } else {
      borrarCookie(res, COOKIE_PRE_SESION);
    }
  };

  /** Exige estar en la etapa indicada del login. */
  const enEtapa = (etapa) => (req, _res, next) => {
    const pre = tokenService.verificar(req.cookies?.[COOKIE_PRE_SESION], "pre");
    if (pre?.etapa !== etapa) throw new UnauthorizedError("Tu ingreso expiró. Vuelve a escribir tus credenciales.");
    req.usuarioId = pre.sub;
    next();
  };

  router.get("/sesion", async (req, res) => {
    const sesion = await sesionService.buscarValida(req.cookies?.[COOKIE_SESION]);
    const usuario = sesion ? await usuarioRepository.buscarSesion(sesion.usuarioId) : null;
    const activo = usuario?.activo ? usuario : null;
    const pre = !activo && tokenService.verificar(req.cookies?.[COOKIE_PRE_SESION], "pre");
    const pendiente = pre ? await usuarioRepository.buscarSesion(pre.sub) : null;
    res.json({
      usuario: activo,
      pendiente: pendiente && { etapa: pre.etapa, nombres: pendiente.nombres, email: pendiente.email },
      requiereRegistroInicial: !activo && !pendiente && (await usuarioRepository.contar()) === 0,
      expiraEn: activo ? sesion.expiraEn : null,
      config: {
        umbral: await configuracionService.umbral(),
        minFotogramas: SEGURIDAD.minFotogramas,
        muestrasRegistro: SEGURIDAD.muestrasRegistro,
        maxIntentos: SEGURIDAD.maxIntentos,
      },
    });
  });

  router.post("/registro-inicial", validate(s.registroInicial), async (req, res) => {
    const { usuarioId, etapa } = await loginService.registroInicial(req.datos.body);
    await avanzar(req, res, usuarioId, etapa);
    res.status(201).json({ etapa });
  });

  router.post("/login", validate(s.login), async (req, res) => {
    const { usuarioId, etapa } = await loginService.iniciar(req.datos.body);
    await avanzar(req, res, usuarioId, etapa);
    res.json({ etapa });
  });

  router.post("/registrar-rostro", enEtapa("registrar-rostro"), validate(s.registrarRostro), async (req, res) => {
    const { etapa } = await loginService.registrarRostro(req.usuarioId, req.datos.body);
    await avanzar(req, res, req.usuarioId, etapa);
    res.json({ etapa });
  });

  router.post("/login-rostro", validate(s.verificarRostro), async (req, res) => {
    const { usuarioId, ...resultado } = await loginService.ingresarConRostro(req.datos.body);
    if (resultado.aprobado) await avanzar(req, res, usuarioId, resultado.etapa);
    res.json(resultado);
  });

  router.post("/cambiar-password", enEtapa("cambiar-password"), validate(s.cambiarPassword), async (req, res) => {
    const { etapa } = await loginService.cambiarPasswordInicial(req.usuarioId, req.datos.body.nueva);
    await avanzar(req, res, req.usuarioId, etapa);
    res.json({ etapa });
  });

  router.post("/cancelar", (_req, res) => {
    borrarCookie(res, COOKIE_PRE_SESION);
    res.status(204).end();
  });

  // El token queda desactivado en la base de datos: ya no sirve aunque alguien lo haya copiado.
  router.post("/logout", async (req, res) => {
    await sesionService.cerrar(req.cookies?.[COOKIE_SESION]);
    borrarCookie(res, COOKIE_SESION);
    borrarCookie(res, COOKIE_PRE_SESION);
    res.status(204).end();
  });

  // El frontend la llama en cada cambio de módulo: 200 si la sesión sigue activa, 401 (con el motivo) si no.
  router.get("/validar", autenticar, (req, res) => {
    res.json({ activa: true, expiraEn: req.sesion.expiraEn });
  });

  // Con sesión iniciada: verificación facial para una acción sensible.
  router.post("/verificar-accion", autenticar, validate(s.verificarAccion), async (req, res) => {
    res.json(await verificacionAccionService.verificar(req.usuario.id, req.datos.body));
  });

  return router;
};
