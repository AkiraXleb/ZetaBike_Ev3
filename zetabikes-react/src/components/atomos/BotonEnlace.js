import React from "react";
import { Link } from "react-router-dom";

// Átomo: enlace con forma de botón (secundario = solo contorno)
function BotonEnlace(props) {
  const clase = props.secundario ? "boton boton_secundario" : "boton";
  return (
    <Link to={props.to} className={clase}>
      {props.children}
    </Link>
  );
}

export default BotonEnlace;
