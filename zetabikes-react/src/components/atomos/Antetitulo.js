import React from "react";

// Átomo: subtítulo rojo pequeño sobre los títulos
function Antetitulo(props) {
  return (
    <span className="antetitulo">
      <span className="linea"></span> {props.texto}
    </span>
  );
}

export default Antetitulo;
