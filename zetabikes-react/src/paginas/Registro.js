import React, { useState } from "react";
import Container from "react-bootstrap/Container";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import Form from "react-bootstrap/Form";
import Button from "react-bootstrap/Button";
import Alert from "react-bootstrap/Alert";
import { validar_registro } from "../utils/validaciones";
import Antetitulo from "../components/atomos/Antetitulo";
import Insignia from "../components/atomos/Insignia";
import BotonEnlace from "../components/atomos/BotonEnlace";
import CampoFormulario from "../components/moleculas/CampoFormulario";

// Página /registro: crea una cuenta de cliente
function Registro(props) {
  const [run, setRun] = useState("");
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmacion, setConfirmacion] = useState("");
  const [errores, setErrores] = useState({});
  const [error_servidor, setErrorServidor] = useState("");
  const [enviando, setEnviando] = useState(false);

  // Valida el formulario y pide a App registrar; si falla muestra el error del backend
  async function registrar(evento) {
    evento.preventDefault();
    setErrorServidor("");
    const encontrados = validar_registro({ run, nombre, email, password, confirmacion });
    setErrores(encontrados);
    if (Object.keys(encontrados).length === 0) {
      setEnviando(true);
      try {
        await props.alRegistrar({ run: run.trim(), nombre: nombre.trim(), email: email.trim(), password: password });
      } catch (e) {
        setErrorServidor(e.message);
      }
      setEnviando(false);
    }
  }

  // Vacía los campos y los errores
  function limpiar() {
    setRun("");
    setNombre("");
    setEmail("");
    setPassword("");
    setConfirmacion("");
    setErrores({});
    setErrorServidor("");
  }

  if (props.sesion !== null) {
    return (
      <Container className="my-5">
        <p className="mensaje_exito">¡Bienvenido a ZetaBikes, {props.sesion.usuario.nombre}! Tu sesión está iniciada.</p>
        <BotonEnlace to="/productos">Ir a la tienda</BotonEnlace>
      </Container>
    );
  }

  // Formulario de registro
  return (
    <Container>
      <div className="encabezado_pagina">
        <Antetitulo texto="Registro de cliente" />
        <h1 className="titulo_pagina">Crea tu cuenta</h1>
      </div>

      <Row className="tarjeta_registro g-0">
        <Col xs={12} md={5} className="panel_registro_info">
          <Insignia texto="Taller & Store · La Florida" />
          <h2>Comunidad ZetaBikes</h2>
          <p>
            Con tu cuenta puedes comprar en la tienda, revisar el historial de tus compras y retirar tus productos en
            el taller.
          </p>
          <div className="nota_certificacion">
            <span>🔧</span>
            <span>Cada visita es atendida por Jonathan Zúñiga, mecánico certificado (B2BIKE / AIMPB).</span>
          </div>
        </Col>
        <Col xs={12} md={7} className="panel_registro_form">
          <h2>Tus datos</h2>
          <Form className="formulario" onSubmit={registrar}>
            <CampoFormulario id="campo_run" etiqueta="RUT" ejemplo="Ej: 12345678-5" valor={run} error={errores.run} alCambiar={setRun} />
            <CampoFormulario id="campo_nombre" etiqueta="Nombre completo" ejemplo="Ej: Juan López" valor={nombre} error={errores.nombre} alCambiar={setNombre} />
            <CampoFormulario id="campo_email" etiqueta="Correo" ejemplo="Ej: juan@duoc.cl" valor={email} error={errores.email} alCambiar={setEmail} />
            <CampoFormulario id="campo_password" etiqueta="Contraseña" tipo="password" valor={password} error={errores.password} alCambiar={setPassword} />
            <CampoFormulario id="campo_confirmacion" etiqueta="Repite la contraseña" tipo="password" valor={confirmacion} error={errores.confirmacion} alCambiar={setConfirmacion} />
            {error_servidor !== "" && <Alert variant="danger">{error_servidor}</Alert>}
            <Button type="button" className="boton boton_secundario me-2" onClick={limpiar}>
              Limpiar
            </Button>
            <Button type="submit" className="boton" disabled={enviando}>
              {enviando ? "Registrando..." : "Registrarme"}
            </Button>
          </Form>
        </Col>
      </Row>
    </Container>
  );
}

export default Registro;
