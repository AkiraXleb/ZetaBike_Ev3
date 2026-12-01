package cl.zetabikes.backend.entities;

import lombok.Data;

// Datos que llegan al iniciar sesión
@Data
public class LoginRequest {
    private String email;
    private String password;
}
