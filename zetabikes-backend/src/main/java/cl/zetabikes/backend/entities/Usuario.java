package cl.zetabikes.backend.entities;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;

// Tabla usuario: clientes, vendedores y administradores
@Data
@Entity
@Table(name = "usuario")
public class Usuario {

    // Los tres roles posibles
    public static final String ADMINISTRADOR = "ADMINISTRADOR";
    public static final String VENDEDOR = "VENDEDOR";
    public static final String CLIENTE = "CLIENTE";

    // Columnas de la tabla. La contraseña se guarda cifrada con BCrypt
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(unique = true, nullable = false)
    private String run;
    private String nombre;
    @Column(unique = true, nullable = false)
    private String email;
    private String password;
    private String rol;

    // Constructores: vacío (lo pide JPA) y completo
    public Usuario() {
    }

    public Usuario(String run, String nombre, String email, String password, String rol) {
        this.run = run;
        this.nombre = nombre;
        this.email = email;
        this.password = password;
        this.rol = rol;
    }
}
