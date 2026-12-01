package cl.zetabikes.backend.controller;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import cl.zetabikes.backend.entities.LoginRequest;
import cl.zetabikes.backend.entities.LoginRespuesta;
import cl.zetabikes.backend.entities.RegistroRequest;
import cl.zetabikes.backend.entities.Usuario;
import cl.zetabikes.backend.entities.UsuarioRespuesta;
import cl.zetabikes.backend.seguridad.JwtServicio;
import cl.zetabikes.backend.services.UsuarioService;

// Rutas de inicio de sesión y registro: /api/v1/auth
@RestController
@RequestMapping("api/v1/auth")
public class AuthController {

    private final UsuarioService usuarioService;
    private final JwtServicio jwtServicio;

    // Spring entrega el servicio de usuarios y el de tokens
    public AuthController(UsuarioService usuarioService, JwtServicio jwtServicio) {
        this.usuarioService = usuarioService;
        this.jwtServicio = jwtServicio;
    }

    // POST /login (público): revisa correo y contraseña y devuelve el token
    @PostMapping("/login")
    public LoginRespuesta login(@RequestBody LoginRequest datos) {
        Usuario usuario = usuarioService.login(datos.getEmail(), datos.getPassword());
        return new LoginRespuesta(jwtServicio.generarToken(usuario), UsuarioRespuesta.de(usuario));
    }

    // POST /registro (público): crea un cliente y lo deja logueado
    @PostMapping("/registro")
    @ResponseStatus(HttpStatus.CREATED)
    public LoginRespuesta registro(@RequestBody RegistroRequest datos) {
        Usuario usuario = usuarioService.registrar(datos);
        return new LoginRespuesta(jwtServicio.generarToken(usuario), UsuarioRespuesta.de(usuario));
    }

    // GET /perfil (con token): datos del usuario logueado
    @GetMapping("/perfil")
    public UsuarioRespuesta perfil(Authentication autenticacion) {
        return UsuarioRespuesta.de(usuarioActual(autenticacion));
    }

    // POST /renovar (con token): entrega un token nuevo
    @PostMapping("/renovar")
    public LoginRespuesta renovar(Authentication autenticacion) {
        Usuario usuario = usuarioActual(autenticacion);
        return new LoginRespuesta(jwtServicio.generarToken(usuario), UsuarioRespuesta.de(usuario));
    }

    // El nombre de la autenticación es el correo que venía dentro del token
    private Usuario usuarioActual(Authentication autenticacion) {
        return usuarioService.obtenerPorEmail(autenticacion.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Usuario no encontrado"));
    }
}
