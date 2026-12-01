import { API_URL } from "../utils/api";

// Datos de ejemplo SOLO para las pruebas (.spec.js). La tienda real usa la API
export const categorias_prueba = [
  { id: 1, nombre: "Bicicletas" },
  { id: 2, nombre: "Repuestos" },
  { id: 3, nombre: "Accesorios" },
];

export const productos_prueba = [
  { id: 1, codigo: "BIC-001", nombre: "Bicicleta MTB Aro 29", categoria: "Bicicletas", categoriaId: 1, precio: 249990, stock: 8, descripcion: "Bicicleta de montaña aro 29, cuadro de aluminio, suspensión delantera, ideal para senderos exigentes.", imagen: "/img/bic-001.png" },
  { id: 2, codigo: "BIC-002", nombre: "Bicicleta Urbana Aro 26", categoria: "Bicicletas", categoriaId: 1, precio: 189990, stock: 10, descripcion: "Bicicleta urbana cómoda para la ciudad, con canasto delantero incluido.", imagen: "/img/bic-002.png" },
  { id: 3, codigo: "BIC-003", nombre: "Bicicleta de Ruta Aro 700", categoria: "Bicicletas", categoriaId: 1, precio: 359990, stock: 5, descripcion: "Bicicleta de ruta liviana, cuadro de aluminio, ideal para largas distancias.", imagen: "/img/bic-003.png" },
  { id: 4, codigo: "BIC-004", nombre: "Bicicleta Infantil Aro 16", categoria: "Bicicletas", categoriaId: 1, precio: 79990, stock: 12, descripcion: "Bicicleta infantil con ruedines de apoyo y colores llamativos.", imagen: "/img/bic-004.jpg" },
  { id: 5, codigo: "REP-001", nombre: "Cadena de Transmisión", categoria: "Repuestos", categoriaId: 2, precio: 12990, stock: 30, descripcion: "Cadena compatible con bicicletas de 7 a 9 velocidades.", imagen: "/img/rep-001.jpg" },
  { id: 6, codigo: "REP-002", nombre: "Set de Pastillas de Freno", categoria: "Repuestos", categoriaId: 2, precio: 8990, stock: 40, descripcion: "Pastillas de freno de disco, alto rendimiento.", imagen: "/img/rep-002.jpg" },
  { id: 7, codigo: "REP-003", nombre: "Cámara de Aire Aro 26", categoria: "Repuestos", categoriaId: 2, precio: 4990, stock: 50, descripcion: "Cámara de aire de repuesto para neumáticos aro 26.", imagen: "/img/rep-003.png" },
  { id: 8, codigo: "ACC-001", nombre: "Casco de Ciclismo", categoria: "Accesorios", categoriaId: 3, precio: 24990, stock: 20, descripcion: "Casco certificado, ajuste regulable y ventilado.", imagen: "/img/acc-001.png" },
  { id: 9, codigo: "ACC-002", nombre: "Luz LED Delantera y Trasera", categoria: "Accesorios", categoriaId: 3, precio: 9990, stock: 25, descripcion: "Set de luces recargables por USB para mayor seguridad.", imagen: "/img/acc-002.png" },
  { id: 10, codigo: "ACC-003", nombre: "Candado de Seguridad", categoria: "Accesorios", categoriaId: 3, precio: 14990, stock: 15, descripcion: "Candado tipo U, alta resistencia al corte.", imagen: "/img/acc-003.png" },
  { id: 11, codigo: "ACC-004", nombre: "Porta Botellas", categoria: "Accesorios", categoriaId: 3, precio: 8990, stock: 35, descripcion: "Porta botellas para bicicleta, resistente y ligero.", imagen: "/img/acc-004.png" },
];

// Arma un token con forma de JWT que vence en los minutos indicados (firma falsa)
export function token_prueba(rol, minutos) {
  const datos = { sub: "prueba@zetabikes.cl", rol: rol, exp: Math.floor(Date.now() / 1000) + minutos * 60 };
  return "cabecera." + btoa(JSON.stringify(datos)) + ".firma";
}

// Sesión de ejemplo para un rol
export function sesion_prueba(rol) {
  return {
    token: token_prueba(rol, 60),
    usuario: { id: 1, run: "12345678-5", nombre: "Usuario " + rol, email: "prueba@zetabikes.cl", rol: rol },
  };
}

// Boletas de ejemplo
export const boletas_prueba = [
  {
    id: 2,
    fecha: "2026-11-20T15:30:00",
    clienteNombre: "Cliente de Prueba",
    clienteEmail: "cliente@gmail.com",
    cupon: "BICI10",
    subtotal: 24990,
    descuento: 2499,
    total: 22491,
    estado: "Pagada",
    detalles: [
      { id: 3, producto: { id: 8, codigo: "ACC-001", nombre: "Casco de Ciclismo" }, cantidad: 1, precioUnitario: 24990, subtotal: 24990 },
    ],
  },
  {
    id: 1,
    fecha: "2026-11-18T10:05:00",
    clienteNombre: "Cliente de Prueba",
    clienteEmail: "cliente@gmail.com",
    cupon: null,
    subtotal: 25980,
    descuento: 0,
    total: 25980,
    estado: "Entregada",
    detalles: [
      { id: 1, producto: { id: 5, codigo: "REP-001", nombre: "Cadena de Transmisión" }, cantidad: 2, precioUnitario: 12990, subtotal: 25980 },
    ],
  },
];

// Respuesta falsa con la misma forma que la de fetch
export function respuesta_api(estado, datos) {
  return {
    ok: estado >= 200 && estado < 300,
    status: estado,
    text: () => Promise.resolve(datos === null ? "" : JSON.stringify(datos)),
  };
}

// Reemplazo de window.fetch: responde según "MÉTODO /ruta" y anota cada llamada
export function crear_fetch_falso(rutas) {
  const falso = function (url, opciones) {
    const metodo = opciones.method;
    falso.llamadas.push({ url: url, metodo: metodo, opciones: opciones });
    const encontrada = rutas[metodo + " " + url.replace(API_URL, "")];
    if (encontrada === undefined) {
      return Promise.resolve(respuesta_api(404, null));
    }
    return Promise.resolve(respuesta_api(encontrada.estado, encontrada.datos));
  };
  falso.llamadas = [];
  return falso;
}

// Productos tal como los manda el backend (categoría como objeto)
export function productos_backend() {
  return productos_prueba.map((p) => ({ ...p, categoria: { id: p.categoriaId, nombre: p.categoria } }));
}

// Para waitFor: lanza un error mientras la condición sea falsa
// (en Jasmine un expect que falla no lanza error, por eso waitFor no reintentaría)
export function cumple(condicion) {
  if (!condicion) {
    throw new Error("Todavía no se cumple la condición");
  }
}
