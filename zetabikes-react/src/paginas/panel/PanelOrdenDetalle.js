import React, { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import Form from "react-bootstrap/Form";
import Button from "react-bootstrap/Button";
import Alert from "react-bootstrap/Alert";
import { obtener_boleta, cambiar_estado_boleta } from "../../utils/api";
import { ESTADOS_BOLETA } from "../../utils/formato";
import { ROLES } from "../../utils/sesion";
import MarcoPanel from "../../components/organismos/MarcoPanel";
import EstadoCarga from "../../components/moleculas/EstadoCarga";
import DetalleOrden from "../../components/organismos/DetalleOrden";

// Panel /admin/ordenes/:id: detalle de una boleta. Solo el admin cambia el estado
function PanelOrdenDetalle(props) {
  const { id } = useParams();
  const es_admin = props.sesion.usuario.rol === ROLES.ADMIN;
  const [boleta, setBoleta] = useState(null);
  const [nuevo_estado, setNuevoEstado] = useState("");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState({ texto: "", tipo: "success" });

  // Pide la boleta del id de la URL
  useEffect(() => {
    async function cargar() {
      try {
        const datos = await obtener_boleta(id, props.sesion.token);
        setBoleta(datos);
        setNuevoEstado(datos.estado);
      } catch (e) {
        setError(e.message);
        props.alErrorApi(e);
      }
      setCargando(false);
    }
    cargar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // Envía el nuevo estado a la API y recarga el catálogo (anular devuelve stock)
  async function actualizar_estado() {
    try {
      const datos = await cambiar_estado_boleta(boleta.id, nuevo_estado, props.sesion.token);
      setBoleta(datos);
      setMensaje({ texto: "Estado actualizado a " + datos.estado + ".", tipo: "success" });
      props.alRecargar();
    } catch (e) {
      setMensaje({ texto: e.message, tipo: "danger" });
      props.alErrorApi(e);
    }
  }

  return (
    <MarcoPanel rol={props.sesion.usuario.rol} activo="ordenes" titulo="Detalle de la orden">
      <EstadoCarga cargando={cargando} error={error} que="la orden" />
      {mensaje.texto !== "" && <Alert variant={mensaje.tipo}>{mensaje.texto}</Alert>}
      {boleta !== null && <DetalleOrden boleta={boleta} />}

      {es_admin && boleta !== null && boleta.estado !== "Anulada" && (
        <div className="cambio_estado">
          <Form.Select
            aria-label="Nuevo estado"
            value={nuevo_estado}
            onChange={(evento) => setNuevoEstado(evento.target.value)}
          >
            {ESTADOS_BOLETA.map((e) => (
              <option key={e} value={e}>{e}</option>
            ))}
          </Form.Select>
          <Button className="boton" disabled={nuevo_estado === boleta.estado} onClick={actualizar_estado}>
            Actualizar estado
          </Button>
        </div>
      )}
      <p className="mt-3">
        <Link to="/admin/ordenes">&larr; Volver a órdenes</Link>
      </p>
    </MarcoPanel>
  );
}

export default PanelOrdenDetalle;
