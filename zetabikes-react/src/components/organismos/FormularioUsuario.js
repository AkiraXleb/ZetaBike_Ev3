import React, { useState } from "react";
import Form from "react-bootstrap/Form";
import Button from "react-bootstrap/Button";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import { validar_usuario } from "../../utils/validaciones";
import { ROLES, nombre_rol } from "../../utils/sesion";
import CampoFormulario from "../moleculas/CampoFormulario";

// Organismo: formulario para crear o editar un usuario (al editar, la contraseña es opcional)
function FormularioUsuario(props) {
  const inicial = props.usuario;
  const [run, setRun] = useState(inicial ? inicial.run : "");
  const [nombre, setNombre] = useState(inicial ? inicial.nombre : "");
  const [email, setEmail] = useState(inicial ? inicial.email : "");
  const [password, setPassword] = useState("");
  const [rol, setRol] = useState(inicial ? inicial.rol : ROLES.CLIENTE);
  const [errores, setErrores] = useState({});

  // Valida y entrega los datos del usuario
  function enviar(evento) {
    evento.preventDefault();
    const encontrados = validar_usuario({ run, nombre, email, password }, inicial !== undefined);
    setErrores(encontrados);
    if (Object.keys(encontrados).length === 0) {
      props.alGuardar({
        id: inicial ? inicial.id : undefined,
        run: run.trim(),
        nombre: nombre.trim(),
        email: email.trim(),
        password: password,
        rol: rol,
      });
    }
  }

  return (
    <Form className="formulario tarjeta_formulario_panel" onSubmit={enviar}>
      <h2>{inicial ? "Editar usuario" : "Nuevo usuario"}</h2>
      <Row>
        <Col xs={12} sm={6}>
          <CampoFormulario id="usuario_run" etiqueta="RUT" ejemplo="Ej: 12345678-5" valor={run} error={errores.run} alCambiar={setRun} />
        </Col>
        <Col xs={12} sm={6}>
          <CampoFormulario id="usuario_nombre" etiqueta="Nombre" ejemplo="Ej: Juan López" valor={nombre} error={errores.nombre} alCambiar={setNombre} />
        </Col>
        <Col xs={12} sm={6}>
          <CampoFormulario id="usuario_email" etiqueta="Correo" ejemplo="Ej: juan@gmail.com" valor={email} error={errores.email} alCambiar={setEmail} />
        </Col>
        <Col xs={12} sm={6}>
          <CampoFormulario
            id="usuario_password"
            etiqueta={inicial ? "Contraseña (vacía = no cambiar)" : "Contraseña"}
            tipo="password"
            valor={password}
            error={errores.password}
            alCambiar={setPassword}
          />
        </Col>
        <Col xs={12} sm={6}>
          <Form.Group className="mb-3" controlId="usuario_rol">
            <Form.Label>Rol</Form.Label>
            <Form.Select value={rol} onChange={(evento) => setRol(evento.target.value)}>
              <option value={ROLES.ADMIN}>{nombre_rol(ROLES.ADMIN)}</option>
              <option value={ROLES.VENDEDOR}>{nombre_rol(ROLES.VENDEDOR)}</option>
              <option value={ROLES.CLIENTE}>{nombre_rol(ROLES.CLIENTE)}</option>
            </Form.Select>
          </Form.Group>
        </Col>
      </Row>
      <Button type="button" className="boton boton_secundario me-2" onClick={props.alCancelar}>
        Cancelar
      </Button>
      <Button type="submit" className="boton">
        Guardar
      </Button>
    </Form>
  );
}

export default FormularioUsuario;
