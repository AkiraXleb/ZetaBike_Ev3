import React from "react";

// Molécula: ícono + título + texto
function BeneficioItem(props) {
  return (
    <div className="beneficio_item">
      <span className="beneficio_icono">{props.icono}</span>
      <div>
        <h4>{props.titulo}</h4>
        <p>{props.texto}</p>
      </div>
    </div>
  );
}

export default BeneficioItem;
