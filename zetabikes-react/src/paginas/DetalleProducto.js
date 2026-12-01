import React, { useState } from "react";
import { Link, useParams } from "react-router-dom";
import Container from "react-bootstrap/Container";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import Button from "react-bootstrap/Button";
import { productos_relacionados } from "../utils/catalogo";
import { formatear_precio } from "../utils/carrito";
import Insignia from "../components/atomos/Insignia";
import BotonEnlace from "../components/atomos/BotonEnlace";
import SelectorCantidad from "../components/moleculas/SelectorCantidad";
import ListaProductos from "../components/organismos/ListaProductos";

// Página /producto/:codigo: ficha del producto. El código se lee de la URL con useParams
function DetalleProducto(props) {
  const { codigo } = useParams();
  const [cantidad, setCantidad] = useState(1);
  const productos = props.productos;
  const producto = productos.find((p) => p.codigo === codigo);

  if (props.cargando) {
    return (
      <Container className="my-5">
        <p className="texto_cargando">Cargando producto...</p>
      </Container>
    );
  }

  if (!producto) {
    return (
      <Container className="my-5">
        <p>El producto solicitado no existe.</p>
        <BotonEnlace to="/productos">Volver al catálogo</BotonEnlace>
      </Container>
    );
  }

  return (
    <Container>
      <nav className="migas_pan">
        <Link to="/">Home</Link>
        <span className="separador">/</span>
        <Link to="/productos">Productos</Link>
        <span className="separador">/</span>
        <Link to={"/productos?categoria=" + producto.categoria}>{producto.categoria}</Link>
        <span className="separador">/</span>
        <span>{producto.nombre}</span>
      </nav>

      <Row className="g-4 my-2">
        <Col xs={12} md={6}>
          <div className="placeholder_imagen imagen_detalle">
            <img src={producto.imagen} alt={producto.nombre} />
          </div>
        </Col>
        <Col xs={12} md={6}>
          <div className="info_producto">
            <Insignia texto={producto.stock > 0 ? "Disponible para retiro en el taller" : "Sin stock por ahora"} />
            <h1>{producto.nombre}</h1>
            <p className="precio_producto">{formatear_precio(producto.precio)}</p>
            <p>{producto.descripcion}</p>
            <p className="stock_producto">Stock disponible: {producto.stock}</p>

            <span className="etiqueta_cantidad">Cantidad</span>
            <SelectorCantidad
              cantidad={cantidad}
              maximo={producto.stock}
              alCambiar={(cambio) => setCantidad(cantidad + cambio)}
            />

            <p>
              <Button className="boton" disabled={producto.stock === 0} onClick={() => props.alAgregar(producto, cantidad)}>
                Añadir al carrito
              </Button>
            </p>
          </div>
        </Col>
      </Row>

      <div className="banda_taller_cta">
        <div>
          <h3>¿Necesitas ajuste o instalación?</h3>
          <p>Jonathan Zúñiga, mecánico certificado, atiende en el taller de La Florida.</p>
        </div>
        <BotonEnlace to="/contacto" secundario={true}>Contáctanos</BotonEnlace>
      </div>

      <h2 className="titulo_seccion">Productos relacionados</h2>
      <ListaProductos productos={productos_relacionados(productos, producto)} alAgregar={props.alAgregar} mostrarCategoria={true} />
    </Container>
  );
}

export default DetalleProducto;
