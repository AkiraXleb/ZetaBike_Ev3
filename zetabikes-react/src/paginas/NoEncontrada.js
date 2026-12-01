import React from "react";
import Container from "react-bootstrap/Container";
import BotonEnlace from "../components/atomos/BotonEnlace";

// Página para rutas que no existen
function NoEncontrada() {
  return (
    <Container className="my-5">
      <h1>Página no encontrada</h1>
      <p>La dirección que buscas no existe.</p>
      <BotonEnlace to="/">Volver al inicio</BotonEnlace>
    </Container>
  );
}

export default NoEncontrada;
