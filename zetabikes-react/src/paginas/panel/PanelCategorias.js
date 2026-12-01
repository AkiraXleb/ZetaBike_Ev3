import React, { useState } from "react";
import Table from "react-bootstrap/Table";
import Form from "react-bootstrap/Form";
import Button from "react-bootstrap/Button";
import Alert from "react-bootstrap/Alert";
import { guardar_categoria, eliminar_categoria } from "../../utils/api";
import MarcoPanel from "../../components/organismos/MarcoPanel";

// Panel /admin/categorias (solo admin): crear, renombrar y eliminar
function PanelCategorias(props) {
  const [nombre, setNombre] = useState("");
  const [editando_id, setEditandoId] = useState(null);
  const [mensaje, setMensaje] = useState({ texto: "", tipo: "success" });

  // Crea o renombra en la API
  async function guardar(evento) {
    evento.preventDefault();
    if (nombre.trim().length < 3) {
      setMensaje({ texto: "El nombre debe tener al menos 3 caracteres.", tipo: "danger" });
      return;
    }
    try {
      await guardar_categoria({ id: editando_id, nombre: nombre.trim() }, props.sesion.token);
      setMensaje({ texto: "Categoría " + nombre.trim() + " guardada.", tipo: "success" });
      setNombre("");
      setEditandoId(null);
      props.alRecargar();
    } catch (e) {
      setMensaje({ texto: e.message, tipo: "danger" });
      props.alErrorApi(e);
    }
  }

  // Pasa la categoría al formulario para renombrarla
  function editar(categoria) {
    setEditandoId(categoria.id);
    setNombre(categoria.nombre);
  }

  // Elimina en la API (409 si tiene productos)
  async function eliminar(categoria) {
    try {
      await eliminar_categoria(categoria.id, props.sesion.token);
      setMensaje({ texto: "Categoría " + categoria.nombre + " eliminada.", tipo: "success" });
      props.alRecargar();
    } catch (e) {
      setMensaje({ texto: e.message, tipo: "danger" });
      props.alErrorApi(e);
    }
  }

  // Cuántos productos tiene la categoría
  function contar(categoria) {
    return props.productos.filter((p) => p.categoriaId === categoria.id).length;
  }

  return (
    <MarcoPanel rol={props.sesion.usuario.rol} activo="categorias" titulo="Categorías">
      {mensaje.texto !== "" && <Alert variant={mensaje.tipo}>{mensaje.texto}</Alert>}
      <Form className="fila_formulario_categoria mb-3" onSubmit={guardar}>
        <Form.Control
          aria-label="Nombre de la categoría"
          placeholder="Nombre de la categoría"
          value={nombre}
          onChange={(evento) => setNombre(evento.target.value)}
        />
        <Button type="submit" className="boton">
          {editando_id === null ? "Agregar" : "Guardar"}
        </Button>
        {editando_id !== null && (
          <Button
            type="button"
            className="boton boton_secundario"
            onClick={() => {
              setEditandoId(null);
              setNombre("");
            }}
          >
            Cancelar
          </Button>
        )}
      </Form>
      <Table responsive hover className="tabla_panel">
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Productos</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {props.categorias.map((categoria) => (
            <tr key={categoria.id}>
              <td>{categoria.nombre}</td>
              <td>{contar(categoria)}</td>
              <td className="acciones_tabla">
                <button type="button" onClick={() => editar(categoria)}>Editar</button>
                <button type="button" className="texto_peligro" onClick={() => eliminar(categoria)}>Eliminar</button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </MarcoPanel>
  );
}

export default PanelCategorias;
