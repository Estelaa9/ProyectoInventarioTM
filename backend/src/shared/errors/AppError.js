// Errores de la aplicación: los casos de uso lanzan estos y el errorHandler
// los traduce a HTTP. Así ninguna capa interna conoce Express.
export class AppError extends Error {
  constructor(mensaje, status = 500, detalles = undefined) {
    super(mensaje);
    this.name = this.constructor.name;
    this.status = status;
    this.detalles = detalles;
  }
}

export class ValidationError extends AppError {
  constructor(mensaje = "Datos inválidos.", detalles) { super(mensaje, 400, detalles); }
}
export class UnauthorizedError extends AppError {
  constructor(mensaje = "Debes iniciar sesión.") { super(mensaje, 401); }
}
export class ForbiddenError extends AppError {
  constructor(mensaje = "No tienes permiso para esta acción.") { super(mensaje, 403); }
}
export class NotFoundError extends AppError {
  constructor(mensaje = "No encontrado.") { super(mensaje, 404); }
}
export class ConflictError extends AppError {
  constructor(mensaje = "El registro ya existe.") { super(mensaje, 409); }
}
