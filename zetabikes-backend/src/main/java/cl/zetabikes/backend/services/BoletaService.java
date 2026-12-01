package cl.zetabikes.backend.services;

import java.util.List;
import java.util.Optional;

import cl.zetabikes.backend.entities.Boleta;
import cl.zetabikes.backend.entities.CompraRequest;

// Operaciones disponibles sobre boletas (la lógica está en BoletaServiceImpl)
public interface BoletaService {

    List<Boleta> obtenerTodas();

    Optional<Boleta> obtenerPorId(Long id);

    List<Boleta> obtenerDelCliente(String email);

    Boleta crear(String email, CompraRequest compra);

    Boleta cambiarEstado(Long id, String estado);

    void eliminar(Long id);

}
