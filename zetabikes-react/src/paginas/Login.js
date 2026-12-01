import React, { useState } from "react";
import { Link } from "react-router-dom";
import Container from "react-bootstrap/Container";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import Form from "react-bootstrap/Form";
import Button from "react-bootstrap/Button";
import Alert from "react-bootstrap/Alert";
import { validar_login } from "../utils/validaciones";
import { ROLES, nombre_rol } from "../utils/sesion";
import Antetitulo from "../components/atomos/Antetitulo";
import BotonEnlace from "../components/atomos/BotonEnlace";
import CampoFormulario from "../components/moleculas/CampoFormulario";

// Página /login: inicio de sesión
function Login(props) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errores, setErrores] = useState({});
  const [error_servidor, setErrorServidor] = useState("");
  const [enviando, setEnviando] = useState(false);

  // Valida que no estén vacíos y pide a App iniciar sesión; si falla muestra el error
  async function ingresar(evento) {
    evento.preventDefault();
    setErrorServidor("");
    const encontrados = validar_login({ email, password });
    setErrores(encontrados);
    if (Object.keys(encontrados).length === 0) {
      setEnviando(true);
      try {
        await props.alIniciarSesion(email.trim(), password);
      } catch (e) {
        setErrorServidor(e.message);
      }
      setEnviando(false);
    }
  }

  if (props.sesion !== null) {
    const rol = props.sesion.usuario.rol;
    return (
      <Container className="my-5">
        <p className="mensaje_exito">
          Hola, {props.sesion.usuario.nombre}. Ingresaste como {nombre_rol(rol)}.
        </p>
        {rol === ROLES.ADMIN && <BotonEnlace to="/admin">Ir al panel de administración</BotonEnlace>}
        {rol === ROLES.VENDEDOR && <BotonEnlace to="/admin/productos">Ir al panel de vendedor</BotonEnlace>}
        {rol === ROLES.CLIENTE && <BotonEnlace to="/productos">Ir a la tienda</BotonEnlace>}
      </Container>
    );
  }

  // Formulario de login
  return (
    <Container>
      <div className="encabezado_pagina">
        <Antetitulo texto="Acceso" />
        <h1 className="titulo_pagina">Iniciar sesión</h1>
      </div>
      <Row className="justify-content-center mb-5">
        <Col xs={12} md={7} lg={5}>
          <Form className="formulario tarjeta_login" onSubmit={ingresar}>
            <CampoFormulario id="login_email" etiqueta="Correo" ejemplo="Ej: cliente@gmail.com" valor={email} error={errores.email} alCambiar={setEmail} />
            <CampoFormulario id="login_password" etiqueta="Contraseña" tipo="password" valor={password} error={errores.password} alCambiar={setPassword} />
            {error_servidor !== "" && <Alert variant="danger">{error_servidor}</Alert>}
            <Button type="submit" className="boton w-100" disabled={enviando}>
              {enviando ? "Ingresando..." : "Ingresar"}
            </Button>
            <p className="mt-3 mb-0 text-center">
              ¿No tienes cuenta? <Link to="/registro">Regístrate aquí</Link>
            </p>
          </Form>
        </Col>
      </Row>
    </Container>
  );
}

export default Login;
