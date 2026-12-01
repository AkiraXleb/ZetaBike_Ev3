import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import {
  productos_prueba,
  categorias_prueba,
  boletas_prueba,
  sesion_prueba,
  token_prueba,
  crear_fetch_falso,
  productos_backend,
  cumple,
} from "../data/datos_prueba";
import App from "../App";
import Inicio from "./Inicio";
import Productos from "./Productos";
import DetalleProducto from "./DetalleProducto";
import Carrito from "./Carrito";
import Registro from "./Registro";
import Login from "./Login";
import MisCompras from "./MisCompras";
import Contacto from "./Contacto";
import Nosotros from "./Nosotros";
import Blog from "./Blog";
import BlogDetalle from "./BlogDetalle";
import NoEncontrada from "./NoEncontrada";

const productos = productos_prueba;
const mtb = productos.find((p) => p.codigo === "BIC-001");
const casco = productos.find((p) => p.codigo === "ACC-001");

// Dibuja una página que lee la URL (useParams / useLocation) en la ruta indicada
function dibujar_en_ruta(ruta, patron, elemento) {
  render(
    <MemoryRouter initialEntries={[ruta]}>
      <Routes>
        <Route path={patron} element={elemento} />
      </Routes>
    </MemoryRouter>
  );
}

describe("página Inicio", () => {
  it("muestra los 4 productos destacados", () => {
    render(<MemoryRouter><Inicio productos={productos} cargando={false} alAgregar={() => {}} /></MemoryRouter>);
    expect(screen.getByText("Productos destacados")).toBeTruthy();
    expect(screen.getAllByRole("button", { name: "Añadir al carrito" }).length).toBe(4);
  });

  it("mientras llega el catálogo muestra Cargando y si falla el error", () => {
    render(<MemoryRouter><Inicio productos={[]} cargando={true} alAgregar={() => {}} /></MemoryRouter>);
    expect(screen.getByText("Cargando productos...")).toBeTruthy();
  });

  it("si el backend no responde muestra el mensaje de error", () => {
    render(<MemoryRouter><Inicio productos={[]} cargando={false} error="No se pudo conectar con el servidor." alAgregar={() => {}} /></MemoryRouter>);
    expect(screen.getByText("No se pudo conectar con el servidor.")).toBeTruthy();
  });
});

describe("página Productos", () => {
  it("parte mostrando los 11 productos", () => {
    dibujar_en_ruta("/productos", "/productos", <Productos productos={productos} categorias={categorias_prueba} cargando={false} alAgregar={() => {}} />);
    expect(screen.getAllByRole("button", { name: "Añadir al carrito" }).length).toBe(11);
  });

  it("filtra por categoría al pulsar un botón de filtro", () => {
    dibujar_en_ruta("/productos", "/productos", <Productos productos={productos} categorias={categorias_prueba} cargando={false} alAgregar={() => {}} />);

    fireEvent.click(screen.getByRole("button", { name: "Accesorios" }));

    expect(screen.getAllByRole("button", { name: "Añadir al carrito" }).length).toBe(4);
    expect(screen.getByRole("button", { name: "Accesorios" }).className).toContain("activo");
  });

  it("ordena por precio de menor a mayor", () => {
    dibujar_en_ruta("/productos", "/productos", <Productos productos={productos} categorias={categorias_prueba} cargando={false} alAgregar={() => {}} />);

    fireEvent.change(screen.getByLabelText("Ordenar productos"), { target: { value: "menor-precio" } });

    const nombres = screen.getAllByRole("heading", { level: 3 });
    expect(nombres[0].textContent).toBe("Cámara de Aire Aro 26");
  });

  it("toma la categoría inicial de la URL (?categoria=)", () => {
    dibujar_en_ruta("/productos?categoria=Repuestos", "/productos", <Productos productos={productos} categorias={categorias_prueba} cargando={false} alAgregar={() => {}} />);
    expect(screen.getAllByRole("button", { name: "Añadir al carrito" }).length).toBe(3);
  });
});

describe("página DetalleProducto", () => {
  it("usa el código de la URL para mostrar el producto", () => {
    dibujar_en_ruta("/producto/BIC-001", "/producto/:codigo", <DetalleProducto productos={productos} cargando={false} alAgregar={() => {}} />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Bicicleta MTB Aro 29");
    expect(screen.getByText("$249.990")).toBeTruthy();
  });

  it("añade la cantidad elegida con el selector", () => {
    const alAgregar = jasmine.createSpy("alAgregar");
    dibujar_en_ruta("/producto/BIC-001", "/producto/:codigo", <DetalleProducto productos={productos} cargando={false} alAgregar={alAgregar} />);

    fireEvent.click(screen.getByLabelText("Aumentar cantidad"));
    fireEvent.click(screen.getAllByRole("button", { name: "Añadir al carrito" })[0]);

    expect(alAgregar).toHaveBeenCalledWith(mtb, 2);
  });

  it("muestra los productos relacionados de la misma categoría", () => {
    dibujar_en_ruta("/producto/BIC-001", "/producto/:codigo", <DetalleProducto productos={productos} cargando={false} alAgregar={() => {}} />);
    expect(screen.getAllByRole("button", { name: "Añadir al carrito" }).length).toBe(4);
  });

  it("muestra el stock y no deja agregar si está agotado", () => {
    const sin_stock = productos.map((p) => (p.codigo === "BIC-001" ? { ...p, stock: 0 } : p));
    dibujar_en_ruta("/producto/BIC-001", "/producto/:codigo", <DetalleProducto productos={sin_stock} cargando={false} alAgregar={() => {}} />);
    expect(screen.getByText("Stock disponible: 0")).toBeTruthy();
    expect(screen.getByText("Sin stock por ahora")).toBeTruthy();
    expect(screen.getAllByRole("button", { name: "Añadir al carrito" })[0].disabled).toBe(true);
  });

  it("mientras carga el catálogo muestra Cargando producto", () => {
    dibujar_en_ruta("/producto/BIC-001", "/producto/:codigo", <DetalleProducto productos={[]} cargando={true} alAgregar={() => {}} />);
    expect(screen.getByText("Cargando producto...")).toBeTruthy();
  });

  it("avisa cuando el código no existe", () => {
    dibujar_en_ruta("/producto/XXX-999", "/producto/:codigo", <DetalleProducto productos={productos} cargando={false} alAgregar={() => {}} />);
    expect(screen.getByText("El producto solicitado no existe.")).toBeTruthy();
  });
});

describe("página Carrito", () => {
  const items = [
    { ...mtb, cantidad: 1 },
    { ...casco, cantidad: 2 },
  ];

  function dibujar(lista, funciones, sesion) {
    render(
      <MemoryRouter>
        <Carrito
          items={lista}
          sesion={sesion === undefined ? sesion_prueba("CLIENTE") : sesion}
          alCambiarCantidad={funciones.alCambiarCantidad || (() => {})}
          alEliminar={funciones.alEliminar || (() => {})}
          alVaciar={funciones.alVaciar || (() => {})}
          alComprar={funciones.alComprar || (() => Promise.resolve(boletas_prueba[0]))}
        />
      </MemoryRouter>
    );
  }

  it("muestra un mensaje si el carrito está vacío", () => {
    dibujar([], {});
    expect(screen.getByText("Tu carrito está vacío.")).toBeTruthy();
  });

  it("muestra una fila por producto y el total", () => {
    dibujar(items, {});
    expect(screen.getByText("Bicicleta MTB Aro 29")).toBeTruthy();
    expect(screen.getByText("Casco de Ciclismo")).toBeTruthy();
    expect(screen.getByText("$299.970")).toBeTruthy();
  });

  it("avisa hacia arriba al eliminar y al vaciar", () => {
    const alEliminar = jasmine.createSpy("alEliminar");
    const alVaciar = jasmine.createSpy("alVaciar");
    dibujar(items, { alEliminar: alEliminar, alVaciar: alVaciar });

    fireEvent.click(screen.getAllByRole("button", { name: "Eliminar" })[0]);
    fireEvent.click(screen.getByRole("button", { name: "Vaciar carrito" }));

    expect(alEliminar).toHaveBeenCalledWith("BIC-001");
    expect(alVaciar).toHaveBeenCalled();
  });

  it("sin sesión no deja pagar y ofrece iniciar sesión", () => {
    dibujar(items, {}, null);
    expect(screen.queryByRole("button", { name: "Pagar" })).toBeNull();
    expect(screen.getByText("Para pagar debes iniciar sesión. Tu carrito se mantiene guardado.")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Iniciar sesión" }).getAttribute("href")).toBe("/login");
  });

  it("al pagar envía la compra y muestra la boleta creada por el backend", async () => {
    const alComprar = jasmine.createSpy("alComprar").and.returnValue(Promise.resolve(boletas_prueba[0]));
    dibujar(items, { alComprar: alComprar });

    fireEvent.click(screen.getByRole("button", { name: "Pagar" }));

    await waitFor(() => expect(screen.getByText(/Compra realizada/)).toBeTruthy());
    expect(alComprar).toHaveBeenCalledWith("");
    expect(screen.getByText(/Compra realizada/).textContent).toContain("Boleta N° 2");
    expect(screen.getByText(/Compra realizada/).textContent).toContain("$22.491");
  });

  it("si el backend rechaza la compra muestra el motivo", async () => {
    const alComprar = jasmine
      .createSpy("alComprar")
      .and.returnValue(Promise.reject(new Error("Stock insuficiente de Casco de Ciclismo (quedan 1)")));
    dibujar(items, { alComprar: alComprar });

    fireEvent.click(screen.getByRole("button", { name: "Pagar" }));

    await waitFor(() => expect(screen.getByText("Stock insuficiente de Casco de Ciclismo (quedan 1)")).toBeTruthy());
    expect(screen.queryByText(/Compra realizada/)).toBeNull();
  });
});

describe("página Registro", () => {
  function dibujar(alRegistrar, sesion) {
    render(
      <MemoryRouter>
        <Registro sesion={sesion || null} alRegistrar={alRegistrar || (() => Promise.resolve())} />
      </MemoryRouter>
    );
  }

  function llenar() {
    fireEvent.change(screen.getByLabelText("RUT"), { target: { value: "12345678-5" } });
    fireEvent.change(screen.getByLabelText("Nombre completo"), { target: { value: "Juan López" } });
    fireEvent.change(screen.getByLabelText("Correo"), { target: { value: "juan@duoc.cl" } });
    fireEvent.change(screen.getByLabelText("Contraseña"), { target: { value: "bici123" } });
    fireEvent.change(screen.getByLabelText("Repite la contraseña"), { target: { value: "bici123" } });
  }

  it("muestra los errores si se envía vacío", () => {
    dibujar();
    fireEvent.click(screen.getByRole("button", { name: "Registrarme" }));
    expect(screen.getByText("El RUT ingresado no es válido (formato: 12345678-5).")).toBeTruthy();
    expect(screen.getByText("El nombre debe tener al menos 3 letras y no contener números.")).toBeTruthy();
    expect(screen.getByText("La contraseña debe tener al menos 6 caracteres.")).toBeTruthy();
  });

  it("con datos válidos envía el registro al backend", async () => {
    const alRegistrar = jasmine.createSpy("alRegistrar").and.returnValue(Promise.resolve());
    dibujar(alRegistrar);
    llenar();
    fireEvent.click(screen.getByRole("button", { name: "Registrarme" }));

    await waitFor(() => cumple(alRegistrar.calls.count() > 0));
    expect(alRegistrar).toHaveBeenCalledWith({
      run: "12345678-5",
      nombre: "Juan López",
      email: "juan@duoc.cl",
      password: "bici123",
    });
  });

  it("muestra el error del backend (por ejemplo, correo repetido)", async () => {
    const alRegistrar = jasmine
      .createSpy("alRegistrar")
      .and.returnValue(Promise.reject(new Error("Ya existe un usuario con el correo juan@duoc.cl")));
    dibujar(alRegistrar);
    llenar();
    fireEvent.click(screen.getByRole("button", { name: "Registrarme" }));

    await waitFor(() => expect(screen.getByText("Ya existe un usuario con el correo juan@duoc.cl")).toBeTruthy());
  });

  it("con la sesión iniciada muestra la bienvenida", () => {
    dibujar(undefined, sesion_prueba("CLIENTE"));
    expect(screen.getByText(/Bienvenido a ZetaBikes, Usuario CLIENTE/)).toBeTruthy();
  });

  it("Limpiar borra los campos y los errores", () => {
    dibujar();
    fireEvent.change(screen.getByLabelText("RUT"), { target: { value: "123" } });
    fireEvent.click(screen.getByRole("button", { name: "Registrarme" }));
    fireEvent.click(screen.getByRole("button", { name: "Limpiar" }));

    expect(screen.getByLabelText("RUT").value).toBe("");
    expect(document.body.innerHTML).not.toContain("no es válido");
  });
});

describe("página Login", () => {
  function dibujar(alIniciarSesion, sesion) {
    render(
      <MemoryRouter>
        <Login sesion={sesion || null} alIniciarSesion={alIniciarSesion || (() => Promise.resolve())} />
      </MemoryRouter>
    );
  }

  it("exige correo y contraseña", () => {
    const alIniciarSesion = jasmine.createSpy("alIniciarSesion");
    dibujar(alIniciarSesion);
    fireEvent.click(screen.getByRole("button", { name: "Ingresar" }));
    expect(screen.getByText("Ingresa tu correo.")).toBeTruthy();
    expect(alIniciarSesion).not.toHaveBeenCalled();
  });

  it("envía correo y contraseña", async () => {
    const alIniciarSesion = jasmine.createSpy("alIniciarSesion").and.returnValue(Promise.resolve());
    dibujar(alIniciarSesion);
    fireEvent.change(screen.getByLabelText("Correo"), { target: { value: " admin@zetabikes.cl " } });
    fireEvent.change(screen.getByLabelText("Contraseña"), { target: { value: "admin123" } });
    fireEvent.click(screen.getByRole("button", { name: "Ingresar" }));
    await waitFor(() => cumple(alIniciarSesion.calls.count() > 0));
    expect(alIniciarSesion).toHaveBeenCalledWith("admin@zetabikes.cl", "admin123");
  });

  it("muestra el error si las credenciales son incorrectas", async () => {
    const alIniciarSesion = jasmine
      .createSpy("alIniciarSesion")
      .and.returnValue(Promise.reject(new Error("Correo o contraseña incorrectos")));
    dibujar(alIniciarSesion);
    fireEvent.change(screen.getByLabelText("Correo"), { target: { value: "x@gmail.com" } });
    fireEvent.change(screen.getByLabelText("Contraseña"), { target: { value: "mala" } });
    fireEvent.click(screen.getByRole("button", { name: "Ingresar" }));
    await waitFor(() => expect(screen.getByText("Correo o contraseña incorrectos")).toBeTruthy());
  });

  it("con sesión muestra el acceso que corresponde a cada rol", () => {
    dibujar(undefined, sesion_prueba("ADMINISTRADOR"));
    expect(screen.getByRole("link", { name: "Ir al panel de administración" }).getAttribute("href")).toBe("/admin");
  });

  it("al cliente lo envía a la tienda y al vendedor a su panel", () => {
    const { unmount } = render(
      <MemoryRouter>
        <Login sesion={sesion_prueba("CLIENTE")} alIniciarSesion={() => {}} />
      </MemoryRouter>
    );
    expect(screen.getByRole("link", { name: "Ir a la tienda" })).toBeTruthy();
    unmount();
    dibujar(undefined, sesion_prueba("VENDEDOR"));
    expect(screen.getByRole("link", { name: "Ir al panel de vendedor" }).getAttribute("href")).toBe("/admin/productos");
  });
});

describe("página MisCompras", () => {
  const fetch_original = window.fetch;

  afterEach(() => {
    window.fetch = fetch_original;
  });

  it("pide las boletas con el token y las muestra", async () => {
    window.fetch = crear_fetch_falso({ "GET /boletas/mias": { estado: 200, datos: boletas_prueba } });
    const sesion = sesion_prueba("CLIENTE");
    render(<MemoryRouter><MisCompras sesion={sesion} alErrorApi={() => {}} /></MemoryRouter>);

    await waitFor(() => expect(screen.getByText("Boleta N° 2")).toBeTruthy());
    expect(screen.getByText("Boleta N° 1")).toBeTruthy();
    expect(window.fetch.llamadas[0].opciones.headers.Authorization).toBe("Bearer " + sesion.token);
  });

  it("sin compras invita a ver productos", async () => {
    window.fetch = crear_fetch_falso({ "GET /boletas/mias": { estado: 200, datos: [] } });
    render(<MemoryRouter><MisCompras sesion={sesion_prueba("CLIENTE")} alErrorApi={() => {}} /></MemoryRouter>);
    await waitFor(() => expect(screen.getByText("Todavía no tienes compras.")).toBeTruthy());
  });

  it("si el token venció avisa a App con el error", async () => {
    window.fetch = crear_fetch_falso({ "GET /boletas/mias": { estado: 401, datos: null } });
    const alErrorApi = jasmine.createSpy("alErrorApi");
    render(<MemoryRouter><MisCompras sesion={sesion_prueba("CLIENTE")} alErrorApi={alErrorApi} /></MemoryRouter>);
    await waitFor(() => cumple(alErrorApi.calls.count() > 0));
    expect(alErrorApi.calls.mostRecent().args[0].estado).toBe(401);
  });
});

describe("página Contacto", () => {
  function dibujar() {
    render(<MemoryRouter><Contacto /></MemoryRouter>);
  }

  it("exige nombre y comentario", () => {
    dibujar();
    fireEvent.click(screen.getByRole("button", { name: "Enviar mensaje" }));
    expect(screen.getByText("El nombre es obligatorio (máximo 100 caracteres).")).toBeTruthy();
    expect(screen.getByText("El comentario es obligatorio (máximo 500 caracteres).")).toBeTruthy();
  });

  it("rechaza un correo de un dominio no permitido", () => {
    dibujar();
    fireEvent.change(screen.getByLabelText("Nombre completo"), { target: { value: "Ana" } });
    fireEvent.change(screen.getByLabelText("Correo (opcional)"), { target: { value: "ana@hotmail.com" } });
    fireEvent.change(screen.getByLabelText("Comentario"), { target: { value: "Hola" } });
    fireEvent.click(screen.getByRole("button", { name: "Enviar mensaje" }));

    expect(screen.getByText(/Ingresa un correo válido/)).toBeTruthy();
  });

  it("con datos válidos muestra el agradecimiento y vacía los campos", () => {
    dibujar();
    fireEvent.change(screen.getByLabelText("Nombre completo"), { target: { value: "Ana" } });
    fireEvent.change(screen.getByLabelText("Comentario"), { target: { value: "¿Tienen cadenas de 9 velocidades?" } });
    fireEvent.click(screen.getByRole("button", { name: "Enviar mensaje" }));

    expect(screen.getByText("¡Gracias Ana! Recibimos tu mensaje y te responderemos pronto.")).toBeTruthy();
    expect(screen.getByLabelText("Comentario").value).toBe("");
  });

  it("Limpiar borra los campos y los errores", () => {
    dibujar();
    fireEvent.change(screen.getByLabelText("Nombre completo"), { target: { value: "Ana" } });
    fireEvent.click(screen.getByRole("button", { name: "Enviar mensaje" }));
    fireEvent.click(screen.getByRole("button", { name: "Limpiar" }));

    expect(screen.getByLabelText("Nombre completo").value).toBe("");
    expect(document.body.innerHTML).not.toContain("obligatorio");
  });
});

describe("páginas informativas", () => {
  it("Nosotros presenta al dueño del taller", () => {
    render(<Nosotros />);
    expect(screen.getByText("Sobre ZetaBikes")).toBeTruthy();
    expect(screen.getByText("Jonathan Zúñiga")).toBeTruthy();
  });
  it("el blog lista los 2 artículos con su enlace", () => {
    render(<MemoryRouter><Blog /></MemoryRouter>);
    const enlaces = screen.getAllByRole("link", { name: "Ver caso" });
    expect(enlaces.length).toBe(2);
    expect(enlaces[1].getAttribute("href")).toBe("/blog/mantencion-cadena");
  });

  it("muestra el artículo cuyo id viene en la URL", () => {
    dibujar_en_ruta("/blog/mantencion-cadena", "/blog/:id", <BlogDetalle />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Mantención básica: cómo cuidar la cadena de tu bicicleta");
  });

  it("avisa cuando el artículo no existe", () => {
    dibujar_en_ruta("/blog/no-existe", "/blog/:id", <BlogDetalle />);
    expect(screen.getByText("El artículo solicitado no existe.")).toBeTruthy();
  });

  it("muestra la página de no encontrada", () => {
    render(<MemoryRouter><NoEncontrada /></MemoryRouter>);
    expect(screen.getByText("Página no encontrada")).toBeTruthy();
  });
});

// Flujos completos de App con un backend falso (fetch) y localStorage real
describe("App completa (integración con la API)", () => {
  const fetch_original = window.fetch;
  let falso;

  function rutas_base() {
    return {
      "GET /productos": { estado: 200, datos: productos_backend() },
      "GET /categorias": { estado: 200, datos: categorias_prueba },
    };
  }

  function preparar_backend(rutas) {
    falso = crear_fetch_falso(rutas);
    window.fetch = falso;
  }

  beforeEach(() => {
    localStorage.clear();
    preparar_backend(rutas_base());
  });

  afterEach(() => {
    localStorage.clear();
    window.fetch = fetch_original;
  });

  function dibujar_app(ruta) {
    render(
      <MemoryRouter initialEntries={[ruta]}>
        <App />
      </MemoryRouter>
    );
  }

  function boton_carrito() {
    return screen.getByRole("link", { name: /Carrito/ });
  }

  async function esperar_catalogo() {
    await waitFor(() => screen.getAllByRole("button", { name: "Añadir al carrito" }));
  }

  it("carga los productos desde el backend al abrir la página", async () => {
    dibujar_app("/productos");
    await esperar_catalogo();
    expect(screen.getAllByRole("button", { name: "Añadir al carrito" }).length).toBe(11);
    expect(falso.llamadas[0].url).toBe("http://localhost:8080/api/v1/productos");
  });

  it("si el backend está apagado muestra el aviso", async () => {
    window.fetch = jasmine.createSpy("fetch").and.returnValue(Promise.reject(new TypeError("Failed to fetch")));
    dibujar_app("/");
    await waitFor(() => expect(screen.getByText(/No se pudo conectar con el servidor/)).toBeTruthy());
  });

  it("añadir un producto actualiza el encabezado, muestra el aviso y guarda en localStorage", async () => {
    dibujar_app("/");
    await esperar_catalogo();
    expect(boton_carrito().textContent).toContain("Carrito (0)");

    fireEvent.click(screen.getAllByRole("button", { name: "Añadir al carrito" })[0]);

    expect(boton_carrito().textContent).toContain("Carrito (1)");
    expect(screen.getByRole("status").textContent).toContain("Bicicleta MTB Aro 29");
    expect(JSON.parse(localStorage.getItem("carrito_bicicletas"))[0].codigo).toBe("BIC-001");

    fireEvent.click(screen.getByLabelText("Close alert"));
    expect(document.body.innerHTML).not.toContain("Producto añadido al carrito");
  });

  it("cambiar cantidades y eliminar actualiza el encabezado", () => {
    localStorage.setItem("carrito_bicicletas", JSON.stringify([{ ...casco, cantidad: 2 }]));
    dibujar_app("/carrito");
    expect(boton_carrito().textContent).toContain("Carrito (2)");

    fireEvent.click(screen.getByLabelText("Aumentar cantidad"));
    expect(boton_carrito().textContent).toContain("Carrito (3)");

    fireEvent.click(screen.getByRole("button", { name: "Eliminar" }));
    expect(boton_carrito().textContent).toContain("Carrito (0)");
    expect(screen.getByText("Tu carrito está vacío.")).toBeTruthy();
  });

  it("Vaciar carrito deja el carrito en 0", () => {
    localStorage.setItem("carrito_bicicletas", JSON.stringify([{ ...casco, cantidad: 2 }, { ...mtb, cantidad: 1 }]));
    dibujar_app("/carrito");
    fireEvent.click(screen.getByRole("button", { name: "Vaciar carrito" }));
    expect(boton_carrito().textContent).toContain("Carrito (0)");
  });

  it("iniciar sesión guarda el token en localStorage y cambia el encabezado", async () => {
    const respuesta = sesion_prueba("CLIENTE");
    const rutas = rutas_base();
    rutas["POST /auth/login"] = { estado: 200, datos: respuesta };
    preparar_backend(rutas);
    dibujar_app("/login");

    fireEvent.change(screen.getByLabelText("Correo"), { target: { value: "prueba@zetabikes.cl" } });
    fireEvent.change(screen.getByLabelText("Contraseña"), { target: { value: "cliente123" } });
    fireEvent.click(screen.getByRole("button", { name: "Ingresar" }));

    await waitFor(() => expect(screen.getByRole("button", { name: "Cerrar sesión" })).toBeTruthy());
    expect(JSON.parse(localStorage.getItem("sesion_zetabikes")).token).toBe(respuesta.token);
    expect(screen.getByRole("link", { name: "Mis compras" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Cerrar sesión" }));
    expect(localStorage.getItem("sesion_zetabikes")).toBeNull();
    expect(screen.getByRole("link", { name: "Iniciar sesión" })).toBeTruthy();
  });

  it("registrarse deja la sesión iniciada", async () => {
    const rutas = rutas_base();
    rutas["POST /auth/registro"] = { estado: 201, datos: sesion_prueba("CLIENTE") };
    preparar_backend(rutas);
    dibujar_app("/registro");

    fireEvent.change(screen.getByLabelText("RUT"), { target: { value: "19011022-2" } });
    fireEvent.change(screen.getByLabelText("Nombre completo"), { target: { value: "Benjamín Godoy" } });
    fireEvent.change(screen.getByLabelText("Correo"), { target: { value: "benja@gmail.com" } });
    fireEvent.change(screen.getByLabelText("Contraseña"), { target: { value: "bici123" } });
    fireEvent.change(screen.getByLabelText("Repite la contraseña"), { target: { value: "bici123" } });
    fireEvent.click(screen.getByRole("button", { name: "Registrarme" }));

    await waitFor(() => expect(screen.getByText(/Bienvenido a ZetaBikes/)).toBeTruthy());
    expect(localStorage.getItem("sesion_zetabikes")).not.toBeNull();
  });

  it("la sesión se mantiene al recargar y se renueva el token", async () => {
    const guardada = sesion_prueba("CLIENTE");
    const renovada = { token: token_prueba("CLIENTE", 120), usuario: guardada.usuario };
    localStorage.setItem("sesion_zetabikes", JSON.stringify(guardada));
    const rutas = rutas_base();
    rutas["POST /auth/renovar"] = { estado: 200, datos: renovada };
    preparar_backend(rutas);

    dibujar_app("/");

    expect(screen.getByText(/Hola, Usuario/)).toBeTruthy();
    await waitFor(() => cumple(JSON.parse(localStorage.getItem("sesion_zetabikes")).token === renovada.token));
  });

  it("si el backend rechaza el token guardado (401), se cierra la sesión", async () => {
    localStorage.setItem("sesion_zetabikes", JSON.stringify(sesion_prueba("CLIENTE")));
    const rutas = rutas_base();
    rutas["POST /auth/renovar"] = { estado: 401, datos: null };
    preparar_backend(rutas);

    dibujar_app("/");

    await waitFor(() => expect(screen.getByText("Tu sesión expiró. Vuelve a iniciar sesión.")).toBeTruthy());
    expect(localStorage.getItem("sesion_zetabikes")).toBeNull();
    fireEvent.click(screen.getAllByLabelText("Close alert")[0]);
    expect(screen.queryByText("Tu sesión expiró. Vuelve a iniciar sesión.")).toBeNull();
  });

  it("una sesión con token vencido no se carga", () => {
    const vencida = sesion_prueba("CLIENTE");
    vencida.token = token_prueba("CLIENTE", -10);
    localStorage.setItem("sesion_zetabikes", JSON.stringify(vencida));
    dibujar_app("/");
    expect(screen.getByRole("link", { name: "Iniciar sesión" })).toBeTruthy();
  });

  it("compra completa con sesión: envía items y cupón, vacía el carrito y recarga el stock", async () => {
    localStorage.setItem("sesion_zetabikes", JSON.stringify(sesion_prueba("CLIENTE")));
    localStorage.setItem("carrito_bicicletas", JSON.stringify([{ ...mtb, cantidad: 1 }]));
    const rutas = rutas_base();
    rutas["POST /auth/renovar"] = { estado: 200, datos: sesion_prueba("CLIENTE") };
    rutas["POST /boletas"] = { estado: 201, datos: { ...boletas_prueba[0], id: 7, total: 174993 } };
    preparar_backend(rutas);
    dibujar_app("/carrito");
    await waitFor(() => screen.getByText("Bicicleta MTB Aro 29"));

    fireEvent.change(screen.getByLabelText("Cupón de descuento"), { target: { value: "BICI30" } });
    fireEvent.click(screen.getByRole("button", { name: "Aplicar" }));
    fireEvent.click(screen.getByRole("button", { name: "Pagar" }));

    await waitFor(() => expect(screen.getByText(/Compra realizada/)).toBeTruthy());
    expect(screen.getByText(/Compra realizada/).textContent).toContain("Boleta N° 7");
    expect(boton_carrito().textContent).toContain("Carrito (0)");
    await waitFor(() => cumple(localStorage.getItem("carrito_bicicletas") === "[]"));

    const compra = falso.llamadas.find((l) => l.metodo === "POST" && l.url.endsWith("/boletas"));
    expect(JSON.parse(compra.opciones.body)).toEqual({ cupon: "BICI30", items: [{ productoId: 1, cantidad: 1 }] });
  });

  it("si la compra falla por sesión vencida, se cierra la sesión", async () => {
    localStorage.setItem("sesion_zetabikes", JSON.stringify(sesion_prueba("CLIENTE")));
    localStorage.setItem("carrito_bicicletas", JSON.stringify([{ ...casco, cantidad: 1 }]));
    const rutas = rutas_base();
    rutas["POST /auth/renovar"] = { estado: 200, datos: sesion_prueba("CLIENTE") };
    rutas["POST /boletas"] = { estado: 401, datos: null };
    preparar_backend(rutas);
    dibujar_app("/carrito");

    fireEvent.click(screen.getByRole("button", { name: "Pagar" }));

    await waitFor(() => expect(screen.getByText("Tu sesión expiró. Vuelve a iniciar sesión.")).toBeTruthy());
    expect(screen.getByText("Para pagar debes iniciar sesión. Tu carrito se mantiene guardado.")).toBeTruthy();
  });

  it("el cliente no puede entrar al panel de administración", () => {
    localStorage.setItem("sesion_zetabikes", JSON.stringify(sesion_prueba("CLIENTE")));
    dibujar_app("/admin/usuarios");
    expect(screen.getByText("Acceso no permitido")).toBeTruthy();
  });

  it("sin sesión, Mis compras pide iniciar sesión", () => {
    dibujar_app("/mis-compras");
    expect(screen.getByText("Debes iniciar sesión")).toBeTruthy();
  });

  it("el vendedor que entra a la tienda ve su lista de productos del panel, sin pie de página", async () => {
    localStorage.setItem("sesion_zetabikes", JSON.stringify(sesion_prueba("VENDEDOR")));
    dibujar_app("/");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Productos");
    expect(screen.queryByRole("button", { name: "+ Nuevo producto" })).toBeNull();
    expect(document.querySelector("footer")).toBeNull();
    await waitFor(() => expect(screen.getByText("Bicicleta MTB Aro 29")).toBeTruthy());
  });

  it("el vendedor tampoco llega a usuarios escribiendo la dirección", () => {
    localStorage.setItem("sesion_zetabikes", JSON.stringify(sesion_prueba("VENDEDOR")));
    dibujar_app("/admin/usuarios");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Productos");
    expect(screen.queryByText("RUT")).toBeNull();
  });

  it("el administrador entra a su resumen", async () => {
    localStorage.setItem("sesion_zetabikes", JSON.stringify(sesion_prueba("ADMINISTRADOR")));
    const rutas = rutas_base();
    rutas["GET /boletas"] = { estado: 200, datos: boletas_prueba };
    rutas["GET /usuarios"] = { estado: 200, datos: [sesion_prueba("ADMINISTRADOR").usuario] };
    preparar_backend(rutas);
    dibujar_app("/admin");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Resumen");
    await waitFor(() => expect(screen.getByText("$48.471")).toBeTruthy());
  });

  it("una ruta desconocida muestra la página de no encontrada", () => {
    dibujar_app("/no-existe");
    expect(screen.getByText("Página no encontrada")).toBeTruthy();
  });
});
