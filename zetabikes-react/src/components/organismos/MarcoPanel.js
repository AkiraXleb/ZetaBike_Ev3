import React from "react";
import Container from "react-bootstrap/Container";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import Antetitulo from "../atomos/Antetitulo";
import MenuPanel from "./MenuPanel";

// Organismo: estructura común de las páginas del panel (menú + contenido)
function MarcoPanel(props) {
  return (
    <Container className="my-4">
      <Row className="g-4">
        <Col xs={12} md={3}>
          <MenuPanel rol={props.rol} activo={props.activo} />
        </Col>
        <Col xs={12} md={9}>
          <div className="encabezado_pagina pt-0">
            <Antetitulo texto="Panel ZetaBikes" />
            <h1 className="titulo_pagina">{props.titulo}</h1>
          </div>
          {props.children}
        </Col>
      </Row>
    </Container>
  );
}

export default MarcoPanel;
