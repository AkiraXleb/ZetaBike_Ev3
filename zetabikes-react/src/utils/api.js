
// Dirección base del backend. Todas las rutas se arman a partir de aquí
export const API_URL = "http://localhost:8080/api/v1";

// Cabeceras: siempre JSON y, si hay sesión, el token como Bearer
export function crear_cabeceras(token) {
  const cabeceras = { "Content-Type": "application/json" };
  if (token) {
    cabeceras.Authorization = "Bearer " + token;
  }
  return cabeceras;
}

// Texto de error según el código HTTP que respondió el backend
export function mensaje_de_error(estado, datos) {
  if (datos && datos.message) return datos.message;
  if (estado === 401) return "Tu sesión no es válida o expiró. Inicia sesión nuevamente.";
  if (estado === 403) return "No tienes permiso para realizar esta acción.";
  if (estado === 404) return "No se encontró lo solicitado.";
  return "Ocurrió un error en el servidor (código " + estado + ").";
}

// Función base: todas las llamadas a la API pasan por aquí
// 1) arma la petición  2) fetch  3) lee la respuesta  4) si es error lanza un Error con el mensaje y el código
export async function pedir(ruta, metodo, cuerpo, token) {
  const opciones = { method: metodo, headers: crear_cabeceras(token) };
  if (cuerpo !== undefined) {
    opciones.body = JSON.stringify(cuerpo);
  }

  let response;
  try {
    response = await fetch(API_URL + ruta, opciones);
  } catch (error) {
    const sin_conexion = new Error("No se pudo conectar con el servidor. Revisa que el backend esté encendido.");
    sin_conexion.estado = 0;
    throw sin_conexion;
  }

  const texto = await response.text();
  const datos = texto ? JSON.parse(texto) : null;

  if (!response.ok) {
    const error = new Error(mensaje_de_error(response.status, datos));
    error.estado = response.status;
    throw error;
  }
  return datos;
}

// El backend manda la categoría como objeto; la tienda la usa como texto
export function adaptar_producto(producto) {
  return { ...producto, categoria: producto.categoria.nombre, categoriaId: producto.categoria.id };
}

// Autenticación: /auth/login, /auth/registro y /auth/renovar
export async function iniciar_sesion_api(email, password) {
  return pedir("/auth/login", "POST", { email: email, password: password });
}

export async function registrar_api(datos) {
  return pedir("/auth/registro", "POST", datos);
}

export async function renovar_token_api(token) {
  return pedir("/auth/renovar", "POST", undefined, token);
}

// Productos: GET es público; guardar y eliminar necesitan token de administrador
export async function obtener_productos() {
  const datos = await pedir("/productos", "GET");
  return datos.map(adaptar_producto);
}

export async function obtener_producto(id) {
  const datos = await pedir("/productos/" + id, "GET");
  return adaptar_producto(datos);
}

export async function guardar_producto(producto, token) {
  if (producto.id) {
    return pedir("/productos/" + producto.id, "PUT", producto, token);
  }
  return pedir("/productos", "POST", producto, token);
}

export async function eliminar_producto(id, token) {
  return pedir("/productos/" + id, "DELETE", undefined, token);
}

// Categorías: igual que productos
export async function obtener_categorias() {
  return pedir("/categorias", "GET");
}

export async function guardar_categoria(categoria, token) {
  if (categoria.id) {
    return pedir("/categorias/" + categoria.id, "PUT", categoria, token);
  }
  return pedir("/categorias", "POST", categoria, token);
}

export async function eliminar_categoria(id, token) {
  return pedir("/categorias/" + id, "DELETE", undefined, token);
}

// Usuarios: todo necesita token de administrador
export async function obtener_usuarios(token) {
  return pedir("/usuarios", "GET", undefined, token);
}

export async function guardar_usuario(usuario, token) {
  if (usuario.id) {
    return pedir("/usuarios/" + usuario.id, "PUT", usuario, token);
  }
  return pedir("/usuarios", "POST", usuario, token);
}

export async function eliminar_usuario(id, token) {
  return pedir("/usuarios/" + id, "DELETE", undefined, token);
}

// Boletas: comprar, mis compras, lista, detalle y cambio de estado
export async function crear_boleta(compra, token) {
  return pedir("/boletas", "POST", compra, token);
}

export async function obtener_mis_boletas(token) {
  return pedir("/boletas/mias", "GET", undefined, token);
}

export async function obtener_boletas(token) {
  return pedir("/boletas", "GET", undefined, token);
}

export async function obtener_boleta(id, token) {
  return pedir("/boletas/" + id, "GET", undefined, token);
}

export async function cambiar_estado_boleta(id, estado, token) {
  return pedir("/boletas/" + id + "/estado", "PUT", { estado: estado }, token);
}
