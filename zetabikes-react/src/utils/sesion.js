
// Sesión del usuario en localStorage: { token, usuario }
const CLAVE_SESION = "sesion_zetabikes";

// Los tres roles del sistema
export const ROLES = { ADMIN: "ADMINISTRADOR", VENDEDOR: "VENDEDOR", CLIENTE: "CLIENTE" };

// Lee la fecha de vencimiento (exp) que viene dentro del token
export function leer_vencimiento(token) {
  try {
    const parte = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const datos = JSON.parse(atob(parte));
    return datos.exp * 1000;
  } catch (error) {
    return 0;
  }
}

// true si el token todavía no vence
export function token_vigente(token, ahora) {
  return leer_vencimiento(token) > ahora;
}

// Guarda la sesión como texto JSON
export function guardar_sesion(almacen, sesion) {
  almacen.setItem(CLAVE_SESION, JSON.stringify(sesion));
}

// Recupera la sesión guardada; si no hay, está dañada o venció, devuelve null
export function cargar_sesion(almacen, ahora) {
  try {
    const guardada = almacen.getItem(CLAVE_SESION);
    if (!guardada) return null;
    const sesion = JSON.parse(guardada);
    if (!sesion.token || !sesion.usuario || !token_vigente(sesion.token, ahora)) {
      almacen.removeItem(CLAVE_SESION);
      return null;
    }
    return sesion;
  } catch (error) {
    return null;
  }
}

// Borra la sesión (cerrar sesión)
export function borrar_sesion(almacen) {
  almacen.removeItem(CLAVE_SESION);
}

// ¿El usuario logueado tiene alguno de estos roles?
export function tiene_rol(sesion, roles) {
  return sesion !== null && roles.includes(sesion.usuario.rol);
}

// Nombre del rol para mostrar en pantalla
export function nombre_rol(rol) {
  if (rol === ROLES.ADMIN) return "Administrador";
  if (rol === ROLES.VENDEDOR) return "Vendedor";
  return "Cliente";
}
