import React from "react";
import BotonEnlace from "../atomos/BotonEnlace";

// Molécula: tarjeta de un artículo del blog
function TarjetaBlog(props) {
  const articulo = props.articulo;

  return (
    <article className="tarjeta_blog">
      <div className="placeholder_imagen">
        <img src={articulo.imagen} alt={articulo.titulo} />
      </div>
      <span className="antetitulo">{articulo.categoria}</span>
      <h2>{articulo.titulo}</h2>
      <p>{articulo.resumen}</p>
      <BotonEnlace to={"/blog/" + articulo.id}>Ver caso</BotonEnlace>
    </article>
  );
}

export default TarjetaBlog;
