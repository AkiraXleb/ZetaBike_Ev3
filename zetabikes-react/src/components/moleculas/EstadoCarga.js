import React from "react";
import Alert from "react-bootstrap/Alert";

// Molécula: muestra "Cargando..." o el error mientras llegan datos de la API
function EstadoCarga(props) {
  if (props.cargando) {
    return <p className="texto_cargando">Cargando {props.que}...</p>;
  }
  if (props.error) {
    return <Alert variant="danger">{props.error}</Alert>;
  }
  return null;
}

export default EstadoCarga;
