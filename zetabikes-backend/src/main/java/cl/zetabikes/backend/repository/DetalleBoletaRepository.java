package cl.zetabikes.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import cl.zetabikes.backend.entities.DetalleBoleta;

// Acceso a la tabla detalle_boleta. Solo se usa para saber si un producto ya se vendió
public interface DetalleBoletaRepository extends JpaRepository<DetalleBoleta, Long> {

    boolean existsByProductoId(Long productoId);

}
