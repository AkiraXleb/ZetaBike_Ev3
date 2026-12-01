
// Filtra por categoría y ordena por precio
export function filtrar_y_ordenar(lista, categoria, orden) {
  const resultado =
    categoria === "todas" ? lista.slice() : lista.filter((p) => p.categoria === categoria);

  if (orden === "menor-precio") {
    resultado.sort((a, b) => a.precio - b.precio);
  } else if (orden === "mayor-precio") {
    resultado.sort((a, b) => b.precio - a.precio);
  }
  return resultado;
}

// Productos de la misma categoría, sin el que se está mirando
export function productos_relacionados(lista, producto) {
  return lista.filter((p) => p.categoria === producto.categoria && p.codigo !== producto.codigo);
}
