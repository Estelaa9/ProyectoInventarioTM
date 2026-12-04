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
 */
export const crearAuthRoutes = ({ loginService, verificacionAccionService, configuracionService, usuarioRepository, tokenService, autenticar }) => {
  const router = Router();

  const avanzar = (res, usuarioId, etapa) => {
    if (etapa === "completo") {
      borrarCookie(res, COOKIE_PRE_SESION);
      ponerCookie(res, COOKIE_SESION, tokenService.firmar("sesion", { sub: usuarioId }, env.sesionMinutos), env.sesionMinutos);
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
    const sesion = tokenService.verificar(req.cookies?.[COOKIE_SESION], "sesion");
    const usuario = sesion ? await usuarioRepository.buscarSesion(sesion.sub) : null;
    const activo = usuario?.activo ? usuario : null;
    const pre = !activo && tokenService.verificar(req.cookies?.[COOKIE_PRE_SESION], "pre");
    const pendiente = pre ? await usuarioRepository.buscarSesion(pre.sub) : null;
    res.json({
      usuario: activo,
      pendiente: pendiente && { etapa: pre.etapa, nombres: pendiente.nombres, email: pendiente.email },
      requiereRegistroInicial: !activo && !pendiente && (await usuarioRepository.contar()) === 0,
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
    avanzar(res, usuarioId, etapa);
    res.status(201).json({ etapa });
  });

  router.post("/login", validate(s.login), async (req, res) => {
    const { usuarioId, etapa } = await loginService.iniciar(req.datos.body);
    avanzar(res, usuarioId, etapa);
    res.json({ etapa });
  });

  router.post("/registrar-rostro", enEtapa("registrar-rostro"), validate(s.registrarRostro), async (req, res) => {
    const { etapa } = await loginService.registrarRostro(req.usuarioId, req.datos.body);
    avanzar(res, req.usuarioId, etapa);
    res.json({ etapa });
  });

  router.post("/verificar-rostro", enEtapa("verificar-rostro"), validate(s.verificarRostro), async (req, res) => {
    const resultado = await loginService.verificarRostro(req.usuarioId, req.datos.body);
    avanzar(res, req.usuarioId, resultado.etapa);
    res.json(resultado);
  });

  router.post("/cambiar-password", enEtapa("cambiar-password"), validate(s.cambiarPassword), async (req, res) => {
    const { etapa } = await loginService.cambiarPasswordInicial(req.usuarioId, req.datos.body.nueva);
    avanzar(res, req.usuarioId, etapa);
    res.json({ etapa });
  });

  router.post("/cancelar", (_req, res) => {
    borrarCookie(res, COOKIE_PRE_SESION);
    res.status(204).end();
  });

  router.post("/logout", (_req, res) => {
    borrarCookie(res, COOKIE_SESION);
    borrarCookie(res, COOKIE_PRE_SESION);
    res.status(204).end();
  });

  // Con sesión iniciada: verificación facial para una acción sensible.
  router.post("/verificar-accion", autenticar, validate(s.verificarAccion), async (req, res) => {
    res.json(await verificacionAccionService.verificar(req.usuario.id, req.datos.body));
  });

  return router;
};
