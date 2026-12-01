package cl.zetabikes.backend.entities;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;

// Tabla categoria: cada producto pertenece a una (Bicicletas, Repuestos, Accesorios)
@Data
@Entity
@Table(name = "categoria")
public class Categoria {

    // Columnas de la tabla
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(unique = true, nullable = false)
    private String nombre;

    // Constructores: vacío (lo pide JPA) y con nombre (para crear datos)
    public Categoria() {
    }

    public Categoria(String nombre) {
        this.nombre = nombre;
    }
}
