import React from "react";
import { Link } from "react-router-dom";
import { ROLES } from "../../utils/sesion";

// Organismo: menú lateral del panel. Admin ve 5 opciones, vendedor solo 2
function MenuPanel(props) {
  const es_admin = props.rol === ROLES.ADMIN;

  return (
    <nav className="menu_panel" aria-label="Menú del panel">
      <span className="titulo_menu_panel">{es_admin ? "Administración" : "Vendedor"}</span>
      {es_admin && <Link to="/admin" className={props.activo === "resumen" ? "activo" : ""}>Resumen</Link>}
      <Link to="/admin/productos" className={props.activo === "productos" ? "activo" : ""}>Productos</Link>
      {es_admin && <Link to="/admin/categorias" className={props.activo === "categorias" ? "activo" : ""}>Categorías</Link>}
      <Link to="/admin/ordenes" className={props.activo === "ordenes" ? "activo" : ""}>Órdenes</Link>
      {es_admin && <Link to="/admin/usuarios" className={props.activo === "usuarios" ? "activo" : ""}>Usuarios</Link>}
    </nav>
  );
}

export default MenuPanel;
