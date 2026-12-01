import {
  formatear_precio,
  cargar_carrito,
  guardar_carrito,
  agregar_al_carrito,
  cambiar_cantidad,
  eliminar_item,
  contar_unidades,
  calcular_subtotal,
  buscar_cupon,
  calcular_descuento,
} from "./carrito";
import { productos_prueba } from "../data/datos_prueba";

const productos = productos_prueba;

const mtb = productos.find((p) => p.codigo === "BIC-001");
const casco = productos.find((p) => p.codigo === "ACC-001");

// Pruebas del carrito. localStorage se reemplaza por un mock (createSpyObj)
describe("formatear_precio", () => {
  it("agrega el signo $ y el punto de miles", () => {
    expect(formatear_precio(249990)).toBe("$249.990");
    expect(formatear_precio(4990)).toBe("$4.990");
    expect(formatear_precio(1000000)).toBe("$1.000.000");
  });

  it("no agrega punto a números de 3 dígitos o menos", () => {
    expect(formatear_precio(999)).toBe("$999");
    expect(formatear_precio(0)).toBe("$0");
  });
});

describe("agregar_al_carrito", () => {
  it("agrega un producto nuevo con la cantidad elegida", () => {
    const items = agregar_al_carrito([], mtb, 2);
    expect(items.length).toBe(1);
    expect(items[0].cantidad).toBe(2);
  });

  it("si el producto ya estaba, suma la cantidad", () => {
    const una = agregar_al_carrito([], casco, 1);
    const tres = agregar_al_carrito(una, casco, 2);
    expect(tres.length).toBe(1);
    expect(tres[0].cantidad).toBe(3);
  });

  it("con varios productos, solo suma al que se repite", () => {
    const carrito = [{ ...mtb, cantidad: 1 }, { ...casco, cantidad: 1 }];
    const resultado = agregar_al_carrito(carrito, casco, 1);
    expect(resultado[0].cantidad).toBe(1);
    expect(resultado[1].cantidad).toBe(2);
  });

  it("no modifica el carrito original", () => {
    const original = [];
    agregar_al_carrito(original, mtb, 1);
    expect(original.length).toBe(0);
  });
});

describe("cambiar cantidad, eliminar y totales", () => {
  const carrito = [
    { ...mtb, cantidad: 1 },
    { ...casco, cantidad: 2 },
  ];

  it("suma y resta unidades", () => {
    expect(cambiar_cantidad(carrito, "ACC-001", 1)[1].cantidad).toBe(3);
    expect(cambiar_cantidad(carrito, "ACC-001", -1)[1].cantidad).toBe(1);
  });

  it("quita el producto cuando la cantidad llega a 0", () => {
    const resultado = cambiar_cantidad(carrito, "BIC-001", -1);
    expect(resultado.length).toBe(1);
    expect(resultado[0].codigo).toBe("ACC-001");
  });

  it("elimina un producto por su código", () => {
    const resultado = eliminar_item(carrito, "ACC-001");
    expect(resultado.length).toBe(1);
    expect(resultado[0].codigo).toBe("BIC-001");
  });

  it("cuenta las unidades y calcula el subtotal", () => {
    expect(contar_unidades(carrito)).toBe(3);
    expect(calcular_subtotal(carrito)).toBe(249990 + 24990 * 2);
  });

  it("un carrito vacío tiene 0 unidades y subtotal 0", () => {
    expect(contar_unidades([])).toBe(0);
    expect(calcular_subtotal([])).toBe(0);
  });
});

describe("cupones de descuento", () => {
  it("reconoce los cupones BICI10, BICI20 y BICI30", () => {
    expect(buscar_cupon("BICI10")).toBe(10);
    expect(buscar_cupon("BICI20")).toBe(20);
    expect(buscar_cupon("BICI30")).toBe(30);
  });

  it("no distingue mayúsculas ni espacios", () => {
    expect(buscar_cupon("  bici20 ")).toBe(20);
  });

  it("un cupón inexistente vale 0", () => {
    expect(buscar_cupon("GRATIS")).toBe(0);
    expect(buscar_cupon("")).toBe(0);
  });

  it("calcula el descuento en pesos, redondeado", () => {
    expect(calcular_descuento(100000, 10)).toBe(10000);
    expect(calcular_descuento(24990, 30)).toBe(7497);
    expect(calcular_descuento(512970, 10)).toBe(51297);
  });
});

describe("persistencia del carrito con un mock de localStorage", () => {
  let almacenMock;

  beforeEach(() => {
    almacenMock = jasmine.createSpyObj("almacen", ["getItem", "setItem"]);
  });

  it("lee el carrito guardado en la clave carrito_bicicletas", () => {
    almacenMock.getItem.and.returnValue(JSON.stringify([{ ...mtb, cantidad: 2 }]));

    const items = cargar_carrito(almacenMock);

    expect(almacenMock.getItem).toHaveBeenCalledWith("carrito_bicicletas");
    expect(items[0].cantidad).toBe(2);
  });

  it("devuelve un carrito vacío si no hay nada guardado", () => {
    almacenMock.getItem.and.returnValue(null);
    expect(cargar_carrito(almacenMock)).toEqual([]);
  });

  it("devuelve un carrito vacío si lo guardado está dañado", () => {
    almacenMock.getItem.and.returnValue("esto no es JSON");
    expect(cargar_carrito(almacenMock)).toEqual([]);
  });

  it("guarda el carrito como texto JSON", () => {
    const items = [{ ...casco, cantidad: 1 }];

    guardar_carrito(almacenMock, items);

    expect(almacenMock.setItem).toHaveBeenCalledWith("carrito_bicicletas", JSON.stringify(items));
  });
});
