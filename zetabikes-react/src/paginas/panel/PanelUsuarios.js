import React, { useState, useEffect } from "react";
import Table from "react-bootstrap/Table";
import Button from "react-bootstrap/Button";
import Alert from "react-bootstrap/Alert";
import { obtener_usuarios, guardar_usuario, eliminar_usuario } from "../../utils/api";
import { nombre_rol } from "../../utils/sesion";
import MarcoPanel from "../../components/organismos/MarcoPanel";
import EstadoCarga from "../../components/moleculas/EstadoCarga";
import FormularioUsuario from "../../components/organismos/FormularioUsuario";

// Panel /admin/usuarios (solo admin): crear, editar y eliminar usuarios
function PanelUsuarios(props) {
  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [editando, setEditando] = useState(null);
  const [por_eliminar, setPorEliminar] = useState(null);
  const [mensaje, setMensaje] = useState({ texto: "", tipo: "success" });

  // Pide la lista de usuarios a la API (al abrir y después de cada cambio)
  async function cargar() {
    try {
      setUsuarios(await obtener_usuarios(props.sesion.token));
    } catch (e) {
      setError(e.message);
      props.alErrorApi(e);
    }
    setCargando(false);
  }

  useEffect(() => {
    cargar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Crea o edita en la API y vuelve a pedir la lista
  async function guardar(usuario) {
    try {
      await guardar_usuario(usuario, props.sesion.token);
      setMensaje({ texto: "Usuario " + usuario.email + " guardado.", tipo: "success" });
      setEditando(null);
      cargar();
    } catch (e) {
      setMensaje({ texto: e.message, tipo: "danger" });
      props.alErrorApi(e);
    }
  }

  // Elimina en la API y vuelve a pedir la lista
  async function eliminar(usuario) {
    setPorEliminar(null);
    try {
      await eliminar_usuario(usuario.id, props.sesion.token);
      setMensaje({ texto: "Usuario " + usuario.email + " eliminado.", tipo: "success" });
      cargar();
    } catch (e) {
      setMensaje({ texto: e.message, tipo: "danger" });
      props.alErrorApi(e);
    }
  }

  return (
    <MarcoPanel rol={props.sesion.usuario.rol} activo="usuarios" titulo="Usuarios">
      {mensaje.texto !== "" && (
        <Alert variant={mensaje.tipo} dismissible onClose={() => setMensaje({ texto: "", tipo: "success" })}>
          {mensaje.texto}
        </Alert>
      )}
      {editando === null ? (
        <Button className="boton mb-3" onClick={() => setEditando("nuevo")}>
          + Nuevo usuario
        </Button>
      ) : (
        <FormularioUsuario
          key={editando === "nuevo" ? "nuevo" : editando.id}
          usuario={editando === "nuevo" ? undefined : editando}
          alGuardar={guardar}
          alCancelar={() => setEditando(null)}
        />
      )}

      <EstadoCarga cargando={cargando} error={error} que="usuarios" />
      <Table responsive hover className="tabla_panel">
        <thead>
          <tr>
            <th>RUT</th>
            <th>Nombre</th>
            <th>Correo</th>
            <th>Rol</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {usuarios.map((usuario) => (
            <tr key={usuario.id}>
              <td>{usuario.run}</td>
              <td>{usuario.nombre}</td>
              <td>{usuario.email}</td>
              <td>{nombre_rol(usuario.rol)}</td>
              <td className="acciones_tabla">
                <button type="button" onClick={() => setEditando(usuario)}>Editar</button>
                {usuario.id !== props.sesion.usuario.id && por_eliminar !== usuario.id && (
                  <button type="button" className="texto_peligro" onClick={() => setPorEliminar(usuario.id)}>
                    Eliminar
                  </button>
                )}
                {por_eliminar === usuario.id && (
                  <>
                    <span>¿Eliminar?</span>
                    <button type="button" className="texto_peligro" onClick={() => eliminar(usuario)}>Sí</button>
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

export default PanelUsuarios;
