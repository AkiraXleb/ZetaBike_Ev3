import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import {
  productos_prueba,
  categorias_prueba,
  boletas_prueba,
  sesion_prueba,
  crear_fetch_falso,
  cumple,
} from "../../data/datos_prueba";
import PanelResumen from "./PanelResumen";
import PanelProductos from "./PanelProductos";
import PanelProductoDetalle from "./PanelProductoDetalle";
import PanelOrdenes from "./PanelOrdenes";
import PanelOrdenDetalle from "./PanelOrdenDetalle";
import PanelUsuarios from "./PanelUsuarios";
import PanelCategorias from "./PanelCategorias";

const admin = sesion_prueba("ADMINISTRADOR");
const vendedor = sesion_prueba("VENDEDOR");

// Páginas del panel con un backend falso (window.fetch reemplazado en cada prueba)
const fetch_original = window.fetch;
let falso;

function preparar_backend(rutas) {
  falso = crear_fetch_falso(rutas);
  window.fetch = falso;
}

function dibujar(elemento) {
  render(<MemoryRouter>{elemento}</MemoryRouter>);
}

function dibujar_en_ruta(ruta, patron, elemento) {
  render(
    <MemoryRouter initialEntries={[ruta]}>
      <Routes>
        <Route path={patron} element={elemento} />
      </Routes>
    </MemoryRouter>
  );
}

function llamada(metodo, ruta) {
  return falso.llamadas.find((l) => l.metodo === metodo && l.url.endsWith(ruta));
}

afterEach(() => {
  window.fetch = fetch_original;
});

describe("PanelProductos (administrador)", () => {
  let alRecargar;

  function dibujar_admin() {
    alRecargar = jasmine.createSpy("alRecargar");
    dibujar(
      <PanelProductos
        sesion={admin}
        productos={productos_prueba}
        categorias={categorias_prueba}
        cargando={false}
        error=""
        alRecargar={alRecargar}
        alErrorApi={() => {}}
      />
    );
  }

  it("lista los 11 productos con sus acciones", () => {
    preparar_backend({});
    dibujar_admin();
    expect(screen.getAllByRole("button", { name: "Editar" }).length).toBe(11);
    expect(screen.getAllByRole("link", { name: "Ver" })[0].getAttribute("href")).toBe("/admin/productos/1");
  });

  it("crea un producto con POST y recarga el catálogo", async () => {
    preparar_backend({ "POST /productos": { estado: 201, datos: { id: 12 } } });
    dibujar_admin();

    fireEvent.click(screen.getByRole("button", { name: "+ Nuevo producto" }));
    fireEvent.change(screen.getByLabelText("Código"), { target: { value: "ACC-005" } });
    fireEvent.change(screen.getByLabelText("Nombre"), { target: { value: "Bombín de mano" } });
    fireEvent.change(screen.getByLabelText("Precio"), { target: { value: "9990" } });
    fireEvent.change(screen.getByLabelText("Stock"), { target: { value: "7" } });
    fireEvent.change(screen.getByLabelText("Categoría"), { target: { value: "3" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));

    await waitFor(() => expect(screen.getByText("Producto ACC-005 guardado.")).toBeTruthy());
    const enviada = llamada("POST", "/productos");
    expect(enviada.opciones.headers.Authorization).toBe("Bearer " + admin.token);
    expect(JSON.parse(enviada.opciones.body).categoria).toEqual({ id: 3 });
    expect(alRecargar).toHaveBeenCalled();
    expect(screen.queryByText("Nuevo producto")).toBeNull();
  });

  it("edita un producto con PUT", async () => {
    preparar_backend({ "PUT /productos/8": { estado: 200, datos: {} } });
    dibujar_admin();

    fireEvent.click(screen.getAllByRole("button", { name: "Editar" })[7]);
    expect(screen.getByLabelText("Nombre").value).toBe("Casco de Ciclismo");
    fireEvent.change(screen.getByLabelText("Stock"), { target: { value: "3" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));

    await waitFor(() => cumple(llamada("PUT", "/productos/8") !== undefined));
    expect(JSON.parse(llamada("PUT", "/productos/8").opciones.body).stock).toBe(3);
  });

  it("Cancelar cierra el formulario", () => {
    preparar_backend({});
    dibujar_admin();
    fireEvent.click(screen.getByRole("button", { name: "+ Nuevo producto" }));
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(screen.getByRole("button", { name: "+ Nuevo producto" })).toBeTruthy();
  });

  it("eliminar pide confirmación; con No no se borra", () => {
    preparar_backend({});
    dibujar_admin();
    fireEvent.click(screen.getAllByRole("button", { name: "Eliminar" })[0]);
    expect(screen.getByText("¿Eliminar?")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "No" }));
    expect(screen.queryByText("¿Eliminar?")).toBeNull();
    expect(falso.llamadas.length).toBe(0);
  });

  it("con Sí envía DELETE", async () => {
    preparar_backend({ "DELETE /productos/1": { estado: 204, datos: null } });
    dibujar_admin();
    fireEvent.click(screen.getAllByRole("button", { name: "Eliminar" })[0]);
    fireEvent.click(screen.getByRole("button", { name: "Sí" }));
    await waitFor(() => expect(screen.getByText("Producto BIC-001 eliminado.")).toBeTruthy());
    expect(alRecargar).toHaveBeenCalled();
  });

  it("si el backend no deja eliminar (vendido), muestra el motivo y se puede cerrar", async () => {
    preparar_backend({
      "DELETE /productos/1": { estado: 409, datos: { message: "No se puede eliminar Bicicleta MTB Aro 29: aparece en boletas emitidas" } },
    });
    dibujar_admin();
    fireEvent.click(screen.getAllByRole("button", { name: "Eliminar" })[0]);
    fireEvent.click(screen.getByRole("button", { name: "Sí" }));
    await waitFor(() => expect(screen.getByText(/aparece en boletas emitidas/)).toBeTruthy());
    fireEvent.click(screen.getByLabelText("Close alert"));
    expect(screen.queryByText(/aparece en boletas emitidas/)).toBeNull();
  });

  it("si falla al guardar muestra el error del backend", async () => {
    preparar_backend({ "POST /productos": { estado: 409, datos: { message: "Ya existe un producto con el código BIC-001" } } });
    dibujar_admin();
    fireEvent.click(screen.getByRole("button", { name: "+ Nuevo producto" }));
    fireEvent.change(screen.getByLabelText("Código"), { target: { value: "BIC-001" } });
    fireEvent.change(screen.getByLabelText("Nombre"), { target: { value: "Repetida" } });
    fireEvent.change(screen.getByLabelText("Precio"), { target: { value: "1000" } });
    fireEvent.change(screen.getByLabelText("Stock"), { target: { value: "1" } });
    fireEvent.change(screen.getByLabelText("Categoría"), { target: { value: "1" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    await waitFor(() => expect(screen.getByText("Ya existe un producto con el código BIC-001")).toBeTruthy());
  });
});

describe("PanelProductos (vendedor)", () => {
  it("solo puede ver: sin Nuevo, Editar ni Eliminar; el stock bajo se marca en rojo", () => {
    const pocos = productos_prueba.map((p) => (p.codigo === "BIC-001" ? { ...p, stock: 2 } : p));
    dibujar(
      <PanelProductos sesion={vendedor} productos={pocos} categorias={categorias_prueba} cargando={false} error="" alRecargar={() => {}} alErrorApi={() => {}} />
    );
    expect(screen.getAllByRole("link", { name: "Ver" }).length).toBe(11);
    expect(screen.queryByRole("button", { name: "+ Nuevo producto" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Editar" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Eliminar" })).toBeNull();
    expect(document.querySelectorAll(".stock_bajo").length).toBe(1);
  });
});

describe("PanelProductoDetalle", () => {
  it("muestra los datos del producto del id de la URL", () => {
    dibujar_en_ruta("/admin/productos/8", "/admin/productos/:id", <PanelProductoDetalle sesion={vendedor} productos={productos_prueba} cargando={false} />);
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe("Casco de Ciclismo");
    expect(screen.getByText("20 unidades")).toBeTruthy();
  });

  it("marca el stock bajo", () => {
    const pocos = productos_prueba.map((p) => (p.id === 8 ? { ...p, stock: 1 } : p));
    dibujar_en_ruta("/admin/productos/8", "/admin/productos/:id", <PanelProductoDetalle sesion={vendedor} productos={pocos} cargando={false} />);
    expect(screen.getByText("1 unidades").className).toBe("stock_bajo");
  });

  it("avisa si el producto no existe", () => {
    dibujar_en_ruta("/admin/productos/99", "/admin/productos/:id", <PanelProductoDetalle sesion={vendedor} productos={productos_prueba} cargando={false} />);
    expect(screen.getByText("El producto no existe.")).toBeTruthy();
  });
});

describe("PanelOrdenes", () => {
  it("lista las órdenes y filtra por estado", async () => {
    preparar_backend({ "GET /boletas": { estado: 200, datos: boletas_prueba } });
    dibujar(<PanelOrdenes sesion={vendedor} alErrorApi={() => {}} />);

    await waitFor(() => screen.getByText("20-11-2026 15:30"));
    expect(screen.getAllByRole("link", { name: "Ver detalle" }).length).toBe(2);

    fireEvent.change(screen.getByLabelText("Filtrar por estado"), { target: { value: "Entregada" } });
    expect(screen.getAllByRole("link", { name: "Ver detalle" }).length).toBe(1);

    fireEvent.change(screen.getByLabelText("Filtrar por estado"), { target: { value: "Anulada" } });
    expect(screen.getByText("No hay órdenes para mostrar.")).toBeTruthy();
  });

  it("si el backend responde 403 muestra que no hay permiso", async () => {
    preparar_backend({ "GET /boletas": { estado: 403, datos: null } });
    const alErrorApi = jasmine.createSpy("alErrorApi");
    dibujar(<PanelOrdenes sesion={vendedor} alErrorApi={alErrorApi} />);
    await waitFor(() => expect(screen.getByText("No tienes permiso para realizar esta acción.")).toBeTruthy());
    expect(alErrorApi).toHaveBeenCalled();
  });
});

describe("PanelOrdenDetalle", () => {
  it("el administrador cambia el estado con PUT y se recarga el stock", async () => {
    preparar_backend({
      "GET /boletas/2": { estado: 200, datos: boletas_prueba[0] },
      "PUT /boletas/2/estado": { estado: 200, datos: { ...boletas_prueba[0], estado: "Despachada" } },
    });
    const alRecargar = jasmine.createSpy("alRecargar");
    dibujar_en_ruta("/admin/ordenes/2", "/admin/ordenes/:id", <PanelOrdenDetalle sesion={admin} alRecargar={alRecargar} alErrorApi={() => {}} />);

    await waitFor(() => expect(screen.getByText("Boleta N° 2")).toBeTruthy());
    expect(screen.getByRole("button", { name: "Actualizar estado" }).disabled).toBe(true);

    fireEvent.change(screen.getByLabelText("Nuevo estado"), { target: { value: "Despachada" } });
    fireEvent.click(screen.getByRole("button", { name: "Actualizar estado" }));

    await waitFor(() => expect(screen.getByText("Estado actualizado a Despachada.")).toBeTruthy());
    expect(JSON.parse(llamada("PUT", "/boletas/2/estado").opciones.body)).toEqual({ estado: "Despachada" });
    expect(alRecargar).toHaveBeenCalled();
  });

  it("muestra el error si el backend no permite el cambio", async () => {
    preparar_backend({
      "GET /boletas/2": { estado: 200, datos: boletas_prueba[0] },
      "PUT /boletas/2/estado": { estado: 409, datos: { message: "La boleta ya está anulada" } },
    });
    dibujar_en_ruta("/admin/ordenes/2", "/admin/ordenes/:id", <PanelOrdenDetalle sesion={admin} alRecargar={() => {}} alErrorApi={() => {}} />);
    await waitFor(() => expect(screen.getByText("Boleta N° 2")).toBeTruthy());
    fireEvent.change(screen.getByLabelText("Nuevo estado"), { target: { value: "Anulada" } });
    fireEvent.click(screen.getByRole("button", { name: "Actualizar estado" }));
    await waitFor(() => expect(screen.getByText("La boleta ya está anulada")).toBeTruthy());
  });

  it("el vendedor ve el detalle pero no puede cambiar el estado", async () => {
    preparar_backend({ "GET /boletas/2": { estado: 200, datos: boletas_prueba[0] } });
    dibujar_en_ruta("/admin/ordenes/2", "/admin/ordenes/:id", <PanelOrdenDetalle sesion={vendedor} alRecargar={() => {}} alErrorApi={() => {}} />);
    await waitFor(() => expect(screen.getByText("Boleta N° 2")).toBeTruthy());
    expect(screen.queryByRole("button", { name: "Actualizar estado" })).toBeNull();
  });

  it("si la orden no existe muestra el aviso", async () => {
    preparar_backend({});
    dibujar_en_ruta("/admin/ordenes/99", "/admin/ordenes/:id", <PanelOrdenDetalle sesion={vendedor} alRecargar={() => {}} alErrorApi={() => {}} />);
    await waitFor(() => expect(screen.getByText("No se encontró lo solicitado.")).toBeTruthy());
  });
});

describe("PanelUsuarios", () => {
  const usuarios = [
    admin.usuario,
    { id: 2, run: "19011022-2", nombre: "Cliente de Prueba", email: "cliente@gmail.com", rol: "CLIENTE" },
  ];

  it("lista los usuarios; el administrador no puede eliminarse a sí mismo", async () => {
    preparar_backend({ "GET /usuarios": { estado: 200, datos: usuarios } });
    dibujar(<PanelUsuarios sesion={admin} alErrorApi={() => {}} />);
    await waitFor(() => expect(screen.getByText("cliente@gmail.com")).toBeTruthy());
    expect(screen.getAllByRole("button", { name: "Editar" }).length).toBe(2);
    expect(screen.getAllByRole("button", { name: "Eliminar" }).length).toBe(1);
  });

  it("crea un usuario y vuelve a pedir la lista", async () => {
    preparar_backend({
      "GET /usuarios": { estado: 200, datos: usuarios },
      "POST /usuarios": { estado: 201, datos: {} },
    });
    dibujar(<PanelUsuarios sesion={admin} alErrorApi={() => {}} />);
    await waitFor(() => expect(screen.getByText("cliente@gmail.com")).toBeTruthy());

    fireEvent.click(screen.getByRole("button", { name: "+ Nuevo usuario" }));
    fireEvent.change(screen.getByLabelText("RUT"), { target: { value: "12345678-5" } });
    fireEvent.change(screen.getByLabelText("Nombre"), { target: { value: "Vendedora Nueva" } });
    fireEvent.change(screen.getByLabelText("Correo"), { target: { value: "vende@zetabikes.cl" } });
    fireEvent.change(screen.getByLabelText("Contraseña"), { target: { value: "clave123" } });
    fireEvent.change(screen.getByLabelText("Rol"), { target: { value: "VENDEDOR" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));

    await waitFor(() => expect(screen.getByText("Usuario vende@zetabikes.cl guardado.")).toBeTruthy());
    expect(JSON.parse(llamada("POST", "/usuarios").opciones.body).rol).toBe("VENDEDOR");
    expect(falso.llamadas.filter((l) => l.metodo === "GET").length).toBe(2);
  });

  it("edita (PUT), cancela y elimina con confirmación", async () => {
    preparar_backend({
      "GET /usuarios": { estado: 200, datos: usuarios },
      "PUT /usuarios/2": { estado: 200, datos: {} },
      "DELETE /usuarios/2": { estado: 204, datos: null },
    });
    dibujar(<PanelUsuarios sesion={admin} alErrorApi={() => {}} />);
    await waitFor(() => expect(screen.getByText("cliente@gmail.com")).toBeTruthy());

    fireEvent.click(screen.getAllByRole("button", { name: "Editar" })[1]);
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    fireEvent.click(screen.getAllByRole("button", { name: "Editar" })[1]);
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    await waitFor(() => cumple(llamada("PUT", "/usuarios/2") !== undefined));

    fireEvent.click(screen.getByRole("button", { name: "Eliminar" }));
    fireEvent.click(screen.getByRole("button", { name: "No" }));
    fireEvent.click(screen.getByRole("button", { name: "Eliminar" }));
    fireEvent.click(screen.getByRole("button", { name: "Sí" }));
    await waitFor(() => expect(screen.getByText("Usuario cliente@gmail.com eliminado.")).toBeTruthy());
    fireEvent.click(screen.getByLabelText("Close alert"));
  });

  it("muestra los errores del backend al guardar, eliminar o cargar", async () => {
    preparar_backend({
      "GET /usuarios": { estado: 200, datos: usuarios },
      "PUT /usuarios/2": { estado: 409, datos: { message: "Ya existe un usuario con el correo x" } },
      "DELETE /usuarios/2": { estado: 409, datos: { message: "No se puede eliminar" } },
    });
    dibujar(<PanelUsuarios sesion={admin} alErrorApi={() => {}} />);
    await waitFor(() => expect(screen.getByText("cliente@gmail.com")).toBeTruthy());
    fireEvent.click(screen.getAllByRole("button", { name: "Editar" })[1]);
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    await waitFor(() => expect(screen.getByText("Ya existe un usuario con el correo x")).toBeTruthy());
    fireEvent.click(screen.getByRole("button", { name: "Eliminar" }));
    fireEvent.click(screen.getByRole("button", { name: "Sí" }));
    await waitFor(() => expect(screen.getByText("No se puede eliminar")).toBeTruthy());
  });

  it("si no puede cargar la lista muestra el error", async () => {
    preparar_backend({ "GET /usuarios": { estado: 403, datos: null } });
    dibujar(<PanelUsuarios sesion={admin} alErrorApi={() => {}} />);
    await waitFor(() => expect(screen.getByText("No tienes permiso para realizar esta acción.")).toBeTruthy());
  });
});

describe("PanelCategorias", () => {
  let alRecargar;

  function dibujar_categorias() {
    alRecargar = jasmine.createSpy("alRecargar");
    dibujar(
      <PanelCategorias sesion={admin} productos={productos_prueba} categorias={categorias_prueba} alRecargar={alRecargar} alErrorApi={() => {}} />
    );
  }

  it("muestra cuántos productos tiene cada categoría", () => {
    preparar_backend({});
    dibujar_categorias();
    const filas = screen.getAllByRole("row");
    expect(filas.length).toBe(4);
    expect(filas[3].textContent).toContain("Accesorios4");
  });

  it("no acepta nombres muy cortos", () => {
    preparar_backend({});
    dibujar_categorias();
    fireEvent.click(screen.getByRole("button", { name: "Agregar" }));
    expect(screen.getByText("El nombre debe tener al menos 3 caracteres.")).toBeTruthy();
  });

  it("agrega una categoría con POST", async () => {
    preparar_backend({ "POST /categorias": { estado: 201, datos: { id: 4, nombre: "Ropa" } } });
    dibujar_categorias();
    fireEvent.change(screen.getByLabelText("Nombre de la categoría"), { target: { value: "Ropa" } });
    fireEvent.click(screen.getByRole("button", { name: "Agregar" }));
    await waitFor(() => expect(screen.getByText("Categoría Ropa guardada.")).toBeTruthy());
    expect(alRecargar).toHaveBeenCalled();
  });

  it("renombra con PUT y se puede cancelar la edición", async () => {
    preparar_backend({ "PUT /categorias/2": { estado: 200, datos: {} } });
    dibujar_categorias();
    fireEvent.click(screen.getAllByRole("button", { name: "Editar" })[1]);
    expect(screen.getByLabelText("Nombre de la categoría").value).toBe("Repuestos");
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(screen.getByLabelText("Nombre de la categoría").value).toBe("");

    fireEvent.click(screen.getAllByRole("button", { name: "Editar" })[1]);
    fireEvent.change(screen.getByLabelText("Nombre de la categoría"), { target: { value: "Piezas" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    await waitFor(() => cumple(llamada("PUT", "/categorias/2") !== undefined));
  });

  it("si la categoría tiene productos, muestra el motivo del backend", async () => {
    preparar_backend({
      "DELETE /categorias/1": { estado: 409, datos: { message: "No se puede eliminar Bicicletas: tiene productos asociados" } },
      "DELETE /categorias/3": { estado: 204, datos: null },
      "POST /categorias": { estado: 409, datos: { message: "Ya existe la categoría Repuestos" } },
    });
    dibujar_categorias();
    fireEvent.click(screen.getAllByRole("button", { name: "Eliminar" })[0]);
    await waitFor(() => expect(screen.getByText(/tiene productos asociados/)).toBeTruthy());
    fireEvent.click(screen.getAllByRole("button", { name: "Eliminar" })[2]);
    await waitFor(() => expect(screen.getByText("Categoría Accesorios eliminada.")).toBeTruthy());
    fireEvent.change(screen.getByLabelText("Nombre de la categoría"), { target: { value: "Repuestos" } });
    fireEvent.click(screen.getByRole("button", { name: "Agregar" }));
    await waitFor(() => expect(screen.getByText("Ya existe la categoría Repuestos")).toBeTruthy());
  });
});

describe("PanelResumen", () => {
  it("muestra los totales y los productos con poco stock", async () => {
    preparar_backend({
      "GET /boletas": { estado: 200, datos: [...boletas_prueba, { ...boletas_prueba[1], id: 3, estado: "Anulada" }] },
      "GET /usuarios": { estado: 200, datos: [admin.usuario] },
    });
    const pocos = productos_prueba.map((p) => (p.codigo === "BIC-003" ? { ...p, stock: 2 } : p));
    dibujar(<PanelResumen sesion={admin} productos={pocos} alErrorApi={() => {}} />);
    await waitFor(() => expect(screen.getByText("$48.471")).toBeTruthy());
    expect(screen.getByRole("link", { name: "Bicicleta de Ruta Aro 700" })).toBeTruthy();
  });

  it("sin stock bajo lo indica, y muestra el error si falla", async () => {
    preparar_backend({});
    dibujar(<PanelResumen sesion={admin} productos={productos_prueba.filter((p) => p.stock >= 5)} alErrorApi={() => {}} />);
    expect(screen.getByText("Todos los productos tienen stock suficiente.")).toBeTruthy();
    await waitFor(() => expect(screen.getByText("No se encontró lo solicitado.")).toBeTruthy());
  });
});
