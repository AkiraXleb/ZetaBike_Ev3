import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import { obtener_boletas, obtener_usuarios } from "../../utils/api";
import { formatear_precio } from "../../utils/carrito";
import MarcoPanel from "../../components/organismos/MarcoPanel";
import EstadoCarga from "../../components/moleculas/EstadoCarga";

// Panel /admin (solo admin): totales de productos, órdenes, ventas y usuarios
function PanelResumen(props) {
  const [boletas, setBoletas] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  // Al abrir pide boletas y usuarios a la API
  useEffect(() => {
    async function cargar() {
      try {
        setBoletas(await obtener_boletas(props.sesion.token));
        setUsuarios(await obtener_usuarios(props.sesion.token));
      } catch (e) {
        setError(e.message);
        props.alErrorApi(e);
      }
      setCargando(false);
    }
    cargar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Suma de ventas (sin anuladas) y productos con stock bajo
  let ventas = 0;
  boletas.forEach((boleta) => {
    if (boleta.estado !== "Anulada") ventas += boleta.total;
  });
  const stock_bajo = props.productos.filter((p) => p.stock < 5);

  return (
    <MarcoPanel rol={props.sesion.usuario.rol} activo="resumen" titulo="Resumen">
      <EstadoCarga cargando={cargando} error={error} que="el resumen" />
      <Row className="g-3 mb-4">
        <Col xs={6} lg={3}>
          <Link to="/admin/productos" className="tarjeta_dato">
            <span>Productos</span>
            <strong>{props.productos.length}</strong>
          </Link>
        </Col>
        <Col xs={6} lg={3}>
          <Link to="/admin/ordenes" className="tarjeta_dato">
            <span>Órdenes</span>
            <strong>{boletas.length}</strong>
          </Link>
        </Col>
        <Col xs={6} lg={3}>
          <div className="tarjeta_dato">
            <span>Ventas</span>
            <strong>{formatear_precio(ventas)}</strong>
          </div>
        </Col>
        <Col xs={6} lg={3}>
          <Link to="/admin/usuarios" className="tarjeta_dato">
            <span>Usuarios</span>
            <strong>{usuarios.length}</strong>
          </Link>
        </Col>
      </Row>

      <h2 className="titulo_seccion">Productos con stock bajo (menos de 5)</h2>
      {stock_bajo.length === 0 ? (
        <p>Todos los productos tienen stock suficiente.</p>
      ) : (
        <ul className="lista_stock_bajo">
          {stock_bajo.map((p) => (
            <li key={p.id}>
              <Link to={"/admin/productos/" + p.id}>{p.nombre}</Link>: {p.stock} unidades
            </li>
          ))}
        </ul>
      )}
    </MarcoPanel>
  );
}

export default PanelResumen;
