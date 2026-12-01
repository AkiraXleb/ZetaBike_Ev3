import React from "react";
import { Link, useParams } from "react-router-dom";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import { formatear_precio } from "../../utils/carrito";
import MarcoPanel from "../../components/organismos/MarcoPanel";
import EstadoCarga from "../../components/moleculas/EstadoCarga";

// Panel /admin/productos/:id: detalle de un producto
function PanelProductoDetalle(props) {
  const { id } = useParams();
  const producto = props.productos.find((p) => p.id === Number(id));

  return (
    <MarcoPanel rol={props.sesion.usuario.rol} activo="productos" titulo="Detalle de producto">
      <EstadoCarga cargando={props.cargando} error={props.error} que="el producto" />
      {!props.cargando && !producto && <p>El producto no existe.</p>}
      {producto && (
        <Row className="g-4 tarjeta_detalle_panel">
          <Col xs={12} md={5}>
            <div className="placeholder_imagen imagen_detalle">
              <img src={producto.imagen} alt={producto.nombre} />
            </div>
          </Col>
          <Col xs={12} md={7}>
            <h2>{producto.nombre}</h2>
            <dl className="datos_detalle">
              <dt>Código</dt>
              <dd>{producto.codigo}</dd>
              <dt>Categoría</dt>
              <dd>{producto.categoria}</dd>
              <dt>Precio</dt>
              <dd>{formatear_precio(producto.precio)}</dd>
              <dt>Stock</dt>
              <dd className={producto.stock < 5 ? "stock_bajo" : ""}>{producto.stock} unidades</dd>
              <dt>Descripción</dt>
              <dd>{producto.descripcion}</dd>
            </dl>
          </Col>
        </Row>
      )}
      <p className="mt-3">
        <Link to="/admin/productos">&larr; Volver a productos</Link>
      </p>
    </MarcoPanel>
  );
}

export default PanelProductoDetalle;
