import React from "react";
import { Link } from "react-router-dom";
import Button from "react-bootstrap/Button";
import { formatear_precio } from "../../utils/carrito";

// Molécula: tarjeta de un producto. Avisa al padre con alAgregar; sin stock muestra Agotado
function TarjetaProducto(props) {
  const producto = props.producto;

  return (
    <div className="tarjeta_producto">
      <Link to={"/producto/" + producto.codigo}>
        <div className="placeholder_imagen">
          <img src={producto.imagen} alt={producto.nombre} />
        </div>
        {props.mostrarCategoria && <span className="insignia_categoria">{producto.categoria}</span>}
        <h3>{producto.nombre}</h3>
      </Link>
      <p className="precio_producto">{formatear_precio(producto.precio)}</p>
      {producto.stock > 0 ? (
        <Button className="boton" onClick={() => props.alAgregar(producto, 1)}>
          Añadir al carrito
        </Button>
      ) : (
        <Button className="boton" disabled>
          Agotado
        </Button>
      )}
    </div>
  );
}

export default TarjetaProducto;
