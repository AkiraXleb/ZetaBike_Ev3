import React from "react";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import Antetitulo from "../atomos/Antetitulo";

const valores = [
  { icono: "🔧", titulo: "Mantención profesional", texto: "Tu bicicleta la revisa un mecánico certificado (B2BIKE / AIMPB), con repuestos de calidad." },
  { icono: "🚵", titulo: "Variedad de modelos", texto: "Bicicletas urbanas, de montaña, de ruta e infantiles para toda la familia." },
  { icono: "🛠️", titulo: "Repuestos originales", texto: "Cadenas, frenos, cámaras y más, siempre disponibles en stock." },
  { icono: "💬", titulo: "Atención cercana", texto: "Te asesoramos para que elijas la bicicleta o el repuesto correcto." },
];

// Organismo: franja con los valores del taller
function FranjaValores() {
  return (
    <section className="tarjeta_valores">
      <div className="encabezado_valores">
        <div>
          <Antetitulo texto="Estándar del taller" />
          <h2 className="titulo_valores">¿Por qué elegir ZetaBikes?</h2>
        </div>
        <p>Pensado para el uso real: cuestas, polvo y el trajín diario de rodar en la ciudad y el cerro.</p>
      </div>
      <Row className="g-3">
        {valores.map((valor) => (
          <Col key={valor.titulo} xs={12} sm={6} lg={3}>
            <div className="valor_item">
              <span className="valor_icono">{valor.icono}</span>
              <h3>{valor.titulo}</h3>
              <p>{valor.texto}</p>
            </div>
          </Col>
        ))}
      </Row>
    </section>
  );
}

export default FranjaValores;
