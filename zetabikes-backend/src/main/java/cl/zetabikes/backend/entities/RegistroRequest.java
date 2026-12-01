package cl.zetabikes.backend.entities;

import lombok.Data;

// Datos que llegan al registrarse desde la tienda
@Data
public class RegistroRequest {
    private String run;
    private String nombre;
    private String email;
    private String password;
}
