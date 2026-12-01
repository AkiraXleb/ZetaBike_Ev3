import React from "react";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import TarjetaProducto from "../moleculas/TarjetaProducto";

// Organismo: grilla con una TarjetaProducto por producto
function ListaProductos(props) {
  return (
    <Row className="g-4">
      {props.productos.map((producto) => (
        <Col key={producto.codigo} xs={12} sm={6} lg={3}>
          <TarjetaProducto producto={producto} alAgregar={props.alAgregar} mostrarCategoria={props.mostrarCategoria} />
        </Col>
      ))}
    </Row>
  );
}

export default ListaProductos;
