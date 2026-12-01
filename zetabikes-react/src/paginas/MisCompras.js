import React, { useState, useEffect } from "react";
import Container from "react-bootstrap/Container";
import { obtener_mis_boletas } from "../utils/api";
import Antetitulo from "../components/atomos/Antetitulo";
import BotonEnlace from "../components/atomos/BotonEnlace";
import EstadoCarga from "../components/moleculas/EstadoCarga";
import DetalleOrden from "../components/organismos/DetalleOrden";

// Página /mis-compras: historial de boletas del usuario logueado
function MisCompras(props) {
  const [boletas, setBoletas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  // Al abrir la página pide las boletas a la API
  useEffect(() => {
    async function cargar() {
      try {
        const datos = await obtener_mis_boletas(props.sesion.token);
        setBoletas(datos);
      } catch (e) {
        setError(e.message);
        props.alErrorApi(e);
      }
      setCargando(false);
    }
    cargar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Container>
      <div className="encabezado_pagina">
        <Antetitulo texto="Historial" />
        <h1 className="titulo_pagina">Mis compras</h1>
      </div>
      <EstadoCarga cargando={cargando} error={error} que="tus compras" />
      {!cargando && error === "" && boletas.length === 0 && (
        <div className="mb-5">
          <p>Todavía no tienes compras.</p>
          <BotonEnlace to="/productos">Ver productos</BotonEnlace>
        </div>
      )}
      <div className="mb-5">
        {boletas.map((boleta) => (
          <DetalleOrden key={boleta.id} boleta={boleta} />
        ))}
      </div>
    </Container>
  );
}

export default MisCompras;
