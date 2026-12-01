import React from "react";
import Container from "react-bootstrap/Container";
import BotonEnlace from "../atomos/BotonEnlace";

// Organismo: muestra la página (children) solo si hay sesión y el rol está permitido
function RutaProtegida(props) {
  if (props.sesion === null) {
    return (
      <Container className="my-5 aviso_acceso">
        <h1 className="titulo_pagina">Debes iniciar sesión</h1>
        <p>Esta sección es solo para usuarios registrados.</p>
        <BotonEnlace to="/login">Iniciar sesión</BotonEnlace>
      </Container>
    );
  }

  if (!props.roles.includes(props.sesion.usuario.rol)) {
    return (
      <Container className="my-5 aviso_acceso">
        <h1 className="titulo_pagina">Acceso no permitido</h1>
        <p>Tu cuenta no tiene permiso para ver esta sección.</p>
        <BotonEnlace to="/">Volver al inicio</BotonEnlace>
      </Container>
    );
  }

  return props.children;
}

export default RutaProtegida;
