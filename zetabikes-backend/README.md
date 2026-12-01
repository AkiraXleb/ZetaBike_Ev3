# ZetaBikes – Backend (Evaluación Parcial 3)

API REST de la tienda y taller de bicicletas **ZetaBikes** (DSY1104 Desarrollo Fullstack II).
Integrantes: Krishna Araya, Benjamín Godoy, Joaquín Nieto.

Frontend que la consume: carpeta `zetabikes-react` del repositorio `ZetaBikes_Arayas_Godoy_Nieto`.

## Tecnologías

- Java 21 y Spring Boot 4.0.8 (Web MVC, Data JPA)
- MySQL (XAMPP)
- Spring Security con JWT (librería jjwt) y contraseñas cifradas con BCrypt
- Swagger / OpenAPI (springdoc)
- JUnit 5 y Mockito para las pruebas unitarias
- Lombok

## Cómo levantarlo

1. Abrir **XAMPP** y presionar *Start* en **MySQL** (puerto 3306, usuario `root` sin contraseña).
   La base de datos `zetabikes` se crea sola la primera vez.
2. En la carpeta del proyecto:

   ```bash
   ./mvnw spring-boot:run        # Windows: .\mvnw.cmd spring-boot:run
   ```

3. La API queda en `http://localhost:8080/api/v1` y Swagger en
   **http://localhost:8080/swagger-ui.html**.

Para correr las pruebas: `./mvnw test` (no necesitan MySQL, usan mocks).

### Variables de entorno (opcionales)

| Variable | Valor por defecto |
|---|---|
| `DB_HOST` / `DB_PORT` / `DB_NAME` | `localhost` / `3306` / `zetabikes` |
| `DB_USER` / `DB_PASSWORD` | `root` / *(vacía)* |
| `JWT_SECRETO` | clave de desarrollo (mín. 32 caracteres) |
| `JWT_MINUTOS` | `60` |
| `FRONTEND_URL` | `http://localhost:3000` |

## Usuarios de prueba

Se crean solos la primera vez (`config/DatosIniciales.java`), junto con las 3 categorías y los 11 productos del catálogo.

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | admin@zetabikes.cl | admin123 |
| Vendedor | vendedor@zetabikes.cl | vendedor123 |
| Cliente | cliente@gmail.com | cliente123 |

## Modelo de datos

`USUARIO 1—N BOLETA 1—N DETALLE_BOLETA N—1 PRODUCTO N—1 CATEGORIA`

## Endpoints (v1)

| Método | Ruta | Acceso |
|---|---|---|
| POST | `/api/v1/auth/login` | Público |
| POST | `/api/v1/auth/registro` | Público (crea un CLIENTE) |
| GET | `/api/v1/auth/perfil` | Con token |
| POST | `/api/v1/auth/renovar` | Con token |
| GET | `/api/v1/productos`, `/api/v1/productos/{id}` | Público |
| POST, PUT, DELETE | `/api/v1/productos[/{id}]` | ADMINISTRADOR |
| GET | `/api/v1/categorias`, `/api/v1/categorias/{id}` | Público |
| POST, PUT, DELETE | `/api/v1/categorias[/{id}]` | ADMINISTRADOR |
| GET, POST, PUT, DELETE | `/api/v1/usuarios[/{id}]` | ADMINISTRADOR |
| POST | `/api/v1/boletas` | CLIENTE o ADMINISTRADOR |
| GET | `/api/v1/boletas/mias` | Con token |
| GET | `/api/v1/boletas`, `/api/v1/boletas/{id}` | ADMINISTRADOR o VENDEDOR |
| PUT | `/api/v1/boletas/{id}/estado` | ADMINISTRADOR |
| DELETE | `/api/v1/boletas/{id}` | ADMINISTRADOR |

Sin token (o vencido) la API responde **401**; con token pero sin el rol necesario responde **403**.

## Estructura

Misma organización usada en el ramo de microservicios:

```
src/main/java/cl/zetabikes/backend
├── entities     Entidades JPA y objetos de entrada/salida (records *Respuesta)
├── repository   Interfaces JpaRepository
├── services     Interfaz + implementación con las reglas de negocio
├── controller   Controladores REST (/api/v1/...)
├── seguridad    JwtServicio (crea/lee tokens) y JwtFiltro (lee el token en cada petición)
├── config       SeguridadConfig (roles por ruta, CORS, BCrypt), SwaggerConfig, DatosIniciales
└── util         ValidadorRut (módulo 11) y Cupones (BICI10, BICI20, BICI30)
```

## Reglas de negocio principales

- El RUN se valida con módulo 11 (mismo algoritmo de la Evaluación 1) y no se puede repetir, igual que el correo.
- La compra la calcula el backend: precio de cada producto, cupón y stock. Si falta stock responde 409 y no guarda nada.
- Al anular o eliminar una boleta el stock se devuelve.
- No se puede eliminar un producto que ya se vendió, ni una categoría con productos (409).
- Siempre debe quedar al menos un administrador.
