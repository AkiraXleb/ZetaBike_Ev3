
// Clave de localStorage y cupones (los mismos de la Evaluación 1)
const CLAVE_CARRITO = "carrito_bicicletas";

const CUPONES = { BICI10: 10, BICI20: 20, BICI30: 30 };

// 249990 -> "$249.990"
export function formatear_precio(numero) {
  let texto = String(numero);
  let resultado = "";
  while (texto.length > 3) {
    resultado = "." + texto.slice(-3) + resultado;
    texto = texto.slice(0, -3);
  }
  return "$" + texto + resultado;
}

// Leer y guardar el carrito en localStorage
export function cargar_carrito(almacen) {
  try {
    const guardado = almacen.getItem(CLAVE_CARRITO);
    return guardado ? JSON.parse(guardado) : [];
  } catch (error) {
    return [];
  }
}

export function guardar_carrito(almacen, items) {
  almacen.setItem(CLAVE_CARRITO, JSON.stringify(items));
}

// Agrega un producto; si ya estaba suma la cantidad
export function agregar_al_carrito(items, producto, cantidad) {
  const existe = items.find((item) => item.codigo === producto.codigo);
  if (!existe) {
    return [...items, { ...producto, cantidad: cantidad }];
  }
  return items.map((item) =>
    item.codigo === producto.codigo ? { ...item, cantidad: item.cantidad + cantidad } : item
  );
}

// Suma o resta unidades; si llega a 0 sale del carrito
export function cambiar_cantidad(items, codigo, cambio) {
  return items
    .map((item) => (item.codigo === codigo ? { ...item, cantidad: item.cantidad + cambio } : item))
    .filter((item) => item.cantidad > 0);
}

// Quita un producto del carrito
export function eliminar_item(items, codigo) {
  return items.filter((item) => item.codigo !== codigo);
}

// Totales: unidades del carrito y subtotal en pesos
export function contar_unidades(items) {
  let unidades = 0;
  items.forEach((item) => {
    unidades += item.cantidad;
  });
  return unidades;
}

export function calcular_subtotal(items) {
  let subtotal = 0;
  items.forEach((item) => {
    subtotal += item.precio * item.cantidad;
  });
  return subtotal;
}

// Cupones: porcentaje del cupón y descuento en pesos
export function buscar_cupon(codigo) {
  const limpio = codigo.trim().toUpperCase();
  return CUPONES[limpio] ? CUPONES[limpio] : 0;
}

export function calcular_descuento(subtotal, porcentaje) {
  return Math.round((subtotal * porcentaje) / 100);
}
