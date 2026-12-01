import React, { useState } from "react";
import { Link } from "react-router-dom";
import Table from "react-bootstrap/Table";
import Button from "react-bootstrap/Button";
import Alert from "react-bootstrap/Alert";
import { guardar_producto, eliminar_producto } from "../../utils/api";
import { formatear_precio } from "../../utils/carrito";
import { ROLES } from "../../utils/sesion";
import MarcoPanel from "../../components/organismos/MarcoPanel";
import EstadoCarga from "../../components/moleculas/EstadoCarga";
import FormularioProducto from "../../components/organismos/FormularioProducto";

// Panel /admin/productos: admin crea, edita y elimina; vendedor solo ve
function PanelProductos(props) {
  const es_admin = props.sesion.usuario.rol === ROLES.ADMIN;
  // Estado: producto en edición, producto por eliminar y mensaje
  const [editando, setEditando] = useState(null);
  const [por_eliminar, setPorEliminar] = useState(null);
  const [mensaje, setMensaje] = useState({ texto: "", tipo: "success" });

  // Guarda en la API (POST o PUT) y recarga el catálogo
  async function guardar(producto) {
    try {
      await guardar_producto(producto, props.sesion.token);
      setMensaje({ texto: "Producto " + producto.codigo + " guardado.", tipo: "success" });
      setEditando(null);
      props.alRecargar();
    } catch (e) {
      setMensaje({ texto: e.message, tipo: "danger" });
      props.alErrorApi(e);
    }
  }

  // Elimina en la API; si ya se vendió, el backend responde 409 y se muestra el motivo
  async function eliminar(producto) {
    setPorEliminar(null);
    try {
      await eliminar_producto(producto.id, props.sesion.token);
      setMensaje({ texto: "Producto " + producto.codigo + " eliminado.", tipo: "success" });
      props.alRecargar();
    } catch (e) {
      setMensaje({ texto: e.message, tipo: "danger" });
      props.alErrorApi(e);
    }
  }

  return (
    <MarcoPanel rol={props.sesion.usuario.rol} activo="productos" titulo="Productos">
      {mensaje.texto !== "" && (
        <Alert variant={mensaje.tipo} dismissible onClose={() => setMensaje({ texto: "", tipo: "success" })}>
          {mensaje.texto}
        </Alert>
      )}

      {es_admin && editando === null && (
        <Button className="boton mb-3" onClick={() => setEditando("nuevo")}>
          + Nuevo producto
        </Button>
      )}
      {es_admin && editando !== null && (
        <FormularioProducto
          key={editando === "nuevo" ? "nuevo" : editando.id}
          producto={editando === "nuevo" ? undefined : editando}
          categorias={props.categorias}
          alGuardar={guardar}
          alCancelar={() => setEditando(null)}
        />
      )}

      <EstadoCarga cargando={props.cargando} error={props.error} que="productos" />
      <Table responsive hover className="tabla_panel">
        <thead>
          <tr>
            <th>Código</th>
            <th>Nombre</th>
            <th>Categoría</th>
            <th>Precio</th>
            <th>Stock</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {props.productos.map((producto) => (
            <tr key={producto.id}>
              <td>{producto.codigo}</td>
              <td>{producto.nombre}</td>
              <td>{producto.categoria}</td>
              <td>{formatear_precio(producto.precio)}</td>
              <td className={producto.stock < 5 ? "stock_bajo" : ""}>{producto.stock}</td>
              <td className="acciones_tabla">
                <Link to={"/admin/productos/" + producto.id}>Ver</Link>
                {es_admin && por_eliminar !== producto.id && (
                  <>
                    <button type="button" onClick={() => setEditando(producto)}>Editar</button>
                    <button type="button" className="texto_peligro" onClick={() => setPorEliminar(producto.id)}>
                      Eliminar
                    </button>
                  </>
                )}
                {es_admin && por_eliminar === producto.id && (
                  <>
                    <span>¿Eliminar?</span>
                    <button type="button" className="texto_peligro" onClick={() => eliminar(producto)}>Sí</button>
                    <button type="button" onClick={() => setPorEliminar(null)}>No</button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </MarcoPanel>
  );
}

export default PanelProductos;
