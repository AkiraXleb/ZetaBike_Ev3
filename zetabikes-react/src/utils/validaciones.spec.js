import {
  validar_nombre,
  calcular_dv,
  validar_run,
  validar_correo,
  validar_registro,
  validar_contacto,
  validar_password,
  validar_login,
  validar_producto,
  validar_usuario,
} from "./validaciones";

// Pruebas de las validaciones de formularios
describe("validar_nombre", () => {
  it("acepta un nombre de 3 o más letras", () => {
    expect(validar_nombre("Juan López")).toBe(true);
    expect(validar_nombre("Ana")).toBe(true);
  });

  it("rechaza nombres muy cortos, vacíos o con números", () => {
    expect(validar_nombre("Al")).toBe(false);
    expect(validar_nombre("   ")).toBe(false);
    expect(validar_nombre("Juan2")).toBe(false);
  });
});

describe("RUT chileno (módulo 11)", () => {
  it("calcula el dígito verificador, incluidos los casos k y 0", () => {
    expect(calcular_dv("12345678")).toBe("5");
    expect(calcular_dv("10000013")).toBe("k");
    expect(calcular_dv("10000004")).toBe("0");
  });

  it("acepta un RUT con dígito verificador correcto", () => {
    expect(validar_run("12345678-5")).toBe(true);
    expect(validar_run("7654321-6")).toBe(true);
  });

  it("acepta la K en mayúscula o minúscula y RUT con puntos", () => {
    expect(validar_run("10000013-K")).toBe(true);
    expect(validar_run("10000013-k")).toBe(true);
    expect(validar_run("12.345.678-5")).toBe(true);
  });

  it("rechaza un dígito verificador incorrecto", () => {
    expect(validar_run("12345678-9")).toBe(false);
  });

  it("rechaza formatos inválidos: sin guion, muy corto o con letras", () => {
    expect(validar_run("123456785")).toBe(false);
    expect(validar_run("123456-0")).toBe(false);
    expect(validar_run("abc-1")).toBe(false);
  });
});

describe("validar_correo", () => {
  it("acepta solo los dominios del enunciado", () => {
    expect(validar_correo("ana@duoc.cl")).toBe(true);
    expect(validar_correo("profe@profesor.duoc.cl")).toBe(true);
    expect(validar_correo("juan@gmail.com")).toBe(true);
  });

  it("rechaza otros dominios o un correo sin @", () => {
    expect(validar_correo("juan@hotmail.com")).toBe(false);
    expect(validar_correo("juan.gmail.com")).toBe(false);
  });
});

describe("validar_registro", () => {
  const validos = {
    run: " 12345678-5 ",
    nombre: "Juan López",
    email: "juan@duoc.cl",
    password: "bici123",
    confirmacion: "bici123",
  };

  it("devuelve un error por cada campo inválido", () => {
    const errores = validar_registro({ run: "", nombre: "", email: "", password: "", confirmacion: "x" });
    expect(errores.run).toContain("RUT");
    expect(errores.nombre).toContain("3 letras");
    expect(errores.email).toContain("@duoc.cl");
    expect(errores.password).toContain("6 caracteres");
    expect(errores.confirmacion).toBe("Las contraseñas no coinciden.");
  });

  it("devuelve un objeto vacío si los datos son válidos", () => {
    expect(validar_registro(validos)).toEqual({});
  });

  it("detecta solo la confirmación distinta", () => {
    expect(validar_registro({ ...validos, confirmacion: "otra123" })).toEqual({
      confirmacion: "Las contraseñas no coinciden.",
    });
  });
});

describe("validar_password y validar_login", () => {
  it("la contraseña necesita 6 caracteres o más", () => {
    expect(validar_password("12345")).toBe(false);
    expect(validar_password("123456")).toBe(true);
  });

  it("el login exige correo y contraseña", () => {
    const errores = validar_login({ email: "  ", password: "" });
    expect(errores.email).toBe("Ingresa tu correo.");
    expect(errores.password).toBe("Ingresa tu contraseña.");
    expect(validar_login({ email: "a@gmail.com", password: "x" })).toEqual({});
  });
});

describe("validar_producto", () => {
  const valido = { codigo: "ACC-005", nombre: "Bombín", precio: "9990", stock: "0", categoriaId: "3" };

  it("acepta un producto completo (stock 0 es válido)", () => {
    expect(validar_producto(valido)).toEqual({});
  });

  it("marca cada campo con problema", () => {
    const errores = validar_producto({ codigo: " ", nombre: "ab", precio: "0", stock: "-1", categoriaId: "" });
    expect(Object.keys(errores).length).toBe(5);
  });

  it("el stock vacío o el precio con letras no son válidos", () => {
    expect(validar_producto({ ...valido, stock: "" }).stock).toBeDefined();
    expect(validar_producto({ ...valido, precio: "abc" }).precio).toBeDefined();
  });
});

describe("validar_usuario", () => {
  const valido = { run: "12345678-5", nombre: "Ana Pérez", email: "ana@zetabikes.cl", password: "clave123" };

  it("acepta cualquier dominio de correo (lo crea el administrador)", () => {
    expect(validar_usuario(valido, false)).toEqual({});
  });

  it("al crear exige contraseña", () => {
    expect(validar_usuario({ ...valido, password: "" }, false).password).toContain("6 caracteres");
  });

  it("al editar la contraseña puede quedar vacía, pero si se escribe debe ser válida", () => {
    expect(validar_usuario({ ...valido, password: "" }, true)).toEqual({});
    expect(validar_usuario({ ...valido, password: "123" }, true).password).toBeDefined();
  });

  it("rechaza RUT, nombre y correo inválidos", () => {
    const errores = validar_usuario({ run: "1-1", nombre: "A1", email: "sin-arroba", password: "clave123" }, false);
    expect(errores.run).toBeDefined();
    expect(errores.nombre).toBeDefined();
    expect(errores.email).toBe("Ingresa un correo válido.");
  });
});

describe("validar_contacto", () => {
  it("exige nombre y comentario, pero el correo es opcional", () => {
    const errores = validar_contacto({ nombre: "", correo: "", comentario: "" });
    expect(errores.nombre).toContain("obligatorio");
    expect(errores.comentario).toContain("obligatorio");
    expect(errores.correo).toBe(undefined);
  });

  it("si se escribe un correo, debe ser de un dominio permitido", () => {
    const errores = validar_contacto({ nombre: "Ana", correo: "ana@hotmail.com", comentario: "Hola" });
    expect(errores.correo).toContain("@duoc.cl");
  });

  it("rechaza un comentario de más de 500 caracteres", () => {
    const largo = "a".repeat(501);
    const errores = validar_contacto({ nombre: "Ana", correo: "", comentario: largo });
    expect(errores.comentario).toContain("500");
  });

  it("con datos correctos no hay errores", () => {
    expect(validar_contacto({ nombre: "Ana", correo: "ana@gmail.com", comentario: "Hola" })).toEqual({});
  });
});
