package cl.zetabikes.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import cl.zetabikes.backend.entities.Categoria;

// Acceso a la tabla categoria. Spring arma la consulta SQL a partir del nombre del método
public interface CategoriaRepository extends JpaRepository<Categoria, Long> {

    List<Categoria> findAllByOrderById();

    boolean existsByNombreIgnoreCase(String nombre);

}
