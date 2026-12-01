import React, { useState } from "react";
import Container from "react-bootstrap/Container";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import Form from "react-bootstrap/Form";
import Button from "react-bootstrap/Button";
import { validar_contacto } from "../utils/validaciones";
import Antetitulo from "../components/atomos/Antetitulo";
import Insignia from "../components/atomos/Insignia";
import CampoFormulario from "../components/moleculas/CampoFormulario";

// Página /contacto: formulario de contacto (Evaluación 2)
function Contacto() {
  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [comentario, setComentario] = useState("");
  const [errores, setErrores] = useState({});
  const [mensaje_exito, setMensajeExito] = useState("");

  function vaciar_campos() {
    setNombre("");
    setCorreo("");
    setComentario("");
  }

  function enviar(evento) {
    evento.preventDefault();
    const encontrados = validar_contacto({ nombre: nombre, correo: correo, comentario: comentario });
    setErrores(encontrados);
    if (Object.keys(encontrados).length === 0) {
      setMensajeExito("¡Gracias " + nombre.trim() + "! Recibimos tu mensaje y te responderemos pronto.");
      vaciar_campos();
    } else {
      setMensajeExito("");
    }
  }

  function limpiar() {
    vaciar_campos();
    setErrores({});
    setMensajeExito("");
  }

  return (
    <Container>
      <div className="encabezado_pagina">
        <Antetitulo texto="Estamos en La Florida" />
        <h1 className="titulo_pagina">Contáctanos</h1>
        <p>Escríbenos tu consulta y te respondemos a la brevedad, o síguenos en Instagram.</p>
      </div>

      <Row className="g-4 mb-4">
        <Col xs={12} md={8}>
          <div className="panel_contacto_form">
            <Form className="formulario" onSubmit={enviar}>
              <CampoFormulario id="campo_nombre" etiqueta="Nombre completo" ejemplo="Ej: Juan López" valor={nombre} error={errores.nombre} alCambiar={setNombre} />
              <CampoFormulario id="campo_correo" etiqueta="Correo (opcional)" ejemplo="Ej: juan@gmail.com" valor={correo} error={errores.correo} alCambiar={setCorreo} />
              <CampoFormulario id="campo_comentario" etiqueta="Comentario" ejemplo="Escribe tu mensaje aquí..." filas={5} valor={comentario} error={errores.comentario} alCambiar={setComentario} />
              <Button type="button" className="boton boton_secundario me-2" onClick={limpiar}>
                Limpiar
              </Button>
              <Button type="submit" className="boton">
                Enviar mensaje
              </Button>
              {mensaje_exito !== "" && <p className="mensaje_exito">{mensaje_exito}</p>}
            </Form>
          </div>
        </Col>
        <Col xs={12} md={4}>
          <div className="panel_info_lateral">
            <Insignia texto="@taller_zetabikes" />
            <h3>Síguenos en Instagram</h3>
            <p>También puedes escribirnos directamente por Instagram para consultas rápidas.</p>
            <a href="https://www.instagram.com/taller_zetabikes/" className="boton boton_secundario">
              <img src="/img/instagram.png" alt="" className="icono_instagram" /> Ir a Instagram
            </a>
            <div className="nota_certificacion mt-3">
              <span>🔧</span>
              <span>Taller ubicado en la comuna de La Florida, Santiago.</span>
            </div>
          </div>
        </Col>
      </Row>
    </Container>
  );
}

export default Contacto;
