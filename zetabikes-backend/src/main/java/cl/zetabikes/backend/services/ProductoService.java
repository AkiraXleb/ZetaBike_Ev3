package cl.zetabikes.backend.services;

import java.util.List;
import java.util.Optional;

import cl.zetabikes.backend.entities.Producto;

// Operaciones disponibles sobre productos (la lógica está en ProductoServiceImpl)
public interface ProductoService {

    List<Producto> obtenerTodos(Long categoriaId);

    Optional<Producto> obtenerPorId(Long id);

    Producto crear(Producto producto);

    Producto actualizar(Long id, Producto datos);

    void eliminar(Long id);

}
