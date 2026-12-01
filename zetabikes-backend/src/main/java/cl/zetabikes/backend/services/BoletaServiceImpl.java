package cl.zetabikes.backend.services;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import cl.zetabikes.backend.entities.Boleta;
import cl.zetabikes.backend.entities.CompraRequest;
import cl.zetabikes.backend.entities.DetalleBoleta;
import cl.zetabikes.backend.entities.ItemCompra;
import cl.zetabikes.backend.entities.Producto;
import cl.zetabikes.backend.entities.Usuario;
import cl.zetabikes.backend.repository.BoletaRepository;
import cl.zetabikes.backend.repository.ProductoRepository;
import cl.zetabikes.backend.repository.UsuarioRepository;
import cl.zetabikes.backend.util.Cupones;

// Reglas de negocio de las compras (boletas)
@Service
public class BoletaServiceImpl implements BoletaService {

    private static final List<String> ESTADOS = List.of(Boleta.PAGADA, Boleta.DESPACHADA, Boleta.ENTREGADA,
            Boleta.ANULADA);

    private final BoletaRepository boletaRepo;
    private final ProductoRepository productoRepo;
    private final UsuarioRepository usuarioRepo;

    // Spring entrega los repositorios por el constructor
    public BoletaServiceImpl(BoletaRepository boletaRepo, ProductoRepository productoRepo,
            UsuarioRepository usuarioRepo) {
        this.boletaRepo = boletaRepo;
        this.productoRepo = productoRepo;
        this.usuarioRepo = usuarioRepo;
    }

    // Consultas: todas, una, o las de un cliente
    @Override
    public List<Boleta> obtenerTodas() {
        return boletaRepo.findAllByOrderByIdDesc();
    }

    @Override
    public Optional<Boleta> obtenerPorId(Long id) {
        return boletaRepo.findById(id);
    }

    @Override
    public List<Boleta> obtenerDelCliente(String email) {
        return boletaRepo.findByUsuarioEmailOrderByIdDesc(email);
    }

    // Crea la boleta del usuario logueado
    // 1) revisa carrito y stock  2) descuenta stock  3) calcula subtotal, cupón y total  4) guarda
    // Con @Transactional, si algo falla a la mitad no se guarda nada
    @Override
    @Transactional
    public Boleta crear(String email, CompraRequest compra) {
        Usuario usuario = usuarioRepo.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Usuario no encontrado"));
        if (compra.getItems() == null || compra.getItems().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El carrito está vacío");
        }

        Boleta boleta = new Boleta();
        int subtotal = 0;
        for (ItemCompra item : compra.getItems()) {
            if (item.getCantidad() == null || item.getCantidad() <= 0) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La cantidad debe ser mayor a 0");
            }
            Producto producto = productoRepo.findById(item.getProductoId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST,
                            "El producto " + item.getProductoId() + " no existe"));
            if (producto.getStock() < item.getCantidad()) {
                throw new ResponseStatusException(HttpStatus.CONFLICT,
                        "Stock insuficiente de " + producto.getNombre() + " (quedan " + producto.getStock() + ")");
            }
            producto.setStock(producto.getStock() - item.getCantidad());
            productoRepo.save(producto);

            DetalleBoleta detalle = new DetalleBoleta(producto, item.getCantidad());
            boleta.getDetalles().add(detalle);
            subtotal += detalle.getSubtotal();
        }

        int porcentaje = Cupones.porcentaje(compra.getCupon());
        int descuento = Cupones.descuento(subtotal, porcentaje);

        boleta.setUsuario(usuario);
        boleta.setFecha(LocalDateTime.now());
        boleta.setCupon(porcentaje > 0 ? compra.getCupon().trim().toUpperCase() : null);
        boleta.setSubtotal(subtotal);
        boleta.setDescuento(descuento);
        boleta.setTotal(subtotal - descuento);
        boleta.setEstado(Boleta.PAGADA);
        return boletaRepo.save(boleta);
    }

    // Cambia el estado. Una boleta anulada ya no cambia; al anular se devuelve el stock
    @Override
    @Transactional
    public Boleta cambiarEstado(Long id, String estado) {
        Boleta boleta = buscar(id);
        if (!ESTADOS.contains(estado)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Estado no válido: " + estado);
        }
        if (Boleta.ANULADA.equals(boleta.getEstado())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "La boleta ya está anulada");
        }
        if (Boleta.ANULADA.equals(estado)) {
            devolverStock(boleta);
        }
        boleta.setEstado(estado);
        return boletaRepo.save(boleta);
    }

    // Elimina la boleta y devuelve el stock si no estaba anulada
    @Override
    @Transactional
    public void eliminar(Long id) {
        Boleta boleta = buscar(id);
        if (!Boleta.ANULADA.equals(boleta.getEstado())) {
            devolverStock(boleta);
        }
        boletaRepo.delete(boleta);
    }

    // Suma de vuelta al stock las cantidades de la boleta
    private void devolverStock(Boleta boleta) {
        for (DetalleBoleta detalle : boleta.getDetalles()) {
            Producto producto = detalle.getProducto();
            producto.setStock(producto.getStock() + detalle.getCantidad());
            productoRepo.save(producto);
        }
    }

    // Busca la boleta o responde 404
    private Boleta buscar(Long id) {
        return boletaRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Boleta no encontrada"));
    }
}
