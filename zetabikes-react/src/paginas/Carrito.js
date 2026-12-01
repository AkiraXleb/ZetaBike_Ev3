import React, { useState } from "react";
import { Link } from "react-router-dom";
import Container from "react-bootstrap/Container";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import Table from "react-bootstrap/Table";
import Alert from "react-bootstrap/Alert";
import { calcular_subtotal, formatear_precio } from "../utils/carrito";
import Antetitulo from "../components/atomos/Antetitulo";
import BotonEnlace from "../components/atomos/BotonEnlace";
import FilaCarrito from "../components/moleculas/FilaCarrito";
import BeneficioItem from "../components/moleculas/BeneficioItem";
import ResumenCarrito from "../components/organismos/ResumenCarrito";

// Página /carrito: tabla del carrito y pago. Para pagar se necesita sesión
function Carrito(props) {
  const [boleta, setBoleta] = useState(null);
  const [error, setError] = useState("");
  const [procesando, setProcesando] = useState(false);

  // Pide a App que envíe la compra; muestra la boleta o el error
  async function pagar(cupon) {
    setError("");
    setProcesando(true);
    try {
      const creada = await props.alComprar(cupon);
      setBoleta(creada);
    } catch (e) {
      setError(e.message);
    }
    setProcesando(false);
  }

  if (boleta !== null) {
    return (
      <Container className="my-5">
        <p className="mensaje_exito">
          ¡Compra realizada! Boleta N° {boleta.id}. Total pagado: {formatear_precio(boleta.total)}. Puedes retirarla
          en el taller.
        </p>
        <BotonEnlace to="/mis-compras">Ver mis compras</BotonEnlace>{" "}
        <BotonEnlace to="/productos" secundario={true}>Seguir comprando</BotonEnlace>
      </Container>
    );
  }

  // Carrito vacío, o la tabla + el resumen (o la invitación a iniciar sesión)
  return (
    <Container>
      <div className="encabezado_pagina">
        <Antetitulo texto="Checkout técnico" />
        <h1 className="titulo_pagina">Mi carrito de compras</h1>
      </div>

      {props.items.length === 0 ? (
        <div className="my-4">
          <p>Tu carrito está vacío.</p>
          <BotonEnlace to="/productos">Ver productos</BotonEnlace>
        </div>
      ) : (
        <Row className="g-4 mb-4">
          <Col xs={12} lg={8}>
            <div className="tarjeta_carrito">
              <Table responsive id="tabla_carrito">
                <thead>
                  <tr>
                    <th>Imagen</th>
                    <th>Producto</th>
                    <th>Precio</th>
                    <th>Cantidad</th>
                    <th>Subtotal</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {props.items.map((item) => (
                    <FilaCarrito
                      key={item.codigo}
                      item={item}
                      alCambiarCantidad={props.alCambiarCantidad}
                      alEliminar={props.alEliminar}
                    />
                  ))}
                </tbody>
              </Table>
              <div className="barra_carrito">
                <Link to="/productos" className="enlace_seguir">&larr; Seguir comprando</Link>
                <button type="button" className="boton_vaciar" onClick={props.alVaciar}>
                  Vaciar carrito
                </button>
              </div>
            </div>
            <div className="mt-3">
              <BeneficioItem
                icono="🔧"
                titulo="Retiro en el taller"
                texto="Puedes retirar tu compra en el taller de ZetaBikes en La Florida; Jonathan Zúñiga, mecánico certificado, te asesora en la elección de repuestos."
              />
            </div>
          </Col>
          <Col xs={12} lg={4}>
            {error !== "" && <Alert variant="danger">{error}</Alert>}
            {props.sesion === null ? (
              <div id="resumen_carrito">
                <p className="total_carrito">
                  Total: <span>{formatear_precio(calcular_subtotal(props.items))}</span>
                </p>
                <p>Para pagar debes iniciar sesión. Tu carrito se mantiene guardado.</p>
                <BotonEnlace to="/login">Iniciar sesión</BotonEnlace>{" "}
                <BotonEnlace to="/registro" secundario={true}>Crear cuenta</BotonEnlace>
              </div>
            ) : (
              <ResumenCarrito subtotal={calcular_subtotal(props.items)} alPagar={pagar} procesando={procesando} />
            )}
          </Col>
        </Row>
      )}
    </Container>
  );
}

export default Carrito;
