package cl.zetabikes.backend.entities;

// Respuesta del login y del registro: el token y los datos del usuario
public record LoginRespuesta(String token, UsuarioRespuesta usuario) {
}
