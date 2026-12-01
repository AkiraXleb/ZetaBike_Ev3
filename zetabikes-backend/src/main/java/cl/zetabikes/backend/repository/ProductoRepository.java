package cl.zetabikes.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import cl.zetabikes.backend.entities.Producto;

// Acceso a la tabla producto. Spring arma la consulta SQL a partir del nombre del método
public interface ProductoRepository extends JpaRepository<Producto, Long> {

    List<Producto> findAllByOrderById();

    List<Producto> findByCategoriaIdOrderById(Long categoriaId);

    boolean existsByCodigo(String codigo);

    boolean existsByCategoriaId(Long categoriaId);

}
