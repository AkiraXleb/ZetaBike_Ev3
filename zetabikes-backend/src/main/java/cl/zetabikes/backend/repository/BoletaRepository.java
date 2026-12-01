package cl.zetabikes.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import cl.zetabikes.backend.entities.Boleta;

// Acceso a la tabla boleta. Spring arma la consulta SQL a partir del nombre del método
public interface BoletaRepository extends JpaRepository<Boleta, Long> {

    List<Boleta> findAllByOrderByIdDesc();

    List<Boleta> findByUsuarioEmailOrderByIdDesc(String email);

}
