package cl.zetabikes.backend.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import cl.zetabikes.backend.entities.Usuario;

// Acceso a la tabla usuario. Spring arma la consulta SQL a partir del nombre del método
public interface UsuarioRepository extends JpaRepository<Usuario, Long> {

    Optional<Usuario> findByEmail(String email);

    boolean existsByEmail(String email);

    boolean existsByRun(String run);

    long countByRol(String rol);

    List<Usuario> findAllByOrderById();

}
