import React, { useState } from "react";
import { useLocation } from "react-router-dom";
import Container from "react-bootstrap/Container";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import Form from "react-bootstrap/Form";
import { filtrar_y_ordenar } from "../utils/catalogo";
import Antetitulo from "../components/atomos/Antetitulo";
import ListaProductos from "../components/organismos/ListaProductos";
import BeneficioItem from "../components/moleculas/BeneficioItem";
import EstadoCarga from "../components/moleculas/EstadoCarga";

// Página /productos: catálogo con filtro por categoría y orden por precio
function Productos(props) {
  const parametros = new URLSearchParams(useLocation().search);
  const categoria_url = parametros.get("categoria");

  // Filtro y orden elegidos (la categoría puede venir en la URL: ?categoria=)
  const [categoria, setCategoria] = useState(categoria_url ? categoria_url : "todas");
  const [orden, setOrden] = useState("");

  const lista = filtrar_y_ordenar(props.productos, categoria, orden);
  const opciones = ["todas", ...props.categorias.map((c) => c.nombre)];

  return (
    <Container>
      <div className="encabezado_pagina">
        <Antetitulo texto="Catálogo ZetaBikes" />
        <h1 className="titulo_pagina">Nuestros Productos</h1>
        <p>Bicicletas, repuestos y accesorios para uso urbano y de montaña.</p>
      </div>

      <div className="barra_herramientas">
        <div className="fila_filtros">
          {opciones.map((opcion) => (
            <button
              key={opcion}
              type="button"
              className={categoria === opcion ? "boton_filtro activo" : "boton_filtro"}
              onClick={() => setCategoria(opcion)}
            >
              {opcion === "todas" ? "Todas" : opcion}
            </button>
          ))}
        </div>
        <div className="resultado_filtro">
          Mostrando <strong>{lista.length}</strong> de <strong>{props.productos.length}</strong> productos
          <Form.Select
            aria-label="Ordenar productos"
            className="orden_productos"
            value={orden}
            onChange={(evento) => setOrden(evento.target.value)}
          >
            <option value="">Orden sugerido</option>
            <option value="menor-precio">Precio: menor a mayor</option>
            <option value="mayor-precio">Precio: mayor a menor</option>
          </Form.Select>
        </div>
      </div>

      <EstadoCarga cargando={props.cargando} error={props.error} que="productos" />
      <ListaProductos productos={lista} alAgregar={props.alAgregar} mostrarCategoria={true} />

      <Row className="g-3 my-4">
        <Col xs={12} md={4}>
          <BeneficioItem icono="🔧" titulo="Instalación en el taller" texto="Compra tus repuestos y agenda la instalación con Jonathan, mecánico certificado (B2BIKE / AIMPB), en La Florida." />
        </Col>
        <Col xs={12} md={4}>
          <BeneficioItem icono="✅" titulo="Repuestos originales" texto="Trabajamos con componentes originales, no genéricos sin respaldo." />
        </Col>
        <Col xs={12} md={4}>
          <BeneficioItem icono="💬" titulo="Te asesoramos" texto="Si tienes dudas sobre qué producto necesitas, escríbenos antes de comprar." />
        </Col>
      </Row>
    </Container>
  );
}

export default Productos;
