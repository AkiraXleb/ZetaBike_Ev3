# ZetaBikes en React (Evaluación Parcial 3)

Frontend de ZetaBikes, el taller de bicicletas de La Florida, en **React + React Bootstrap**. Desde la Evaluación Parcial 3 consume la **API REST del backend Spring Boot** (repositorio `zetabikes-backend`): catálogo, inicio de sesión con JWT, compras y un panel con permisos por rol.

Ramo: DSY1104 Desarrollo Fullstack II. Equipo: Nieto, Godoy y Araya.

## Cómo ejecutarlo

1. Levantar primero el backend (XAMPP con MySQL encendido y `.\mvnw.cmd spring-boot:run` en `zetabikes-backend`). La API queda en `http://localhost:8080/api/v1`.
2. Desde esta carpeta (`zetabikes-react`):

```bash
npm install     # instala las dependencias (solo la primera vez)
npm start       # abre la tienda en http://localhost:3000
npm test        # corre las pruebas con Karma y genera el informe de cobertura
npm run build   # versión optimizada en la carpeta build/
```

Las pruebas **no** necesitan el backend (usan un `fetch` falso), pero sí Chrome o un navegador basado en Chrome. Con Brave, en PowerShell:

```powershell
$env:CHROME_BIN = "C:\Program Files\BraveSoftware\Brave-Browser\Application\brave.exe"
npm test
```

### Usuarios de prueba (los crea el backend)

| Rol | Correo | Contraseña | Qué puede hacer |
|---|---|---|---|
| Administrador | admin@zetabikes.cl | admin123 | Todo: tienda, panel con productos, categorías, órdenes (cambiar estado) y usuarios |
| Vendedor | vendedor@zetabikes.cl | vendedor123 | Solo ver productos (lista y detalle) y órdenes (lista y detalle). No ve la tienda ni el carrito |
| Cliente | cliente@gmail.com | cliente123 | Comprar en la tienda y ver sus compras |

## Qué se agregó en la Evaluación Parcial 3

| Antes (Ev. 2) | Ahora (Ev. 3) |
|---|---|
| Catálogo fijo en `src/data/productos.js` | Productos y categorías desde `GET /api/v1/productos` y `/categorias` (`src/utils/api.js`, con `fetch` y `async/await` como el ejemplo mi-tienda) |
| Registro solo con RUT y nombre | Registro real (RUT, nombre, correo, contraseña) contra `POST /auth/registro`, que deja la sesión iniciada |
| Sin inicio de sesión | Página `/login`; el token JWT y el usuario se guardan en `localStorage` (`sesion_zetabikes`) y la sesión sobrevive a recargar la página |
| Pago simulado | El pago crea una boleta en el backend (`POST /boletas`), que recalcula precios y cupón y descuenta el stock. Se exige sesión |
| — | Página **Mis compras** con el historial del usuario |
| — | **Panel** `/admin`: resumen, productos (CRUD), categorías, órdenes (cambio de estado) y usuarios, según el rol |
| — | Restricciones por rol en el menú (`Encabezado`), en las rutas (`RutaProtegida`) y en el backend (401/403) |

### Cómo funciona la sesión (`src/utils/sesion.js`)

1. Al iniciar sesión el backend devuelve `{ token, usuario }`; App lo guarda en `localStorage` y en su estado.
2. Al recargar, `cargar_sesion` lee el token y revisa su vencimiento (`exp` dentro del JWT). Si venció, la sesión se descarta.
3. Si sigue vigente, App pide un token nuevo a `POST /auth/renovar`, así no expira mientras se usa la tienda.
4. Cada petición protegida envía `Authorization: Bearer <token>`. Si el backend responde 401, App cierra la sesión y avisa.

### Restricción por rol

- **Encabezado**: el vendedor solo ve *Productos* y *Órdenes* (de su panel) y *Cerrar sesión*; sin tienda, carrito ni pie de página. El administrador ve además *Panel*.
- **Rutas**: si el usuario es vendedor, App solo registra las rutas de su panel; cualquier otra dirección lo lleva a la lista de productos. Las demás páginas privadas usan `RutaProtegida`, que muestra un aviso si no hay sesión o el rol no corresponde.
- **Dentro de las páginas**: en `PanelProductos` y `PanelOrdenDetalle` los botones de crear, editar, eliminar y cambiar estado solo aparecen para el administrador.
- **Backend**: aunque alguien fuerce la URL, la API rechaza la petición (401 sin token, 403 sin el rol).

## Estructura (Atomic Design)

```
src/
├── components/
│   ├── atomos/      BotonEnlace, Antetitulo, Insignia
│   ├── moleculas/   TarjetaProducto, CampoFormulario, SelectorCantidad, FilaCarrito, TarjetaBlog, BeneficioItem, EstadoCarga
│   └── organismos/  Encabezado, PieDePagina, ListaProductos, FranjaValores, ResumenCarrito,
│                    RutaProtegida, MenuPanel, MarcoPanel, DetalleOrden, FormularioProducto, FormularioUsuario
├── paginas/         Inicio, Productos, DetalleProducto, Carrito, Registro, Login, MisCompras, Nosotros, Blog, BlogDetalle, Contacto, NoEncontrada
│   └── panel/       PanelResumen, PanelProductos, PanelProductoDetalle, PanelOrdenes, PanelOrdenDetalle, PanelUsuarios, PanelCategorias
├── utils/           api.js, sesion.js, carrito.js, catalogo.js, validaciones.js, formato.js
└── data/            articulos.js (blog), datos_prueba.js (solo para las pruebas)
```

## Pruebas

224 pruebas en 9 archivos `.spec.js`, todas exitosas. Cobertura: **100 %** de sentencias, ramas, funciones y líneas.

| Archivo | Pruebas | Qué verifica |
|---|---|---|
| `utils/validaciones.spec.js` | 25 | RUT, nombre, correo, contraseña y los formularios de registro, login, producto y usuario |
| `utils/carrito.spec.js` | 19 | Precios, agregar, cantidades, eliminar, subtotal, cupones y el mock de `localStorage` |
| `utils/catalogo.spec.js` | 6 | Filtro por categoría, orden por precio y relacionados |
| `utils/sesion.spec.js` | 11 | Lectura del vencimiento del JWT, guardar/cargar/borrar la sesión, sesión vencida o dañada, roles |
| `utils/api.spec.js` | 30 | `fetch` con token y JSON, errores 401/403/404/409, backend apagado y la ruta y método de cada función |
| `utils/formato.spec.js` | 2 | Fechas y colores de estado |
| `components/componentes.spec.js` | 42 | Átomos, moléculas, encabezado según rol, `RutaProtegida`, menú del panel, formularios de producto y usuario |
| `paginas/paginas.spec.js` | 59 | Páginas de la tienda, login, registro, mis compras y flujos completos de `App` con la API (login, sesión persistente, renovación, 401, compra, accesos por rol) |
| `paginas/panel/panel.spec.js` | 30 | CRUD de productos, categorías y usuarios, órdenes y cambio de estado, vista de solo lectura del vendedor |

- **Mocks de la API**: `window.fetch` se reemplaza por `jasmine.createSpy(...).and.returnValue(Promise.resolve(...))`, como el `ServicioAPI` de la guía 2.3.2, o por `crear_fetch_falso` (en `datos_prueba.js`), que responde según método y ruta.
- **Pruebas asíncronas**: `async/await` y `waitFor` de Testing Library (apuntes 2.3.3). En Jasmine un `expect` que falla no lanza error, por eso dentro de `waitFor` se usan `getByText`/`getByRole` o la función `cumple(condicion)`.
- **Informe de cobertura**: `coverage/<navegador>/index.html`.

## De dónde sale el código

Todo lo usado aparece en los apuntes de la unidad 2 (2.1 a 2.3), en el ejemplo mi-tienda de la unidad 3, en la plantilla del Anexo 3 o en la Evaluación Parcial 1 del equipo:

- React Bootstrap: `Container`, `Row`, `Col`, `Navbar` (con `Toggle` y `Collapse`), `Nav`, `Button` y `Form` salen de los apuntes 2.1.3. `Table` y `Alert` son las versiones React de la tabla y la alerta de Bootstrap que usa la plantilla del Anexo 3.
- React Router v6: npm instala la versión 6, que reemplazó `Switch` por `Routes` y `component={X}` por `element={<X />}`; `element` además permite pasar props.
- En las pruebas se usa `MemoryRouter`: el mismo enrutador, pero con la URL en memoria y una URL inicial elegible.
- Las validaciones (RUT, nombre, correo) y los cupones son los de la Evaluación Parcial 1.
- Consumo de la API: `const response = await fetch(url); const datos = await response.json();` dentro de funciones `async`, como en mi-tienda. Para enviar datos se agregan `method`, `headers` y `body: JSON.stringify(...)`.
- `localStorage` con `JSON.stringify` / `JSON.parse` es el mismo mecanismo del carrito (Ev. 1 y 2), ahora también para la sesión.
- `atob` (navegador) decodifica la parte central del JWT para leer su vencimiento; la firma la verifica solo el backend.
- `Badge` es la versión React del badge de Bootstrap.
