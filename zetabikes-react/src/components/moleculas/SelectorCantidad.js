import React from "react";

// Molécula: botones - y +. El + se bloquea al llegar al máximo (stock)
function SelectorCantidad(props) {
  return (
    <div className="selector_cantidad">
      <button type="button" aria-label="Disminuir cantidad" disabled={props.cantidad <= 1} onClick={() => props.alCambiar(-1)}>
        -
      </button>
      <span className="valor_cantidad">{props.cantidad}</span>
      <button
        type="button"
        aria-label="Aumentar cantidad"
        disabled={props.maximo !== undefined && props.cantidad >= props.maximo}
        onClick={() => props.alCambiar(1)}>
        +
      </button>
    </div>
  );
}

export default SelectorCantidad;
