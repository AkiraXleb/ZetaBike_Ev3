import { filtrar_y_ordenar, productos_relacionados } from "./catalogo";
import { productos_prueba } from "../data/datos_prueba";

const productos = productos_prueba;

// Pruebas de filtros y orden del catálogo
describe("filtrar_y_ordenar", () => {
  it("con 'todas' y sin orden devuelve los 11 productos en el orden original", () => {
    const lista = filtrar_y_ordenar(productos, "todas", "");
    expect(lista.length).toBe(11);
    expect(lista[0].codigo).toBe("BIC-001");
  });

  it("filtra por categoría", () => {
    const repuestos = filtrar_y_ordenar(productos, "Repuestos", "");
    expect(repuestos.length).toBe(3);
    expect(filtrar_y_ordenar(productos, "Accesorios", "").length).toBe(4);
  });

  it("ordena de menor a mayor precio", () => {
    const lista = filtrar_y_ordenar(productos, "todas", "menor-precio");
    expect(lista[0].nombre).toBe("Cámara de Aire Aro 26");
    expect(lista[10].nombre).toBe("Bicicleta de Ruta Aro 700");
  });

  it("ordena de mayor a menor precio dentro de una categoría", () => {
    const lista = filtrar_y_ordenar(productos, "Accesorios", "mayor-precio");
    expect(lista[0].nombre).toBe("Casco de Ciclismo");
    expect(lista[3].nombre).toBe("Porta Botellas");
  });

  it("no modifica el arreglo original al ordenar", () => {
    filtrar_y_ordenar(productos, "todas", "mayor-precio");
    expect(productos[0].codigo).toBe("BIC-001");
  });
});

describe("productos_relacionados", () => {
  it("devuelve los de la misma categoría, sin el producto actual", () => {
    const mtb = productos.find((p) => p.codigo === "BIC-001");
    const relacionados = productos_relacionados(productos, mtb);
    expect(relacionados.length).toBe(3);
    expect(relacionados.find((p) => p.codigo === "BIC-001")).toBe(undefined);
  });
});
