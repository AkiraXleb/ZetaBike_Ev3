package cl.zetabikes.backend.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import cl.zetabikes.backend.entities.Usuario;
import cl.zetabikes.backend.entities.UsuarioRespuesta;
import cl.zetabikes.backend.services.UsuarioService;

// Rutas de usuarios: /api/v1/usuarios (solo ADMINISTRADOR). Nunca devuelve la contraseña
@RestController
@RequestMapping("api/v1/usuarios")
public class UsuarioController {

    private final UsuarioService usuarioService;

    // Spring entrega el servicio por el constructor
    public UsuarioController(UsuarioService usuarioService) {
        this.usuarioService = usuarioService;
    }

    // GET: lista todos
    @GetMapping
    public List<UsuarioRespuesta> listar() {
        return usuarioService.obtenerTodos().stream()
                .map(UsuarioRespuesta::de)
                .toList();
    }

    // GET /{id}: un usuario, o 404
    @GetMapping("/{id}")
    public ResponseEntity<UsuarioRespuesta> obtenerPorId(@PathVariable Long id) {
        return usuarioService.obtenerPorId(id)
                .map(u -> ResponseEntity.ok(UsuarioRespuesta.de(u)))
                .orElse(ResponseEntity.notFound().build());
    }

    // POST: crea (responde 201)
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public UsuarioRespuesta crear(@RequestBody Usuario usuario) {
        return UsuarioRespuesta.de(usuarioService.crear(usuario));
    }

    // PUT /{id}: edita
    @PutMapping("/{id}")
    public UsuarioRespuesta actualizar(@PathVariable Long id, @RequestBody Usuario usuario) {
        return UsuarioRespuesta.de(usuarioService.actualizar(id, usuario));
    }

    // DELETE /{id}: elimina (responde 204)
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(@PathVariable Long id) {
        usuarioService.eliminar(id);
    }
}
