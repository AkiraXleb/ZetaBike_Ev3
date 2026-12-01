package cl.zetabikes.backend.entities;

// Usuario que se devuelve al frontend, sin la contraseña
public record UsuarioRespuesta(Long id, String run, String nombre, String email, String rol) {

    public static UsuarioRespuesta de(Usuario u) {
        return new UsuarioRespuesta(u.getId(), u.getRun(), u.getNombre(), u.getEmail(), u.getRol());
    }
}
