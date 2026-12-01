import React from "react";
import Container from "react-bootstrap/Container";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import { articulos } from "../data/articulos";
import Antetitulo from "../components/atomos/Antetitulo";
import BotonEnlace from "../components/atomos/BotonEnlace";
import TarjetaBlog from "../components/moleculas/TarjetaBlog";

// Página /blog: lista de artículos
function Blog() {
  return (
    <Container>
      <div className="encabezado_pagina">
        <Antetitulo texto="Boletín del taller" />
        <h1 className="titulo_pagina">Blog ZetaBikes</h1>
        <p>Guías de compra y mantención escritas por el equipo del taller, pensadas para resolver dudas comunes de nuestros clientes.</p>
      </div>

      <Row className="g-4 my-2">
        {articulos.map((articulo) => (
          <Col key={articulo.id} xs={12} md={6}>
            <TarjetaBlog articulo={articulo} />
          </Col>
        ))}
      </Row>

      <div className="banda_taller_cta">
        <div>
          <h3>¿Tienes una duda técnica?</h3>
          <p>Escríbenos y te respondemos desde el taller de La Florida.</p>
        </div>
        <BotonEnlace to="/contacto" secundario={true}>Contáctanos</BotonEnlace>
      </div>
    </Container>
  );
}

export default Blog;
