package cl.zetabikes.backend.services;

import java.util.List;
import java.util.Optional;

import cl.zetabikes.backend.entities.Categoria;

// Operaciones disponibles sobre categorías (la lógica está en CategoriaServiceImpl)
public interface CategoriaService {

    List<Categoria> obtenerTodas();

    Optional<Categoria> obtenerPorId(Long id);

    Categoria crear(Categoria categoria);

    Categoria actualizar(Long id, Categoria datos);

    void eliminar(Long id);

}
