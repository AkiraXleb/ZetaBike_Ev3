package cl.zetabikes.backend.services;

import java.util.List;
import java.util.Optional;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import cl.zetabikes.backend.entities.Categoria;
import cl.zetabikes.backend.entities.Producto;
import cl.zetabikes.backend.repository.CategoriaRepository;
import cl.zetabikes.backend.repository.DetalleBoletaRepository;
import cl.zetabikes.backend.repository.ProductoRepository;

// Reglas de negocio de los productos
@Service
public class ProductoServiceImpl implements ProductoService {

    private final ProductoRepository productoRepo;
    private final CategoriaRepository categoriaRepo;
    private final DetalleBoletaRepository detalleRepo;

    // Spring entrega los repositorios por el constructor
    public ProductoServiceImpl(ProductoRepository productoRepo, CategoriaRepository categoriaRepo,
            DetalleBoletaRepository detalleRepo) {
        this.productoRepo = productoRepo;
        this.categoriaRepo = categoriaRepo;
        this.detalleRepo = detalleRepo;
    }

    // Lista todos los productos, o solo los de una categoría
    @Override
    public List<Producto> obtenerTodos(Long categoriaId) {
        if (categoriaId == null) {
            return productoRepo.findAllByOrderById();
        }
        return productoRepo.findByCategoriaIdOrderById(categoriaId);
    }

    // Busca un producto (vacío si no existe)
    @Override
    public Optional<Producto> obtenerPorId(Long id) {
        return productoRepo.findById(id);
    }

    // Crea un producto: valida, deja el código en mayúsculas y revisa que no se repita
    @Override
    public Producto crear(Producto producto) {
        validar(producto);
        String codigo = producto.getCodigo().trim().toUpperCase();
        if (productoRepo.existsByCodigo(codigo)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ya existe un producto con el código " + codigo);
        }
        producto.setId(null);
        producto.setCodigo(codigo);
        producto.setCategoria(buscarCategoria(producto.getCategoria()));
        return productoRepo.save(producto);
    }

    // Edita un producto existente con los datos nuevos
    @Override
    public Producto actualizar(Long id, Producto datos) {
        Producto existente = productoRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Producto no encontrado"));
        validar(datos);
        String codigo = datos.getCodigo().trim().toUpperCase();
        if (!existente.getCodigo().equals(codigo) && productoRepo.existsByCodigo(codigo)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ya existe un producto con el código " + codigo);
        }
        existente.setCodigo(codigo);
        existente.setNombre(datos.getNombre().trim());
        existente.setDescripcion(datos.getDescripcion());
        existente.setPrecio(datos.getPrecio());
        existente.setStock(datos.getStock());
        existente.setImagen(datos.getImagen());
        existente.setCategoria(buscarCategoria(datos.getCategoria()));
        return productoRepo.save(existente);
    }

    // Elimina solo si el producto nunca se ha vendido
    @Override
    public void eliminar(Long id) {
        Producto producto = productoRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Producto no encontrado"));
        if (detalleRepo.existsByProductoId(id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "No se puede eliminar " + producto.getNombre() + ": aparece en boletas emitidas");
        }
        productoRepo.delete(producto);
    }

    // La categoría llega solo con su id: se busca la real en la base
    private Categoria buscarCategoria(Categoria categoria) {
        return categoriaRepo.findById(categoria.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "La categoría no existe"));
    }

    // Revisa los campos obligatorios; si algo falla responde 400
    private void validar(Producto producto) {
        if (producto.getCodigo() == null || producto.getCodigo().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El código es obligatorio");
        }
        if (producto.getNombre() == null || producto.getNombre().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El nombre es obligatorio");
        }
        if (producto.getPrecio() == null || producto.getPrecio() <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El precio debe ser mayor a 0");
        }
        if (producto.getStock() == null || producto.getStock() < 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El stock no puede ser negativo");
        }
        if (producto.getCategoria() == null || producto.getCategoria().getId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La categoría es obligatoria");
        }
    }
}
