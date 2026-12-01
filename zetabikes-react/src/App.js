import React, { useState, useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import Alert from "react-bootstrap/Alert";
import Encabezado from "./components/organismos/Encabezado";
import PieDePagina from "./components/organismos/PieDePagina";
import RutaProtegida from "./components/organismos/RutaProtegida";
import Inicio from "./paginas/Inicio";
import Productos from "./paginas/Productos";
import DetalleProducto from "./paginas/DetalleProducto";
import Carrito from "./paginas/Carrito";
import Registro from "./paginas/Registro";
import Login from "./paginas/Login";
import MisCompras from "./paginas/MisCompras";
import Nosotros from "./paginas/Nosotros";
import Blog from "./paginas/Blog";
import BlogDetalle from "./paginas/BlogDetalle";
import Contacto from "./paginas/Contacto";
import NoEncontrada from "./paginas/NoEncontrada";
import PanelResumen from "./paginas/panel/PanelResumen";
import PanelProductos from "./paginas/panel/PanelProductos";
import PanelProductoDetalle from "./paginas/panel/PanelProductoDetalle";
import PanelOrdenes from "./paginas/panel/PanelOrdenes";
import PanelOrdenDetalle from "./paginas/panel/PanelOrdenDetalle";
import PanelUsuarios from "./paginas/panel/PanelUsuarios";
import PanelCategorias from "./paginas/panel/PanelCategorias";
import {
  cargar_carrito,
  guardar_carrito,
  agregar_al_carrito,
  cambiar_cantidad,
  eliminar_item,
  contar_unidades,
} from "./utils/carrito";
import { cargar_sesion, guardar_sesion, borrar_sesion, tiene_rol, ROLES } from "./utils/sesion";
import {
  obtener_productos,
  obtener_categorias,
  iniciar_sesion_api,
  registrar_api,
  renovar_token_api,
  crear_boleta,
} from "./utils/api";

// Componente raíz: guarda carrito, sesión y catálogo, y los pasa a las páginas por props
function App() {
  // Carrito y sesión: parten con lo guardado en localStorage
  const [items, setItems] = useState(cargar_carrito(localStorage));
  const [sesion, setSesion] = useState(cargar_sesion(localStorage, Date.now()));
  const [aviso, setAviso] = useState("");
  const [aviso_sesion, setAvisoSesion] = useState("");

  // Catálogo que llega desde el backend
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error_catalogo, setErrorCatalogo] = useState("");

  // Cada vez que cambia el carrito se guarda en localStorage
  useEffect(() => {
    guardar_carrito(localStorage, items);
  }, [items]);

  // Pide productos y categorías a la API
  async function cargar_catalogo() {
    try {
      setProductos(await obtener_productos());
      setCategorias(await obtener_categorias());
      setErrorCatalogo("");
    } catch (e) {
      setErrorCatalogo(e.message);
    }
    setCargando(false);
  }

  // Al abrir la página: carga el catálogo y, si había sesión, renueva el token
  useEffect(() => {
    cargar_catalogo();
    async function renovar() {
      try {
        const nueva = await renovar_token_api(sesion.token);
        guardar_sesion(localStorage, nueva);
        setSesion(nueva);
      } catch (e) {
        manejar_error_api(e);
      }
    }
    if (sesion !== null) {
      renovar();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sesión: guardar, iniciar, registrar y cerrar
  function abrir_sesion(nueva) {
    guardar_sesion(localStorage, nueva);
    setSesion(nueva);
    setAvisoSesion("");
  }

  async function iniciar_sesion(email, password) {
    const respuesta = await iniciar_sesion_api(email, password);
    abrir_sesion(respuesta);
  }

  async function registrar(datos) {
    const respuesta = await registrar_api(datos);
    abrir_sesion(respuesta);
  }

  function cerrar_sesion() {
    borrar_sesion(localStorage);
    setSesion(null);
  }

  // Si la API responde 401 (token vencido), se cierra la sesión
  function manejar_error_api(error) {
    if (error.estado === 401) {
      cerrar_sesion();
      setAvisoSesion("Tu sesión expiró. Vuelve a iniciar sesión.");
    }
  }

  // Carrito: agregar, cambiar cantidad, eliminar y vaciar
  function agregar(producto, cantidad) {
    setItems(agregar_al_carrito(items, producto, cantidad));
    setAviso(producto.nombre + " (x" + cantidad + ")");
  }

  function cambiar(codigo, cambio) {
    setItems(cambiar_cantidad(items, codigo, cambio));
  }

  function eliminar(codigo) {
    setItems(eliminar_item(items, codigo));
  }

  function vaciar() {
    setItems([]);
  }

  // Envía la compra a la API; si sale bien vacía el carrito y recarga el stock
  async function comprar(cupon) {
    const compra = {
      cupon: cupon,
      items: items.map((item) => {
        const actual = productos.find((p) => p.codigo === item.codigo);
        return { productoId: actual ? actual.id : item.id, cantidad: item.cantidad };
      }),
    };
    try {
      const boleta = await crear_boleta(compra, sesion.token);
      setItems([]);
      cargar_catalogo();
      return boleta;
    } catch (e) {
      manejar_error_api(e);
      throw e;
    }
  }

  // Roles: el vendedor solo tiene acceso a su panel
  const es_vendedor = tiene_rol(sesion, [ROLES.VENDEDOR]);
  const admin_y_vendedor = [ROLES.ADMIN, ROLES.VENDEDOR];
  const solo_admin = [ROLES.ADMIN];

  // Páginas del panel que comparten administrador y vendedor (protegidas por rol)
  const panel_productos = (
    <RutaProtegida sesion={sesion} roles={admin_y_vendedor}>
      <PanelProductos
        sesion={sesion}
        productos={productos}
        categorias={categorias}
        cargando={cargando}
        error={error_catalogo}
        alRecargar={cargar_catalogo}
        alErrorApi={manejar_error_api}
      />
    </RutaProtegida>
  );
  const panel_producto_detalle = (
    <RutaProtegida sesion={sesion} roles={admin_y_vendedor}>
      <PanelProductoDetalle sesion={sesion} productos={productos} cargando={cargando} error={error_catalogo} />
    </RutaProtegida>
  );
  const panel_ordenes = (
    <RutaProtegida sesion={sesion} roles={admin_y_vendedor}>
      <PanelOrdenes sesion={sesion} alErrorApi={manejar_error_api} />
    </RutaProtegida>
  );
  const panel_orden_detalle = (
    <RutaProtegida sesion={sesion} roles={admin_y_vendedor}>
      <PanelOrdenDetalle sesion={sesion} alRecargar={cargar_catalogo} alErrorApi={manejar_error_api} />
    </RutaProtegida>
  );

  // Pantalla: encabezado, avisos, rutas y pie de página
  return (
    <>
      <Encabezado unidades={contar_unidades(items)} sesion={sesion} alCerrarSesion={cerrar_sesion} />
      {aviso !== "" && (
        <Alert className="aviso_carrito" role="status" dismissible onClose={() => setAviso("")}>
          <strong>Producto añadido al carrito</strong>
          {aviso}
        </Alert>
      )}
      {aviso_sesion !== "" && (
        <Alert variant="warning" className="aviso_sesion mb-0" dismissible onClose={() => setAvisoSesion("")}>
          {aviso_sesion}
        </Alert>
      )}
      <main>
        {/* ROUTER: rutas del vendedor (solo su panel) o rutas de todos los demás */}
        {es_vendedor ? (
          <Routes>
            <Route path="/admin/productos" element={panel_productos} />
            <Route path="/admin/productos/:id" element={panel_producto_detalle} />
            <Route path="/admin/ordenes" element={panel_ordenes} />
            <Route path="/admin/ordenes/:id" element={panel_orden_detalle} />
            <Route path="*" element={panel_productos} />
          </Routes>
        ) : (
          <Routes>
            <Route
              path="/"
              element={<Inicio productos={productos} cargando={cargando} error={error_catalogo} alAgregar={agregar} />}
            />
            <Route
              path="/productos"
              element={
                <Productos
                  productos={productos}
                  categorias={categorias}
                  cargando={cargando}
                  error={error_catalogo}
                  alAgregar={agregar}
                />
              }
            />
            <Route
              path="/producto/:codigo"
              element={<DetalleProducto productos={productos} cargando={cargando} alAgregar={agregar} />}
            />
            <Route
              path="/carrito"
              element={
                <Carrito
                  items={items}
                  sesion={sesion}
                  alCambiarCantidad={cambiar}
                  alEliminar={eliminar}
                  alVaciar={vaciar}
                  alComprar={comprar}
                />
              }
            />
            <Route path="/registro" element={<Registro sesion={sesion} alRegistrar={registrar} />} />
            <Route path="/login" element={<Login sesion={sesion} alIniciarSesion={iniciar_sesion} />} />
            <Route
              path="/mis-compras"
              element={
                <RutaProtegida sesion={sesion} roles={[ROLES.ADMIN, ROLES.CLIENTE]}>
                  <MisCompras sesion={sesion} alErrorApi={manejar_error_api} />
                </RutaProtegida>
              }
            />
            <Route path="/nosotros" element={<Nosotros />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/blog/:id" element={<BlogDetalle />} />
            <Route path="/contacto" element={<Contacto />} />

            {/* Panel de administración */}
            <Route
              path="/admin"
              element={
                <RutaProtegida sesion={sesion} roles={solo_admin}>
                  <PanelResumen sesion={sesion} productos={productos} alErrorApi={manejar_error_api} />
                </RutaProtegida>
              }
            />
            <Route path="/admin/productos" element={panel_productos} />
            <Route path="/admin/productos/:id" element={panel_producto_detalle} />
            <Route path="/admin/ordenes" element={panel_ordenes} />
            <Route path="/admin/ordenes/:id" element={panel_orden_detalle} />
            <Route
              path="/admin/categorias"
              element={
                <RutaProtegida sesion={sesion} roles={solo_admin}>
                  <PanelCategorias
                    sesion={sesion}
                    productos={productos}
                    categorias={categorias}
                    alRecargar={cargar_catalogo}
                    alErrorApi={manejar_error_api}
                  />
                </RutaProtegida>
              }
            />
            <Route
              path="/admin/usuarios"
              element={
                <RutaProtegida sesion={sesion} roles={solo_admin}>
                  <PanelUsuarios sesion={sesion} alErrorApi={manejar_error_api} />
                </RutaProtegida>
              }
            />
            <Route path="*" element={<NoEncontrada />} />
          </Routes>
        )}
      </main>
      {!es_vendedor && <PieDePagina />}
    </>
  );
}

export default App;
