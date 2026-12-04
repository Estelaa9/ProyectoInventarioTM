const CON_ROL = { rol: { include: { modulos: { include: { modulo: true } } } }, rostro: { select: { fotoUrl: true, registradoEn: true } } };

/** Forma pública de un usuario (nunca expone passwordHash). */
export function aUsuarioPublico(u) {
  return {
    id: u.id,
    nombres: u.nombres,
    apellidos: u.apellidos,
    nombreCompleto: `${u.nombres} ${u.apellidos}`,
    email: u.email,
    telefono: u.telefono,
    fotoPerfilUrl: u.fotoPerfilUrl,
    activo: u.activo,
    bloqueadoHasta: u.bloqueadoHasta && u.bloqueadoHasta > new Date() ? u.bloqueadoHasta : null,
    debeCambiarPassword: u.debeCambiarPassword,
    rol: { id: u.rol.id, nombre: u.rol.nombre, esSistema: u.rol.esSistema },
    rostro: u.rostro ? { fotoUrl: u.rostro.fotoUrl, registradoEn: u.rostro.registradoEn } : null,
    creadoEn: u.creadoEn,
  };
}

export class PrismaUsuarioRepository {
  constructor({ prisma }) {
    this.prisma = prisma;
  }

  /** Usuario de la sesión: datos públicos + claves de módulos de su rol. */
  async buscarSesion(id) {
    const u = await this.prisma.usuario.findUnique({ where: { id: Number(id) }, include: CON_ROL });
    if (!u) return null;
    return {
      ...aUsuarioPublico(u),
      activo: u.activo && u.rol.activo,
      esAdmin: u.rol.esSistema,
      modulos: u.rol.modulos.sort((a, b) => a.modulo.orden - b.modulo.orden).map((rm) => rm.modulo.clave),
    };
  }

  /** Incluye passwordHash: solo para autenticación. */
  buscarPorEmail(email) {
    return this.prisma.usuario.findUnique({ where: { email }, include: CON_ROL });
  }

  buscarPorId(id) {
    return this.prisma.usuario.findUnique({ where: { id }, include: CON_ROL });
  }

  contar() {
    return this.prisma.usuario.count();
  }

  async listar() {
    const lista = await this.prisma.usuario.findMany({ include: CON_ROL, orderBy: [{ activo: "desc" }, { nombres: "asc" }] });
    return lista.map(aUsuarioPublico);
  }

  crear(datos) {
    return this.prisma.usuario.create({ data: datos, include: CON_ROL });
  }

  actualizar(id, datos) {
    return this.prisma.usuario.update({ where: { id }, data: datos, include: CON_ROL });
  }

  /** Suma un fallo; al llegar al máximo bloquea y reinicia el contador. */
  async registrarFallo(id, { maxIntentos, bloqueoMinutos }) {
    const u = await this.prisma.usuario.update({ where: { id }, data: { intentosFallidos: { increment: 1 } } });
    if (u.intentosFallidos < maxIntentos) return { bloqueado: false, restantes: maxIntentos - u.intentosFallidos };
    await this.prisma.usuario.update({
      where: { id },
      data: { intentosFallidos: 0, bloqueadoHasta: new Date(Date.now() + bloqueoMinutos * 60_000) },
    });
    return { bloqueado: true, restantes: 0 };
  }

  reiniciarIntentos(id) {
    return this.prisma.usuario.update({ where: { id }, data: { intentosFallidos: 0, bloqueadoHasta: null } });
  }
}
