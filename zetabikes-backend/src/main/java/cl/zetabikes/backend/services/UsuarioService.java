package cl.zetabikes.backend.services;

import java.util.List;
import java.util.Optional;

import cl.zetabikes.backend.entities.RegistroRequest;
import cl.zetabikes.backend.entities.Usuario;

// Operaciones disponibles sobre usuarios (la lógica está en UsuarioServiceImpl)
public interface UsuarioService {

    List<Usuario> obtenerTodos();

    Optional<Usuario> obtenerPorId(Long id);

    Optional<Usuario> obtenerPorEmail(String email);

    Usuario crear(Usuario usuario);

    Usuario registrar(RegistroRequest datos);

    Usuario actualizar(Long id, Usuario datos);

    void eliminar(Long id);

    Usuario login(String email, String password);

}
