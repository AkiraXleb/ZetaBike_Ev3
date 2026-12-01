import React from "react";
import Container from "react-bootstrap/Container";
import Antetitulo from "../components/atomos/Antetitulo";

// Página /nosotros
function Nosotros() {
  return (
    <Container id="seccion_nosotros">
      <Antetitulo texto="La Florida, Santiago" />
      <h1>Sobre ZetaBikes</h1>
      <p>
        ZetaBikes es un taller de bicicletas ubicado en la comuna de La Florida, dedicado a la venta de bicicletas,
        repuestos y accesorios, además de la mantención y reparación de bicicletas de cualquier tipo: urbanas, de
        montaña, de ruta e infantiles. Síguelos en Instagram como{" "}
        <a href="https://www.instagram.com/taller_zetabikes/">@taller_zetabikes</a>.
      </p>
      <p>
        ZetaBikes es el proyecto de <strong>Jonathan Zúñiga</strong>, dueño del taller y mecánico certificado
        (Certificación de Mecánico Profesional de Bicicletas, B2BIKE / AIMPB). Nacimos como un pequeño taller de barrio
        para las personas que se cansaron de cruzar toda la ciudad cada vez que su bicicleta necesitaba una revisión.
        Todavía estamos dando nuestros primeros pedaleos como negocio, pero con muchas ganas de crecer y convertirnos en
        el punto de referencia para los ciclistas de La Florida y alrededores.
      </p>
      <div className="nota_certificacion">
        <span>🔧</span>
        <span>Certificación de Mecánico Profesional de Bicicletas (B2BIKE / AIMPB).</span>
      </div>
    </Container>
  );
}

export default Nosotros;
