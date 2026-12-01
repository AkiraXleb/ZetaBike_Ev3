import React from "react";

// Átomo: etiqueta pequeña con texto
function Insignia(props) {
  return (
    <span className="insignia_hero">
      <span className="punto"></span> {props.texto}
    </span>
  );
}

export default Insignia;
