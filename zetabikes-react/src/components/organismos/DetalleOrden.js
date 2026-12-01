import React from "react";
import Table from "react-bootstrap/Table";
import Badge from "react-bootstrap/Badge";
import { formatear_precio } from "../../utils/carrito";
import { formatear_fecha, color_estado } from "../../utils/formato";

// Organismo: muestra una boleta con sus productos y totales
function DetalleOrden(props) {
  const boleta = props.boleta;

  return (
    <div className="tarjeta_orden">
      <div className="cabecera_orden">
        <div>
          <h3>Boleta N° {boleta.id}</h3>
          <p className="mb-0">{formatear_fecha(boleta.fecha)} · {boleta.clienteNombre} ({boleta.clienteEmail})</p>
        </div>
        <Badge bg={color_estado(boleta.estado)}>{boleta.estado}</Badge>
      </div>
      <Table responsive size="sm" className="mb-2">
        <thead>
          <tr>
            <th>Código</th>
            <th>Producto</th>
            <th>Precio</th>
            <th>Cantidad</th>
            <th>Subtotal</th>
          </tr>
        </thead>
        <tbody>
          {boleta.detalles.map((detalle) => (
            <tr key={detalle.id}>
              <td>{detalle.producto.codigo}</td>
              <td>{detalle.producto.nombre}</td>
              <td>{formatear_precio(detalle.precioUnitario)}</td>
              <td>{detalle.cantidad}</td>
              <td>{formatear_precio(detalle.subtotal)}</td>
            </tr>
          ))}
        </tbody>
      </Table>
      <div className="totales_orden">
        <span>Subtotal: {formatear_precio(boleta.subtotal)}</span>
        {boleta.descuento > 0 && (
          <span>Descuento ({boleta.cupon}): -{formatear_precio(boleta.descuento)}</span>
        )}
        <strong>Total: {formatear_precio(boleta.total)}</strong>
      </div>
    </div>
  );
}

export default DetalleOrden;
