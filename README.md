# ZetaBikes – Proyecto Fullstack (EV3)

Tienda online para un taller de bicicletas. Aplicación web con **frontend en React** y **backend en Spring Boot**, conectados por una API REST con autenticación JWT.

Asignatura: Desarrollo Fullstack II (DSY1104) – DuocUC

Integrantes: Joaquín, Benjamín y Krishna

## Tecnologías

**Frontend** (`zetabikes-react`)
- React 19 y react-router-dom 6
- react-bootstrap
- Pruebas con Karma + Jasmine

**Backend** (`zetabikes-backend`)
- Java 21 y Spring Boot
- Spring Security con JWT (sesión stateless) y BCrypt
- Spring Data JPA / Hibernate
- MySQL
- Swagger (springdoc) para documentar y probar la API
- Pruebas con JUnit

## Estructura

```
zetabikes-react/      Frontend (React)
zetabikes-backend/    Backend (Spring Boot)
```

## Requisitos

- Java 21
- Node.js y npm
- XAMPP (MySQL)

## Cómo ejecutar

1. **Base de datos:** abrir XAMPP e iniciar **MySQL**. La base `zetabikes` se crea sola al iniciar el backend.

2. **Backend** (puerto 8080), desde `zetabikes-backend`:
   ```
   .\mvnw spring-boot:run
   ```
   Documentación de la API (Swagger): http://localhost:8080/swagger-ui.html

3. **Frontend** (puerto 3000), desde `zetabikes-react`:
   ```
   npm install
   npm start
   ```
   Abre en http://localhost:3000

4. **Pruebas del frontend:**
   ```
   npm test
   ```

## Usuarios de prueba

Se crean automáticamente cuando la base de datos está vacía.

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | admin@zetabikes.cl | admin123 |
| Vendedor | vendedor@zetabikes.cl | vendedor123 |
| Cliente | cliente@gmail.com | cliente123 |

## Cómo funciona la seguridad

1. El usuario inicia sesión (`POST /api/v1/auth/login`) y el backend valida la contraseña con BCrypt.
2. El backend genera un token JWT (dura 60 minutos) con el correo, rol y nombre.
3. El frontend guarda la sesión en `localStorage` y envía el token en cada petición con el encabezado `Authorization: Bearer <token>`.
4. En el backend, `JwtFiltro` valida el token y `SeguridadConfig` define qué rol puede usar cada ruta.
5. Respuestas: **401** si no hay token válido, **403** si el rol no tiene permiso.

## Configuración

Los valores se leen de `zetabikes-backend/src/main/resources/application.yaml` y pueden cambiarse con variables de entorno:

| Variable | Uso | Valor por defecto |
|---|---|---|
| `PORT` | Puerto del backend | 8080 |
| `JWT_SECRETO` | Clave para firmar los tokens (mínimo 32 caracteres) | clave de desarrollo |
| `JWT_MINUTOS` | Duración del token | 60 |
| `FRONTEND_URL` | Origen permitido por CORS | http://localhost:3000 |

La clave por defecto es solo para desarrollo. En un servidor real se debe entregar con `JWT_SECRETO`.