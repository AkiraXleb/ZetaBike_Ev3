import React from "react";
import Form from "react-bootstrap/Form";

// Molécula: etiqueta + campo + mensaje de error. El valor viene del padre
function CampoFormulario(props) {
  return (
    <Form.Group className="mb-3" controlId={props.id}>
      <Form.Label>{props.etiqueta}</Form.Label>
      <Form.Control
        as={props.filas ? "textarea" : "input"}
        rows={props.filas}
        type={props.tipo ? props.tipo : "text"}
        placeholder={props.ejemplo}
        value={props.valor}
        onChange={(evento) => props.alCambiar(evento.target.value)}
      />
      {props.error && <p className="mensaje_error">{props.error}</p>}
    </Form.Group>
  );
}

export default CampoFormulario;
