import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Table from "react-bootstrap/Table";
import Badge from "react-bootstrap/Badge";
import Form from "react-bootstrap/Form";
import { obtener_boletas } from "../../utils/api";
import { formatear_precio } from "../../utils/carrito";
import { formatear_fecha, color_estado, ESTADOS_BOLETA } from "../../utils/formato";
import MarcoPanel from "../../components/organismos/MarcoPanel";
import EstadoCarga from "../../components/moleculas/EstadoCarga";

// Panel /admin/ordenes: lista de boletas con filtro por estado
function PanelOrdenes(props) {
  const [boletas, setBoletas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [estado, setEstado] = useState("todos");

  // Al abrir pide las boletas a la API
  useEffect(() => {
    async function cargar() {
      try {
        setBoletas(await obtener_boletas(props.sesion.token));
      } catch (e) {
        setError(e.message);
        props.alErrorApi(e);
      }
      setCargando(false);
    }
    cargar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const lista = estado === "todos" ? boletas : boletas.filter((b) => b.estado === estado);

  return (
    <MarcoPanel rol={props.sesion.usuario.rol} activo="ordenes" titulo="Órdenes de compra">
      <Form.Select
        aria-label="Filtrar por estado"
        className="filtro_estado mb-3"
        value={estado}
        onChange={(evento) => setEstado(evento.target.value)}
      >
        <option value="todos">Todos los estados</option>
        {ESTADOS_BOLETA.map((e) => (
          <option key={e} value={e}>{e}</option>
        ))}
      </Form.Select>

      <EstadoCarga cargando={cargando} error={error} que="las órdenes" />
      {!cargando && error === "" && lista.length === 0 && <p>No hay órdenes para mostrar.</p>}
      {lista.length > 0 && (
        <Table responsive hover className="tabla_panel">
          <thead>
            <tr>
              <th>N°</th>
              <th>Fecha</th>
              <th>Cliente</th>
              <th>Total</th>
              <th>Estado</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {lista.map((boleta) => (
              <tr key={boleta.id}>
                <td>{boleta.id}</td>
                <td>{formatear_fecha(boleta.fecha)}</td>
                <td>{boleta.clienteNombre}</td>
                <td>{formatear_precio(boleta.total)}</td>
                <td>
                  <Badge bg={color_estado(boleta.estado)}>{boleta.estado}</Badge>
                </td>
                <td>
                  <Link to={"/admin/ordenes/" + boleta.id}>Ver detalle</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </MarcoPanel>
  );
}

export default PanelOrdenes;
