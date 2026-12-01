import React, { useState } from "react";
import Form from "react-bootstrap/Form";
import Button from "react-bootstrap/Button";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import { validar_producto } from "../../utils/validaciones";
import CampoFormulario from "../moleculas/CampoFormulario";

// Organismo: formulario para crear o editar un producto (si llega props.producto, edita)
function FormularioProducto(props) {
  const inicial = props.producto;
  const [codigo, setCodigo] = useState(inicial ? inicial.codigo : "");
  const [nombre, setNombre] = useState(inicial ? inicial.nombre : "");
  const [descripcion, setDescripcion] = useState(inicial ? inicial.descripcion : "");
  const [precio, setPrecio] = useState(inicial ? String(inicial.precio) : "");
  const [stock, setStock] = useState(inicial ? String(inicial.stock) : "");
  const [imagen, setImagen] = useState(inicial ? inicial.imagen : "/img/");
  const [categoriaId, setCategoriaId] = useState(inicial ? String(inicial.categoriaId) : "");
  const [errores, setErrores] = useState({});

  // Valida y entrega el producto con la forma que espera el backend
  function enviar(evento) {
    evento.preventDefault();
    const datos = { codigo, nombre, precio, stock, categoriaId };
    const encontrados = validar_producto(datos);
    setErrores(encontrados);
    if (Object.keys(encontrados).length === 0) {
      props.alGuardar({
        id: inicial ? inicial.id : undefined,
        codigo: codigo.trim(),
        nombre: nombre.trim(),
        descripcion: descripcion,
        precio: Number(precio),
        stock: Number(stock),
        imagen: imagen,
        categoria: { id: Number(categoriaId) },
      });
    }
  }

  return (
    <Form className="formulario tarjeta_formulario_panel" onSubmit={enviar}>
      <h2>{inicial ? "Editar producto" : "Nuevo producto"}</h2>
      <Row>
        <Col xs={12} sm={4}>
          <CampoFormulario id="producto_codigo" etiqueta="Código" ejemplo="Ej: ACC-005" valor={codigo} error={errores.codigo} alCambiar={setCodigo} />
        </Col>
        <Col xs={12} sm={8}>
          <CampoFormulario id="producto_nombre" etiqueta="Nombre" ejemplo="Ej: Bombín de mano" valor={nombre} error={errores.nombre} alCambiar={setNombre} />
        </Col>
        <Col xs={12} sm={4}>
          <CampoFormulario id="producto_precio" etiqueta="Precio" tipo="number" ejemplo="Ej: 9990" valor={precio} error={errores.precio} alCambiar={setPrecio} />
        </Col>
        <Col xs={12} sm={4}>
          <CampoFormulario id="producto_stock" etiqueta="Stock" tipo="number" ejemplo="Ej: 10" valor={stock} error={errores.stock} alCambiar={setStock} />
        </Col>
        <Col xs={12} sm={4}>
          <Form.Group className="mb-3" controlId="producto_categoria">
            <Form.Label>Categoría</Form.Label>
            <Form.Select value={categoriaId} onChange={(evento) => setCategoriaId(evento.target.value)}>
              <option value="">Elegir...</option>
              {props.categorias.map((categoria) => (
                <option key={categoria.id} value={categoria.id}>{categoria.nombre}</option>
              ))}
            </Form.Select>
            {errores.categoriaId && <p className="mensaje_error">{errores.categoriaId}</p>}
          </Form.Group>
        </Col>
        <Col xs={12}>
          <CampoFormulario id="producto_imagen" etiqueta="Imagen (ruta en /public)" ejemplo="Ej: /img/acc-001.png" valor={imagen} alCambiar={setImagen} />
          <CampoFormulario id="producto_descripcion" etiqueta="Descripción" filas={3} valor={descripcion} alCambiar={setDescripcion} />
        </Col>
      </Row>
      <Button type="button" className="boton boton_secundario me-2" onClick={props.alCancelar}>
        Cancelar
      </Button>
      <Button type="submit" className="boton">
        Guardar
      </Button>
    </Form>
  );
}

export default FormularioProducto;
