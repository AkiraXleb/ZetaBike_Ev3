package cl.zetabikes.backend.entities;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Data;

// Tabla producto: lo que se vende en la tienda
@Data
@Entity
@Table(name = "producto")
public class Producto {

    // Columnas de la tabla. categoria es la llave foránea categoria_id
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(unique = true, nullable = false)
    private String codigo;
    private String nombre;
    @Column(length = 500)
    private String descripcion;
    private Integer precio;
    private Integer stock;
    private String imagen;

    @ManyToOne
    @JoinColumn(name = "categoria_id", nullable = false)
    private Categoria categoria;

    // Constructores: vacío (lo pide JPA) y completo (para DatosIniciales)
    public Producto() {
    }

    public Producto(String codigo, String nombre, String descripcion, Integer precio, Integer stock, String imagen,
            Categoria categoria) {
        this.codigo = codigo;
        this.nombre = nombre;
        this.descripcion = descripcion;
        this.precio = precio;
        this.stock = stock;
        this.imagen = imagen;
        this.categoria = categoria;
    }
}
