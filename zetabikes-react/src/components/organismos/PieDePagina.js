import React from "react";
import { Link } from "react-router-dom";
import Container from "react-bootstrap/Container";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";

// Organismo: pie de página
function PieDePagina() {
  return (
    <footer>
      <Container>
        <Row className="g-4">
          <Col xs={12} md={4}>
            <p className="marca_footer">
              <span className="acento">Zeta</span>Bikes
            </p>
            <p>Taller de bicicletas especializado en mountain bike, mantención y repuestos, en La Florida, Santiago.</p>
          </Col>
          <Col xs={12} md={4}>
            <h3>Navegación</h3>
            <ul className="nav_footer">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/productos">Productos</Link></li>
              <li><Link to="/nosotros">Nosotros</Link></li>
              <li><Link to="/blog">Blog</Link></li>
              <li><Link to="/contacto">Contacto</Link></li>
              <li><Link to="/registro">Registro</Link></li>
            </ul>
          </Col>
          <Col xs={12} md={4}>
            <h3>Contacto y comunidad</h3>
            <p>Síguenos para novedades del taller.</p>
            <p>
              <a href="https://www.instagram.com/taller_zetabikes/">
                <img src="/img/instagram.png" alt="" className="icono_instagram" /> @taller_zetabikes
              </a>
            </p>
          </Col>
        </Row>
        <div className="pie_footer">
          <p>&copy; 2026 ZetaBikes. Todos los derechos reservados.</p>
          <p>La Florida, Santiago, Chile</p>
        </div>
      </Container>
    </footer>
  );
}

export default PieDePagina;
