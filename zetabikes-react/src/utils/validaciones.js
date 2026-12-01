
// Nombre: al menos 3 letras y sin números
export function validar_nombre(nombre_ingresado) {
  const nombre = nombre_ingresado.trim();
  return nombre.length > 2 && !/[0-9]/.test(nombre);
}

// RUT: dígito verificador con módulo 11
export function calcular_dv(cuerpo_rut) {
  let suma = 0;
  let multiplicador = 2;
  for (let i = 1; i <= cuerpo_rut.length; i++) {
    suma += parseInt(cuerpo_rut.charAt(cuerpo_rut.length - i)) * multiplicador;
    multiplicador = multiplicador < 7 ? multiplicador + 1 : 2;
  }
  const dv_calculado = 11 - (suma % 11);
  if (dv_calculado === 11) return "0";
  if (dv_calculado === 10) return "k";
  return dv_calculado.toString();
}

// RUT: formato 12345678-5 y dígito verificador correcto
export function validar_run(run_ingresado) {
  const run = run_ingresado.replace(/^0+|[\s.]+/g, "");
  if (!/^[0-9]+-[0-9kK]$/.test(run)) return false;

  const partes = run.split("-");
  const cuerpo = partes[0];
  const digito_verificador = partes[1].toLowerCase();

  if (cuerpo.length < 7 || cuerpo.length > 8) return false;

  return calcular_dv(cuerpo) === digito_verificador;
}

// Correo: solo duoc.cl, profesor.duoc.cl o gmail.com
export function validar_correo(correo) {
  return /^[^\s@]+@(duoc\.cl|profesor\.duoc\.cl|gmail\.com)$/.test(correo.trim());
}

// Contraseña: al menos 6 caracteres
export function validar_password(password) {
  return password.length >= 6;
}

// Formularios: cada función devuelve un objeto con un error por campo
// Si el objeto queda vacío, el formulario es válido
export function validar_registro(datos) {
  const errores = {};
  if (!validar_run(datos.run.trim())) {
    errores.run = "El RUT ingresado no es válido (formato: 12345678-5).";
  }
  if (!validar_nombre(datos.nombre)) {
    errores.nombre = "El nombre debe tener al menos 3 letras y no contener números.";
  }
  if (!validar_correo(datos.email)) {
    errores.email = "Ingresa un correo de @duoc.cl, @profesor.duoc.cl o @gmail.com.";
  }
  if (!validar_password(datos.password)) {
    errores.password = "La contraseña debe tener al menos 6 caracteres.";
  }
  if (datos.password !== datos.confirmacion) {
    errores.confirmacion = "Las contraseñas no coinciden.";
  }
  return errores;
}

export function validar_login(datos) {
  const errores = {};
  if (datos.email.trim() === "") {
    errores.email = "Ingresa tu correo.";
  }
  if (datos.password === "") {
    errores.password = "Ingresa tu contraseña.";
  }
  return errores;
}

export function validar_producto(datos) {
  const errores = {};
  if (datos.codigo.trim() === "") {
    errores.codigo = "El código es obligatorio (ej: ACC-005).";
  }
  if (datos.nombre.trim().length < 3) {
    errores.nombre = "El nombre debe tener al menos 3 caracteres.";
  }
  if (!(Number(datos.precio) > 0)) {
    errores.precio = "El precio debe ser mayor a 0.";
  }
  if (datos.stock === "" || !(Number(datos.stock) >= 0)) {
    errores.stock = "El stock no puede ser negativo.";
  }
  if (datos.categoriaId === "") {
    errores.categoriaId = "Elige una categoría.";
  }
  return errores;
}

export function validar_usuario(datos, editando) {
  const errores = {};
  if (!validar_run(datos.run.trim())) {
    errores.run = "El RUT ingresado no es válido (formato: 12345678-5).";
  }
  if (!validar_nombre(datos.nombre)) {
    errores.nombre = "El nombre debe tener al menos 3 letras y no contener números.";
  }
  if (!/^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/.test(datos.email.trim())) {
    errores.email = "Ingresa un correo válido.";
  }
  const password_vacia = datos.password === "";
  if (!(editando && password_vacia) && !validar_password(datos.password)) {
    errores.password = "La contraseña debe tener al menos 6 caracteres.";
  }
  return errores;
}

export function validar_contacto(datos) {
  const errores = {};
  const nombre = datos.nombre.trim();
  const correo = datos.correo.trim();
  const comentario = datos.comentario.trim();

  if (nombre.length === 0 || nombre.length > 100) {
    errores.nombre = "El nombre es obligatorio (máximo 100 caracteres).";
  }
  if (correo.length > 0 && (correo.length > 100 || !validar_correo(correo))) {
    errores.correo = "Ingresa un correo válido de @duoc.cl, @profesor.duoc.cl o @gmail.com (máximo 100 caracteres).";
  }
  if (comentario.length === 0 || comentario.length > 500) {
    errores.comentario = "El comentario es obligatorio (máximo 500 caracteres).";
  }
  return errores;
}
