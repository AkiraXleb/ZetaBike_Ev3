import React from "react";
import { Link, useParams } from "react-router-dom";
import Container from "react-bootstrap/Container";
import { articulos } from "../data/articulos";
import Antetitulo from "../components/atomos/Antetitulo";

// Página /blog/:id: un artículo, leído de la URL con useParams
function BlogDetalle() {
  const { id } = useParams();
  const articulo = articulos.find((a) => a.id === id);

  if (!articulo) {
    return (
      <Container className="my-5">
        <p>El artículo solicitado no existe.</p>
        <Link to="/blog">← Volver al blog</Link>
      </Container>
    );
  }

  return (
    <Container>
      <p className="mt-3">
        <Link to="/blog">← Volver al blog</Link>
      </p>
      <article className="detalle_blog">
        <div className="placeholder_imagen imagen_articulo">
          <img src={articulo.imagen} alt={articulo.titulo} />
        </div>
        <Antetitulo texto={articulo.categoria} />
        <h1>{articulo.titulo}</h1>
        {articulo.parrafos.map((parrafo, posicion) => (
          <p key={posicion}>{parrafo}</p>
        ))}
        <p>
          <Link to="/productos">Ver el catálogo de productos →</Link>
        </p>
      </article>
    </Container>
  );
}

export default BlogDetalle;
