import {
  API_URL,
  adaptar_producto,
  cambiar_estado_boleta,
  crear_boleta,
  crear_cabeceras,
  eliminar_categoria,
  eliminar_producto,
  eliminar_usuario,
  guardar_categoria,
  guardar_producto,
  guardar_usuario,
  iniciar_sesion_api,
  mensaje_de_error,
  obtener_boleta,
  obtener_boletas,
  obtener_categorias,
  obtener_mis_boletas,
  obtener_producto,
  obtener_productos,
  obtener_usuarios,
  pedir,
  registrar_api,
  renovar_token_api,
} from "./api";
import { respuesta_api, crear_fetch_falso, productos_backend } from "../data/datos_prueba";

// Pruebas de api.js: window.fetch se reemplaza por un espía, no se necesita el backend
describe("api: función base pedir()", () => {
  const fetch_original = window.fetch;

  afterEach(() => {
    window.fetch = fetch_original;
  });

  it("hace GET a la URL versionada y devuelve el JSON", async () => {
    window.fetch = jasmine.createSpy("fetch").and.returnValue(Promise.resolve(respuesta_api(200, [{ id: 1 }])));

    const datos = await pedir("/categorias", "GET");

    expect(datos).toEqual([{ id: 1 }]);
    expect(window.fetch).toHaveBeenCalledWith("http://localhost:8080/api/v1/categorias", {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });
  });

  it("envía el token como Bearer y el cuerpo como JSON", async () => {
    window.fetch = jasmine.createSpy("fetch").and.returnValue(Promise.resolve(respuesta_api(201, { id: 9 })));

    await pedir("/boletas", "POST", { cupon: "BICI10" }, "abc.def.ghi");

    const opciones = window.fetch.calls.mostRecent().args[1];
    expect(opciones.headers.Authorization).toBe("Bearer abc.def.ghi");
    expect(opciones.body).toBe('{"cupon":"BICI10"}');
  });

  it("una respuesta sin cuerpo (204) devuelve null", async () => {
    window.fetch = jasmine.createSpy("fetch").and.returnValue(Promise.resolve(respuesta_api(204, null)));
    expect(await pedir("/productos/1", "DELETE", undefined, "t")).toBeNull();
  });

  it("si el backend responde error, lanza el mensaje que envía", async () => {
    window.fetch = jasmine
      .createSpy("fetch")
      .and.returnValue(Promise.resolve(respuesta_api(409, { message: "Stock insuficiente de Casco" })));

    let mensaje = "";
    try {
      await pedir("/boletas", "POST", {}, "t");
    } catch (error) {
      mensaje = error.message;
    }
    expect(mensaje).toBe("Stock insuficiente de Casco");
  });

  it("guarda el código de estado en el error", async () => {
    window.fetch = jasmine.createSpy("fetch").and.returnValue(Promise.resolve(respuesta_api(401, null)));
    let atrapado = null;
    try {
      await pedir("/auth/perfil", "GET", undefined, "vencido");
    } catch (error) {
      atrapado = error;
    }
    expect(atrapado.estado).toBe(401);
    expect(atrapado.message).toContain("sesión");
  });

  it("si el backend está apagado avisa que no hay conexión", async () => {
    window.fetch = jasmine.createSpy("fetch").and.returnValue(Promise.reject(new TypeError("Failed to fetch")));
    let atrapado = null;
    try {
      await pedir("/productos", "GET");
    } catch (error) {
      atrapado = error;
    }
    expect(atrapado.message).toContain("No se pudo conectar");
    expect(atrapado.estado).toBe(0);
  });
});

describe("api: mensajes y adaptación", () => {
  it("mensaje_de_error usa el mensaje del backend o uno según el código", () => {
    expect(mensaje_de_error(400, { message: "El RUN no es válido" })).toBe("El RUN no es válido");
    expect(mensaje_de_error(403, null)).toContain("permiso");
    expect(mensaje_de_error(404, null)).toContain("No se encontró");
    expect(mensaje_de_error(500, null)).toContain("500");
  });

  it("crear_cabeceras solo agrega Authorization si hay token", () => {
    expect(crear_cabeceras(null).Authorization).toBeUndefined();
    expect(crear_cabeceras("x").Authorization).toBe("Bearer x");
  });

  it("adaptar_producto deja la categoría como texto y guarda su id", () => {
    const adaptado = adaptar_producto(productos_backend()[0]);
    expect(adaptado.categoria).toBe("Bicicletas");
    expect(adaptado.categoriaId).toBe(1);
  });
});

describe("api: rutas de cada función", () => {
  const fetch_original = window.fetch;
  let falso;

  beforeEach(() => {
    falso = crear_fetch_falso({
      "GET /productos": { estado: 200, datos: productos_backend() },
      "GET /productos/1": { estado: 200, datos: productos_backend()[0] },
    });
    window.fetch = falso;
  });

  afterEach(() => {
    window.fetch = fetch_original;
  });

  it("obtener_productos adapta todos los productos", async () => {
    const lista = await obtener_productos();
    expect(lista.length).toBe(11);
    expect(lista[10].categoria).toBe("Accesorios");
  });

  it("obtener_producto pide uno por id", async () => {
    const producto = await obtener_producto(1);
    expect(producto.codigo).toBe("BIC-001");
  });

  const casos = [
    ["iniciar_sesion_api", () => iniciar_sesion_api("a@gmail.com", "x"), "POST", "/auth/login"],
    ["registrar_api", () => registrar_api({}), "POST", "/auth/registro"],
    ["renovar_token_api", () => renovar_token_api("t"), "POST", "/auth/renovar"],
    ["guardar_producto (nuevo)", () => guardar_producto({ codigo: "X" }, "t"), "POST", "/productos"],
    ["guardar_producto (editar)", () => guardar_producto({ id: 4 }, "t"), "PUT", "/productos/4"],
    ["eliminar_producto", () => eliminar_producto(4, "t"), "DELETE", "/productos/4"],
    ["obtener_categorias", () => obtener_categorias(), "GET", "/categorias"],
    ["guardar_categoria (nueva)", () => guardar_categoria({ nombre: "Ropa" }, "t"), "POST", "/categorias"],
    ["guardar_categoria (editar)", () => guardar_categoria({ id: 2 }, "t"), "PUT", "/categorias/2"],
    ["eliminar_categoria", () => eliminar_categoria(2, "t"), "DELETE", "/categorias/2"],
    ["obtener_usuarios", () => obtener_usuarios("t"), "GET", "/usuarios"],
    ["guardar_usuario (nuevo)", () => guardar_usuario({}, "t"), "POST", "/usuarios"],
    ["guardar_usuario (editar)", () => guardar_usuario({ id: 3 }, "t"), "PUT", "/usuarios/3"],
    ["eliminar_usuario", () => eliminar_usuario(3, "t"), "DELETE", "/usuarios/3"],
    ["crear_boleta", () => crear_boleta({}, "t"), "POST", "/boletas"],
    ["obtener_mis_boletas", () => obtener_mis_boletas("t"), "GET", "/boletas/mias"],
    ["obtener_boletas", () => obtener_boletas("t"), "GET", "/boletas"],
    ["obtener_boleta", () => obtener_boleta(5, "t"), "GET", "/boletas/5"],
    ["cambiar_estado_boleta", () => cambiar_estado_boleta(5, "Despachada", "t"), "PUT", "/boletas/5/estado"],
  ];

  casos.forEach((caso) => {
    it(caso[0] + " usa " + caso[2] + " " + caso[3], async () => {
      try {
        await caso[1]();
      } catch (error) {
        expect(error.estado).toBe(404);
      }
      const llamada = falso.llamadas[0];
      expect(llamada.metodo).toBe(caso[2]);
      expect(llamada.url).toBe(API_URL + caso[3]);
    });
  });
});
