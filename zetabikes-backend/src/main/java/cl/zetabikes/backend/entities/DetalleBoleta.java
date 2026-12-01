package cl.zetabikes.backend.entities;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Data;

// Tabla detalle_boleta: una línea de la boleta (un producto y su cantidad)
@Data
@Entity
@Table(name = "detalle_boleta")
public class DetalleBoleta {

    // Columnas. El precio se copia al comprar para que la boleta no cambie si después sube el precio
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "producto_id", nullable = false)
    private Producto producto;

    private Integer cantidad;
    private Integer precioUnitario;
    private Integer subtotal;

    // Constructores: vacío (JPA) y uno que calcula precio unitario y subtotal
    public DetalleBoleta() {
    }

    public DetalleBoleta(Producto producto, Integer cantidad) {
        this.producto = producto;
        this.cantidad = cantidad;
        this.precioUnitario = producto.getPrecio();
        this.subtotal = producto.getPrecio() * cantidad;
    }
}
