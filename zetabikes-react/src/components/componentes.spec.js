import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { productos_prueba, categorias_prueba, sesion_prueba, boletas_prueba } from "../data/datos_prueba";
import BotonEnlace from "./atomos/BotonEnlace";
import Antetitulo from "./atomos/Antetitulo";
import TarjetaProducto from "./moleculas/TarjetaProducto";
import SelectorCantidad from "./moleculas/SelectorCantidad";
import CampoFormulario from "./moleculas/CampoFormulario";
import FilaCarrito from "./moleculas/FilaCarrito";
import Encabezado from "./organismos/Encabezado";
import ListaProductos from "./organismos/ListaProductos";
import ResumenCarrito from "./organismos/ResumenCarrito";
import RutaProtegida from "./organismos/RutaProtegida";
import MenuPanel from "./organismos/MenuPanel";
import MarcoPanel from "./organismos/MarcoPanel";
import EstadoCarga from "./moleculas/EstadoCarga";
import DetalleOrden from "./organismos/DetalleOrden";
import FormularioProducto from "./organismos/FormularioProducto";
import FormularioUsuario from "./organismos/FormularioUsuario";

const productos = productos_prueba;

const mtb = productos.find((p) => p.codigo === "BIC-001");
const casco = productos.find((p) => p.codigo === "ACC-001");

// Los componentes con Link necesitan un router: en las pruebas se usa MemoryRouter
function dibujar(componente) {
  render(<MemoryRouter>{componente}</MemoryRouter>);
}

describe("átomos", () => {
  it("BotonEnlace lleva a la ruta indicada y cambia de estilo con secundario", () => {
    dibujar(
      <>
        <BotonEnlace to="/productos">Ver productos</BotonEnlace>
        <BotonEnlace to="/contacto" secundario={true}>Contáctanos</BotonEnlace>
      </>
    );
    const principal = screen.getByRole("link", { name: "Ver productos" });
    const secundario = screen.getByRole("link", { name: "Contáctanos" });
    expect(principal.getAttribute("href")).toBe("/productos");
    expect(principal.className).toBe("boton");
    expect(secundario.className).toBe("boton boton_secundario");
  });

  it("Antetitulo muestra el texto recibido por props", () => {
    render(<Antetitulo texto="Catálogo ZetaBikes" />);
    expect(screen.getByText("Catálogo ZetaBikes")).toBeTruthy();
  });
});

describe("TarjetaProducto", () => {
  it("muestra nombre, precio con formato y enlace a la ficha", () => {
    dibujar(<TarjetaProducto producto={mtb} alAgregar={() => {}} />);
    expect(screen.getByText("Bicicleta MTB Aro 29")).toBeTruthy();
    expect(screen.getByText("$249.990")).toBeTruthy();
    expect(screen.getByRole("link").getAttribute("href")).toBe("/producto/BIC-001");
  });

  it("avisa hacia arriba con el producto y cantidad 1 al pulsar Añadir al carrito", () => {
    const alAgregar = jasmine.createSpy("alAgregar");
    dibujar(<TarjetaProducto producto={mtb} alAgregar={alAgregar} />);

    fireEvent.click(screen.getByRole("button", { name: "Añadir al carrito" }));

    expect(alAgregar).toHaveBeenCalledWith(mtb, 1);
  });

  it("muestra la categoría solo si se pide con mostrarCategoria", () => {
    dibujar(<TarjetaProducto producto={casco} alAgregar={() => {}} />);
    expect(document.body.innerHTML).not.toContain("insignia_categoria");
  });

  it("con mostrarCategoria aparece la etiqueta de la categoría", () => {
    dibujar(<TarjetaProducto producto={casco} alAgregar={() => {}} mostrarCategoria={true} />);
    expect(screen.getByText("Accesorios")).toBeTruthy();
  });

  it("sin stock muestra Agotado y no deja agregar", () => {
    dibujar(<TarjetaProducto producto={{ ...casco, stock: 0 }} alAgregar={() => {}} />);
    expect(screen.getByRole("button", { name: "Agotado" }).disabled).toBe(true);
    expect(screen.queryByRole("button", { name: "Añadir al carrito" })).toBeNull();
  });
});

describe("SelectorCantidad", () => {
  it("avisa +1 y -1 al pulsar los botones", () => {
    const alCambiar = jasmine.createSpy("alCambiar");
    render(<SelectorCantidad cantidad={2} alCambiar={alCambiar} />);

    fireEvent.click(screen.getByLabelText("Aumentar cantidad"));
    fireEvent.click(screen.getByLabelText("Disminuir cantidad"));

    expect(alCambiar).toHaveBeenCalledWith(1);
    expect(alCambiar).toHaveBeenCalledWith(-1);
    expect(screen.getByText("2")).toBeTruthy();
  });

  it("deshabilita el botón - cuando la cantidad es 1", () => {
    render(<SelectorCantidad cantidad={1} alCambiar={() => {}} />);
    expect(screen.getByLabelText("Disminuir cantidad").disabled).toBe(true);
  });

  it("deshabilita el botón + al llegar al máximo (stock)", () => {
    render(<SelectorCantidad cantidad={3} maximo={3} alCambiar={() => {}} />);
    expect(screen.getByLabelText("Aumentar cantidad").disabled).toBe(true);
  });
});

describe("CampoFormulario", () => {
  it("muestra el error que recibe por props", () => {
    render(<CampoFormulario id="campo_run" etiqueta="RUT" valor="" error="El RUT no es válido" alCambiar={() => {}} />);
    expect(screen.getByLabelText("RUT")).toBeTruthy();
    expect(screen.getByText("El RUT no es válido")).toBeTruthy();
  });

  it("avisa al padre con el texto escrito", () => {
    const alCambiar = jasmine.createSpy("alCambiar");
    render(<CampoFormulario id="campo_nombre" etiqueta="Nombre" valor="" alCambiar={alCambiar} />);

    fireEvent.change(screen.getByLabelText("Nombre"), { target: { value: "Ana" } });

    expect(alCambiar).toHaveBeenCalledWith("Ana");
  });

  it("con filas se dibuja como textarea", () => {
    render(<CampoFormulario id="campo_comentario" etiqueta="Comentario" valor="" filas={5} alCambiar={() => {}} />);
    expect(screen.getByLabelText("Comentario").tagName).toBe("TEXTAREA");
  });

  it("con tipo password oculta lo que se escribe", () => {
    render(<CampoFormulario id="campo_clave" etiqueta="Contraseña" tipo="password" valor="" alCambiar={() => {}} />);
    expect(screen.getByLabelText("Contraseña").getAttribute("type")).toBe("password");
  });
});

describe("FilaCarrito", () => {
  it("muestra el subtotal y avisa los cambios usando el código del producto", () => {
    const alCambiarCantidad = jasmine.createSpy("alCambiarCantidad");
    const alEliminar = jasmine.createSpy("alEliminar");
    render(
      <table>
        <tbody>
          <FilaCarrito item={{ ...casco, cantidad: 2 }} alCambiarCantidad={alCambiarCantidad} alEliminar={alEliminar} />
        </tbody>
      </table>
    );

    expect(screen.getByText("$49.980")).toBeTruthy();
    fireEvent.click(screen.getByLabelText("Aumentar cantidad"));
    fireEvent.click(screen.getByLabelText("Disminuir cantidad"));
    fireEvent.click(screen.getByRole("button", { name: "Eliminar" }));

    expect(alCambiarCantidad).toHaveBeenCalledWith("ACC-001", 1);
    expect(alCambiarCantidad).toHaveBeenCalledWith("ACC-001", -1);
    expect(alEliminar).toHaveBeenCalledWith("ACC-001");
  });
});

describe("organismos", () => {
  it("ListaProductos con lista vacía no dibuja tarjetas", () => {
    dibujar(<ListaProductos productos={[]} alAgregar={() => {}} />);
    expect(screen.queryAllByRole("button").length).toBe(0);
  });

  it("ListaProductos dibuja una tarjeta por producto", () => {
    dibujar(<ListaProductos productos={productos.slice(0, 4)} alAgregar={() => {}} />);
    expect(screen.getAllByRole("button", { name: "Añadir al carrito" }).length).toBe(4);
  });
});

describe("ResumenCarrito", () => {
  it("aplica un cupón válido y muestra el descuento y el nuevo total", () => {
    render(<ResumenCarrito subtotal={100000} alPagar={() => {}} />);

    fireEvent.change(screen.getByLabelText("Cupón de descuento"), { target: { value: "bici20" } });
    fireEvent.click(screen.getByRole("button", { name: "Aplicar" }));

    expect(screen.getByText("Cupón aplicado: 20% de descuento.")).toBeTruthy();
    expect(screen.getByText("Descuento (20%): -$20.000")).toBeTruthy();
    expect(screen.getByText("$80.000")).toBeTruthy();
  });

  it("avisa si el cupón no existe y no descuenta nada", () => {
    render(<ResumenCarrito subtotal={100000} alPagar={() => {}} />);

    fireEvent.change(screen.getByLabelText("Cupón de descuento"), { target: { value: "GRATIS" } });
    fireEvent.click(screen.getByRole("button", { name: "Aplicar" }));

    expect(screen.getByText("El cupón ingresado no existe.")).toBeTruthy();
    expect(screen.getByText("$100.000")).toBeTruthy();
  });

  it("al pagar entrega el total con el descuento aplicado", () => {
    const alPagar = jasmine.createSpy("alPagar");
    render(<ResumenCarrito subtotal={100000} alPagar={alPagar} />);

    fireEvent.change(screen.getByLabelText("Cupón de descuento"), { target: { value: "BICI10" } });
    fireEvent.click(screen.getByRole("button", { name: "Aplicar" }));
    fireEvent.click(screen.getByRole("button", { name: "Pagar" }));

    expect(alPagar).toHaveBeenCalledWith("BICI10", 90000);
  });

  it("sin cupón aplicado se paga con cupón vacío", () => {
    const alPagar = jasmine.createSpy("alPagar");
    render(<ResumenCarrito subtotal={5000} alPagar={alPagar} />);
    fireEvent.change(screen.getByLabelText("Cupón de descuento"), { target: { value: "GRATIS" } });
    fireEvent.click(screen.getByRole("button", { name: "Aplicar" }));
    fireEvent.click(screen.getByRole("button", { name: "Pagar" }));
    expect(alPagar).toHaveBeenCalledWith("", 5000);
  });

  it("mientras se procesa el pago el botón queda deshabilitado", () => {
    render(<ResumenCarrito subtotal={5000} alPagar={() => {}} procesando={true} />);
    expect(screen.getByRole("button", { name: "Procesando..." }).disabled).toBe(true);
  });
});

describe("Encabezado según la sesión", () => {
  it("sin sesión muestra la tienda, Iniciar sesión, Registro y el carrito", () => {
    dibujar(<Encabezado unidades={3} sesion={null} alCerrarSesion={() => {}} />);
    expect(screen.getByText("🛒 Carrito (3)")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Productos" }).getAttribute("href")).toBe("/productos");
    expect(screen.getByRole("link", { name: "Iniciar sesión" }).getAttribute("href")).toBe("/login");
    expect(screen.getByRole("link", { name: "Registro" }).getAttribute("href")).toBe("/registro");
    expect(screen.queryByRole("link", { name: "Panel" })).toBeNull();
  });

  it("el cliente ve Mis compras, su nombre y Cerrar sesión, pero no el Panel", () => {
    dibujar(<Encabezado unidades={0} sesion={sesion_prueba("CLIENTE")} alCerrarSesion={() => {}} />);
    expect(screen.getByRole("link", { name: "Mis compras" })).toBeTruthy();
    expect(screen.getByText(/Hola, Usuario/)).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Panel" })).toBeNull();
    expect(screen.queryByRole("link", { name: "Iniciar sesión" })).toBeNull();
  });

  it("el administrador además ve el enlace al Panel", () => {
    dibujar(<Encabezado unidades={0} sesion={sesion_prueba("ADMINISTRADOR")} alCerrarSesion={() => {}} />);
    expect(screen.getByRole("link", { name: "Panel" }).getAttribute("href")).toBe("/admin");
    expect(screen.getByText("Administrador")).toBeTruthy();
  });

  it("el vendedor solo ve Productos y Órdenes de su panel, sin tienda ni carrito", () => {
    dibujar(<Encabezado unidades={2} sesion={sesion_prueba("VENDEDOR")} alCerrarSesion={() => {}} />);
    expect(screen.getByRole("link", { name: "Productos" }).getAttribute("href")).toBe("/admin/productos");
    expect(screen.getByRole("link", { name: "Órdenes" }).getAttribute("href")).toBe("/admin/ordenes");
    expect(screen.queryByRole("link", { name: "Home" })).toBeNull();
    expect(screen.queryByRole("link", { name: "Contacto" })).toBeNull();
    expect(screen.queryByRole("link", { name: /Carrito/ })).toBeNull();
  });

  it("Cerrar sesión avisa hacia arriba", () => {
    const alCerrarSesion = jasmine.createSpy("alCerrarSesion");
    dibujar(<Encabezado unidades={0} sesion={sesion_prueba("CLIENTE")} alCerrarSesion={alCerrarSesion} />);
    fireEvent.click(screen.getByRole("button", { name: "Cerrar sesión" }));
    expect(alCerrarSesion).toHaveBeenCalled();
  });
});

describe("RutaProtegida", () => {
  it("sin sesión pide iniciar sesión y no muestra el contenido", () => {
    dibujar(
      <RutaProtegida sesion={null} roles={["ADMINISTRADOR"]}>
        <p>Contenido secreto</p>
      </RutaProtegida>
    );
    expect(screen.getByText("Debes iniciar sesión")).toBeTruthy();
    expect(screen.queryByText("Contenido secreto")).toBeNull();
  });

  it("con un rol no permitido muestra Acceso no permitido", () => {
    dibujar(
      <RutaProtegida sesion={sesion_prueba("VENDEDOR")} roles={["ADMINISTRADOR"]}>
        <p>Contenido secreto</p>
      </RutaProtegida>
    );
    expect(screen.getByText("Acceso no permitido")).toBeTruthy();
    expect(screen.queryByText("Contenido secreto")).toBeNull();
  });

  it("con el rol correcto muestra el contenido", () => {
    dibujar(
      <RutaProtegida sesion={sesion_prueba("ADMINISTRADOR")} roles={["ADMINISTRADOR"]}>
        <p>Contenido secreto</p>
      </RutaProtegida>
    );
    expect(screen.getByText("Contenido secreto")).toBeTruthy();
  });
});

describe("MenuPanel y MarcoPanel", () => {
  it("el administrador ve las 5 opciones y la activa queda marcada", () => {
    dibujar(<MenuPanel rol="ADMINISTRADOR" activo="usuarios" />);
    expect(screen.getAllByRole("link").length).toBe(5);
    expect(screen.getByRole("link", { name: "Usuarios" }).className).toBe("activo");
  });

  it("el vendedor solo ve Productos y Órdenes", () => {
    dibujar(<MenuPanel rol="VENDEDOR" activo="productos" />);
    const enlaces = screen.getAllByRole("link");
    expect(enlaces.length).toBe(2);
    expect(enlaces[0].textContent).toBe("Productos");
    expect(enlaces[1].textContent).toBe("Órdenes");
  });

  it("MarcoPanel muestra el título y el contenido", () => {
    dibujar(
      <MarcoPanel rol="VENDEDOR" activo="ordenes" titulo="Órdenes de compra">
        <p>tabla</p>
      </MarcoPanel>
    );
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Órdenes de compra");
    expect(screen.getByText("tabla")).toBeTruthy();
  });
});

describe("EstadoCarga", () => {
  it("muestra Cargando, el error o nada", () => {
    const { rerender, container } = render(<EstadoCarga cargando={true} error="" que="productos" />);
    expect(screen.getByText("Cargando productos...")).toBeTruthy();
    rerender(<EstadoCarga cargando={false} error="Sin conexión" que="productos" />);
    expect(screen.getByText("Sin conexión")).toBeTruthy();
    rerender(<EstadoCarga cargando={false} error="" que="productos" />);
    expect(container.innerHTML).toBe("");
  });
});

describe("DetalleOrden", () => {
  it("muestra número, estado, productos y totales con descuento", () => {
    render(<DetalleOrden boleta={boletas_prueba[0]} />);
    expect(screen.getByText("Boleta N° 2")).toBeTruthy();
    expect(screen.getByText("Pagada")).toBeTruthy();
    expect(screen.getByText("Casco de Ciclismo")).toBeTruthy();
    expect(screen.getByText("Descuento (BICI10): -$2.499")).toBeTruthy();
    expect(screen.getByText("Total: $22.491")).toBeTruthy();
  });

  it("sin descuento no muestra esa línea", () => {
    render(<DetalleOrden boleta={boletas_prueba[1]} />);
    expect(screen.queryByText(/Descuento/)).toBeNull();
  });
});

describe("FormularioProducto", () => {
  it("vacío muestra los errores y no guarda", () => {
    const alGuardar = jasmine.createSpy("alGuardar");
    render(<FormularioProducto categorias={categorias_prueba} alGuardar={alGuardar} alCancelar={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    expect(screen.getByText("Elige una categoría.")).toBeTruthy();
    expect(alGuardar).not.toHaveBeenCalled();
  });

  it("nuevo: entrega el producto con la forma que espera el backend", () => {
    const alGuardar = jasmine.createSpy("alGuardar");
    render(<FormularioProducto categorias={categorias_prueba} alGuardar={alGuardar} alCancelar={() => {}} />);
    fireEvent.change(screen.getByLabelText("Código"), { target: { value: "ACC-005" } });
    fireEvent.change(screen.getByLabelText("Nombre"), { target: { value: "Bombín de mano" } });
    fireEvent.change(screen.getByLabelText("Precio"), { target: { value: "9990" } });
    fireEvent.change(screen.getByLabelText("Stock"), { target: { value: "7" } });
    fireEvent.change(screen.getByLabelText("Categoría"), { target: { value: "3" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));

    const guardado = alGuardar.calls.mostRecent().args[0];
    expect(guardado.id).toBeUndefined();
    expect(guardado.precio).toBe(9990);
    expect(guardado.stock).toBe(7);
    expect(guardado.categoria).toEqual({ id: 3 });
  });

  it("editar: parte con los datos del producto y conserva su id", () => {
    const alGuardar = jasmine.createSpy("alGuardar");
    const alCancelar = jasmine.createSpy("alCancelar");
    render(<FormularioProducto producto={casco} categorias={categorias_prueba} alGuardar={alGuardar} alCancelar={alCancelar} />);
    expect(screen.getByText("Editar producto")).toBeTruthy();
    expect(screen.getByLabelText("Nombre").value).toBe("Casco de Ciclismo");
    fireEvent.change(screen.getByLabelText("Descripción"), { target: { value: "Nuevo texto" } });
    fireEvent.change(screen.getByLabelText("Imagen (ruta en /public)"), { target: { value: "/img/acc-002.png" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(alGuardar.calls.mostRecent().args[0].id).toBe(casco.id);
    expect(alGuardar.calls.mostRecent().args[0].descripcion).toBe("Nuevo texto");
    expect(alCancelar).toHaveBeenCalled();
  });
});

describe("FormularioUsuario", () => {
  it("vacío exige RUT, nombre, correo y contraseña", () => {
    const alGuardar = jasmine.createSpy("alGuardar");
    render(<FormularioUsuario alGuardar={alGuardar} alCancelar={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    expect(document.querySelectorAll(".mensaje_error").length).toBe(4);
    expect(alGuardar).not.toHaveBeenCalled();
  });

  it("nuevo: entrega los datos con el rol elegido", () => {
    const alGuardar = jasmine.createSpy("alGuardar");
    render(<FormularioUsuario alGuardar={alGuardar} alCancelar={() => {}} />);
    fireEvent.change(screen.getByLabelText("RUT"), { target: { value: "19011022-2" } });
    fireEvent.change(screen.getByLabelText("Nombre"), { target: { value: "Ana Pérez" } });
    fireEvent.change(screen.getByLabelText("Correo"), { target: { value: "ana@zetabikes.cl" } });
    fireEvent.change(screen.getByLabelText("Contraseña"), { target: { value: "clave123" } });
    fireEvent.change(screen.getByLabelText("Rol"), { target: { value: "VENDEDOR" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    expect(alGuardar).toHaveBeenCalledWith({
      id: undefined,
      run: "19011022-2",
      nombre: "Ana Pérez",
      email: "ana@zetabikes.cl",
      password: "clave123",
      rol: "VENDEDOR",
    });
  });

  it("editar: permite guardar sin escribir contraseña", () => {
    const alGuardar = jasmine.createSpy("alGuardar");
    const usuario = sesion_prueba("CLIENTE").usuario;
    render(<FormularioUsuario usuario={usuario} alGuardar={alGuardar} alCancelar={() => {}} />);
    expect(screen.getByText("Editar usuario")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    expect(alGuardar.calls.mostRecent().args[0].password).toBe("");
    expect(alGuardar.calls.mostRecent().args[0].id).toBe(1);
  });
});
