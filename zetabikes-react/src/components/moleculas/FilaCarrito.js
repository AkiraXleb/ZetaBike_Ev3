import React from "react";
import { formatear_precio } from "../../utils/carrito";

// Molécula: una fila de la tabla del carrito
function FilaCarrito(props) {
  const item = props.item;

  return (
    <tr>
      <td>
        <div className="placeholder_imagen miniatura">
          <img src={item.imagen} alt={item.nombre} />
        </div>
      </td>
      <td>{item.nombre}</td>
      <td>{formatear_precio(item.precio)}</td>
      <td className="control_cantidad">
        <button type="button" aria-label="Disminuir cantidad" onClick={() => props.alCambiarCantidad(item.codigo, -1)}>
          -
        </button>
        <span className="mx-2">{item.cantidad}</span>
        <button type="button" aria-label="Aumentar cantidad" onClick={() => props.alCambiarCantidad(item.codigo, 1)}>
          +
        </button>
      </td>
      <td>{formatear_precio(item.precio * item.cantidad)}</td>
      <td>
        <button type="button" onClick={() => props.alEliminar(item.codigo)}>
          Eliminar
        </button>
      </td>
    </tr>
  );
}

export default FilaCarrito;
