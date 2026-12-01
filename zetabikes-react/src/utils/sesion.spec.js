import {
  leer_vencimiento,
  token_vigente,
  guardar_sesion,
  cargar_sesion,
  borrar_sesion,
  tiene_rol,
  nombre_rol,
  ROLES,
} from "./sesion";
import { token_prueba, sesion_prueba } from "../data/datos_prueba";

// Pruebas de la sesión: lectura del token, localStorage (mock) y roles
describe("lectura del token JWT", () => {
  it("lee la fecha de vencimiento (exp) en milisegundos", () => {
    const token = "a." + btoa(JSON.stringify({ exp: 2000000000 })) + ".b";
    expect(leer_vencimiento(token)).toBe(2000000000000);
  });

  it("un token dañado se considera vencido", () => {
    expect(leer_vencimiento("no-es-un-token")).toBe(0);
    expect(token_vigente("no-es-un-token", Date.now())).toBe(false);
  });

  it("distingue un token vigente de uno vencido", () => {
    expect(token_vigente(token_prueba(ROLES.CLIENTE, 60), Date.now())).toBe(true);
    expect(token_vigente(token_prueba(ROLES.CLIENTE, -5), Date.now())).toBe(false);
  });
});

describe("sesión en localStorage", () => {
  let almacenMock;

  beforeEach(() => {
    almacenMock = jasmine.createSpyObj("almacen", ["getItem", "setItem", "removeItem"]);
  });

  it("guarda la sesión como texto JSON", () => {
    const sesion = sesion_prueba(ROLES.ADMIN);
    guardar_sesion(almacenMock, sesion);
    expect(almacenMock.setItem).toHaveBeenCalledWith("sesion_zetabikes", JSON.stringify(sesion));
  });

  it("recupera una sesión vigente", () => {
    const sesion = sesion_prueba(ROLES.VENDEDOR);
    almacenMock.getItem.and.returnValue(JSON.stringify(sesion));
    expect(cargar_sesion(almacenMock, Date.now())).toEqual(sesion);
  });

  it("sin nada guardado devuelve null", () => {
    almacenMock.getItem.and.returnValue(null);
    expect(cargar_sesion(almacenMock, Date.now())).toBeNull();
  });

  it("si el token venció, borra la sesión y devuelve null", () => {
    const sesion = sesion_prueba(ROLES.CLIENTE);
    sesion.token = token_prueba(ROLES.CLIENTE, -1);
    almacenMock.getItem.and.returnValue(JSON.stringify(sesion));
    expect(cargar_sesion(almacenMock, Date.now())).toBeNull();
    expect(almacenMock.removeItem).toHaveBeenCalledWith("sesion_zetabikes");
  });

  it("si lo guardado está dañado devuelve null", () => {
    almacenMock.getItem.and.returnValue("{dañado");
    expect(cargar_sesion(almacenMock, Date.now())).toBeNull();
  });

  it("borrar_sesion elimina la clave", () => {
    borrar_sesion(almacenMock);
    expect(almacenMock.removeItem).toHaveBeenCalledWith("sesion_zetabikes");
  });
});

describe("roles", () => {
  it("tiene_rol revisa el rol del usuario logueado", () => {
    const vendedor = sesion_prueba(ROLES.VENDEDOR);
    expect(tiene_rol(vendedor, [ROLES.ADMIN, ROLES.VENDEDOR])).toBe(true);
    expect(tiene_rol(vendedor, [ROLES.ADMIN])).toBe(false);
    expect(tiene_rol(null, [ROLES.CLIENTE])).toBe(false);
  });

  it("nombre_rol muestra el rol en palabras", () => {
    expect(nombre_rol("ADMINISTRADOR")).toBe("Administrador");
    expect(nombre_rol("VENDEDOR")).toBe("Vendedor");
    expect(nombre_rol("CLIENTE")).toBe("Cliente");
  });
});
