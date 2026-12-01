import React, { useState } from "react";
import Form from "react-bootstrap/Form";
import Button from "react-bootstrap/Button";
import { formatear_precio, buscar_cupon, calcular_descuento } from "../../utils/carrito";

// Organismo: cupón, totales y botón Pagar
function ResumenCarrito(props) {
  const [texto_cupon, setTextoCupon] = useState("");
  const [porcentaje, setPorcentaje] = useState(0);
  const [mensaje, setMensaje] = useState({ texto: "", correcto: true });

  const descuento = calcular_descuento(props.subtotal, porcentaje);
  const total = props.subtotal - descuento;

  // Busca el cupón escrito y muestra si se aplicó o no
  function aplicar_cupon() {
    const encontrado = buscar_cupon(texto_cupon);
    setPorcentaje(encontrado);
    if (encontrado > 0) {
      setMensaje({ texto: "Cupón aplicado: " + encontrado + "% de descuento.", correcto: true });
    } else {
      setMensaje({ texto: "El cupón ingresado no existe.", correcto: false });
    }
  }

  // Avisa al padre con el cupón aplicado y el total
  function pagar() {
    const cupon = porcentaje > 0 ? texto_cupon.trim().toUpperCase() : "";
    props.alPagar(cupon, total);
  }

  return (
    <div id="resumen_carrito">
      <Form.Group controlId="campo_cupon">
        <Form.Label>Cupón de descuento</Form.Label>
        <Form.Control
          type="text"
          placeholder="Ej: BICI10"
          value={texto_cupon}
          onChange={(evento) => setTextoCupon(evento.target.value)}
        />
      </Form.Group>
      <Button className="boton boton_secundario mt-2" onClick={aplicar_cupon}>
        Aplicar
      </Button>
      {mensaje.texto !== "" && (
        <p className={mensaje.correcto ? "mensaje_cupon_ok" : "mensaje_cupon_error"}>{mensaje.texto}</p>
      )}

      <p className="mt-3 mb-1">Subtotal: {formatear_precio(props.subtotal)}</p>
      {porcentaje > 0 && <p className="mb-1">Descuento ({porcentaje}%): -{formatear_precio(descuento)}</p>}
      <p className="total_carrito">
        Total: <span>{formatear_precio(total)}</span>
      </p>
      <Button className="boton" onClick={pagar} disabled={props.procesando}>
        {props.procesando ? "Procesando..." : "Pagar"}
      </Button>
    </div>
  );
}

export default ResumenCarrito;
