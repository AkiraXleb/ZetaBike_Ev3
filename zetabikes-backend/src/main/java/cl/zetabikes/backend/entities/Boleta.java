package cl.zetabikes.backend.entities;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import lombok.Data;

// Tabla boleta: una compra hecha por un usuario
@Data
@Entity
@Table(name = "boleta")
public class Boleta {

    // Los cuatro estados posibles de una boleta
    public static final String PAGADA = "Pagada";
    public static final String DESPACHADA = "Despachada";
    public static final String ENTREGADA = "Entregada";
    public static final String ANULADA = "Anulada";

    // Columnas de la tabla. usuario es la llave foránea usuario_id
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private LocalDateTime fecha;

    @ManyToOne
    @JoinColumn(name = "usuario_id", nullable = false)
    private Usuario usuario;

    private String cupon;
    private Integer subtotal;
    private Integer descuento;
    private Integer total;
    private String estado;

    // Productos de la boleta: se guardan y borran junto con ella
    @OneToMany(cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    @JoinColumn(name = "boleta_id")
    private List<DetalleBoleta> detalles = new ArrayList<>();

    // Constructor vacío (lo pide JPA)
    public Boleta() {
    }
}
