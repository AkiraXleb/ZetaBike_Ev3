import React from "react";
import { Link } from "react-router-dom";
import Container from "react-bootstrap/Container";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import Insignia from "../components/atomos/Insignia";
import Antetitulo from "../components/atomos/Antetitulo";
import BotonEnlace from "../components/atomos/BotonEnlace";
import FranjaValores from "../components/organismos/FranjaValores";
import ListaProductos from "../components/organismos/ListaProductos";
import EstadoCarga from "../components/moleculas/EstadoCarga";

// Página /: portada con los 4 primeros productos
function Inicio(props) {
  const destacados = props.productos.slice(0, 4);

  return (
    <>
      <section id="seccion_hero">
        <Container>
          <Row className="align-items-center g-4">
            <Col xs={12} md={7}>
              <Insignia texto="Taller y tienda • La Florida" />
              <h1>
                Zeta<span className="acento">Bikes</span>
              </h1>
              <p className="subtitulo_hero">Pasión por el cerro, precisión en tu taller</p>
              <p>
                Tienda y taller especializado en bicicletas de montaña, repuestos y accesorios, con mantención y
                reparación en La Florida, Santiago.
              </p>
              <BotonEnlace to="/productos">Ver productos</BotonEnlace>{" "}
              <BotonEnlace to="/contacto" secundario={true}>Contáctanos</BotonEnlace>
            </Col>
            <Col xs={12} md={5} className="text-center">
              <img src="/img/logo.png" alt="Logo del taller ZetaBikes" className="imagen_hero" />
            </Col>
          </Row>
        </Container>
      </section>

      <Container>
        <FranjaValores />

        <div className="encabezado_valores">
          <div>
            <Antetitulo texto="Equipamiento para tu bicicleta" />
            <h2 className="titulo_pagina">Productos destacados</h2>
          </div>
          <Link to="/productos">Explorar catálogo completo →</Link>
        </div>
        <EstadoCarga cargando={props.cargando} error={props.error} que="productos" />
        <ListaProductos productos={destacados} alAgregar={props.alAgregar} />

        <section className="franja_servicio">
          <Row className="align-items-center g-4">
            <Col xs={12} md={8}>
              <Antetitulo texto="Taller especializado" />
              <h2>Mantención y ajuste en nuestro taller</h2>
              <p>
                Trae tu bicicleta para una revisión de frenos, transmisión y suspensión. Jonathan, mecánico
                certificado (B2BIKE / AIMPB), te explica con honestidad qué necesita tu bicicleta y qué no.
              </p>
              <ul className="lista_check">
                <li>Diagnóstico incluido</li>
                <li>Mecánico certificado</li>
              </ul>
            </Col>
            <Col xs={12} md={4} className="text-center">
              <img src="/img/logo-blanco-negro.png" alt="Taller ZetaBikes" className="imagen_servicio" />
            </Col>
          </Row>
        </section>
      </Container>
    </>
  );
}

export default Inicio;
