import React from "react";
import { Link } from "react-router-dom";
import Navbar from "react-bootstrap/Navbar";
import Nav from "react-bootstrap/Nav";
import Container from "react-bootstrap/Container";
import { ROLES, nombre_rol } from "../../utils/sesion";

// Organismo: barra de navegación. Los enlaces cambian según la sesión y el rol
function Encabezado(props) {
  const sesion = props.sesion;
  const rol = sesion ? sesion.usuario.rol : "";

  const es_vendedor = rol === ROLES.VENDEDOR;

  // Vendedor: solo Productos y Órdenes. Los demás: la tienda (+ Panel si es admin, + Mis compras si hay sesión)
  return (
    <header>
      <Navbar bg="dark" variant="dark" expand="xl" className="barra_principal">
        <Container>
          <Navbar.Brand as={Link} to={es_vendedor ? "/admin/productos" : "/"} id="logo_tienda">
            <img src="/img/logo.png" alt="ZetaBikes" />
          </Navbar.Brand>
          <Navbar.Toggle aria-controls="menu_principal" />
          <Navbar.Collapse id="menu_principal">
            {es_vendedor ? (
              <Nav className="mx-auto">
                <Nav.Link as={Link} to="/admin/productos">Productos</Nav.Link>
                <Nav.Link as={Link} to="/admin/ordenes">Órdenes</Nav.Link>
              </Nav>
            ) : (
              <Nav className="mx-auto">
                <Nav.Link as={Link} to="/">Home</Nav.Link>
                <Nav.Link as={Link} to="/productos">Productos</Nav.Link>
                <Nav.Link as={Link} to="/nosotros">Nosotros</Nav.Link>
                <Nav.Link as={Link} to="/blog">Blog</Nav.Link>
                <Nav.Link as={Link} to="/contacto">Contacto</Nav.Link>
                {rol === ROLES.ADMIN && <Nav.Link as={Link} to="/admin">Panel</Nav.Link>}
                {sesion && <Nav.Link as={Link} to="/mis-compras">Mis compras</Nav.Link>}
              </Nav>
            )}

            <div className="zona_usuario">
              {sesion ? (
                <>
                  <span className="saludo_usuario">
                    Hola, {sesion.usuario.nombre.split(" ")[0]}
                    <small>{nombre_rol(rol)}</small>
                  </span>
                  <button type="button" className="boton_salir" onClick={props.alCerrarSesion}>
                    Cerrar sesión
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="enlace_sesion">Iniciar sesión</Link>
                  <Link to="/registro" className="enlace_sesion">Registro</Link>
                </>
              )}
              {!es_vendedor && (
                <Link to="/carrito" id="link_carrito">
                  🛒 Carrito ({props.unidades})
                </Link>
              )}
            </div>
          </Navbar.Collapse>
        </Container>
      </Navbar>
    </header>
  );
}

export default Encabezado;
