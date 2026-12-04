import { env } from "../../config/env.js";

export const COOKIE_SESION = "sesion";
export const COOKIE_PRE_SESION = "pre_sesion"; // login a medio camino (falta rostro o contraseña)

const base = () => ({ httpOnly: true, sameSite: "lax", secure: env.esProduccion, path: "/" });

export function ponerCookie(res, nombre, valor, minutos) {
  res.cookie(nombre, valor, { ...base(), maxAge: minutos * 60 * 1000 });
}

export function borrarCookie(res, nombre) {
  res.clearCookie(nombre, base());
}
