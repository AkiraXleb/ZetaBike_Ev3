package cl.zetabikes.backend.services;

import java.util.List;
import java.util.Optional;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import cl.zetabikes.backend.entities.Categoria;
import cl.zetabikes.backend.repository.CategoriaRepository;
import cl.zetabikes.backend.repository.ProductoRepository;

// Reglas de negocio de las categorías
@Service
public class CategoriaServiceImpl implements CategoriaService {

    private final CategoriaRepository categoriaRepo;
    private final ProductoRepository productoRepo;

    // Spring entrega los repositorios por el constructor
    public CategoriaServiceImpl(CategoriaRepository categoriaRepo, ProductoRepository productoRepo) {
        this.categoriaRepo = categoriaRepo;
        this.productoRepo = productoRepo;
    }

    // Lista todas las categorías ordenadas por id
    @Override
    public List<Categoria> obtenerTodas() {
        return categoriaRepo.findAllByOrderById();
    }

    // Busca una categoría (vacío si no existe)
    @Override
    public Optional<Categoria> obtenerPorId(Long id) {
        return categoriaRepo.findById(id);
    }

    // Crea una categoría: nombre obligatorio y no repetido
    @Override
    public Categoria crear(Categoria categoria) {
        String nombre = validarNombre(categoria);
        if (categoriaRepo.existsByNombreIgnoreCase(nombre)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ya existe la categoría " + nombre);
        }
        categoria.setId(null);
        categoria.setNombre(nombre);
        return categoriaRepo.save(categoria);
    }

    // Cambia el nombre, revisando que no choque con otra categoría
    @Override
    public Categoria actualizar(Long id, Categoria datos) {
        Categoria existente = buscar(id);
        String nombre = validarNombre(datos);
        if (!existente.getNombre().equalsIgnoreCase(nombre) && categoriaRepo.existsByNombreIgnoreCase(nombre)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ya existe la categoría " + nombre);
        }
        existente.setNombre(nombre);
        return categoriaRepo.save(existente);
    }

    // Elimina solo si ningún producto la usa
    @Override
    public void eliminar(Long id) {
        Categoria categoria = buscar(id);
        if (productoRepo.existsByCategoriaId(id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "No se puede eliminar " + categoria.getNombre() + ": tiene productos asociados");
        }
        categoriaRepo.delete(categoria);
    }

    // Ayudantes: buscar o lanzar 404, y validar el nombre
    private Categoria buscar(Long id) {
        return categoriaRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Categoría no encontrada"));
    }

    private String validarNombre(Categoria categoria) {
        if (categoria.getNombre() == null || categoria.getNombre().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El nombre de la categoría es obligatorio");
        }
        return categoria.getNombre().trim();
    }
}
