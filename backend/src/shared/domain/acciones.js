// Acciones sensibles: además del módulo, exigen volver a verificar el rostro.
export const ACCIONES = Object.freeze({
  PRODUCTO_PRECIO: "productos:cambiar-precio",
  PRODUCTO_ESTADO: "productos:cambiar-estado",
  PROVEEDOR_ESTADO: "proveedores:cambiar-estado",
  INVENTARIO_MERMA: "inventario:merma",
  INVENTARIO_AJUSTE: "inventario:ajuste",
  VENTA_ANULAR: "ventas:anular",
  USUARIO_CREAR: "usuarios:crear",
  USUARIO_EDITAR: "usuarios:editar",
  USUARIO_RESTABLECER: "usuarios:restablecer",
  ROL_GUARDAR: "roles:guardar",
  ROL_ELIMINAR: "roles:eliminar",
  CONFIGURACION_EDITAR: "configuracion:editar",
});

export const LISTA_ACCIONES = Object.values(ACCIONES);
