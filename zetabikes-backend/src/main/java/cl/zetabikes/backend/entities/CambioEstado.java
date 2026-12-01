package cl.zetabikes.backend.entities;

import lombok.Data;

// Datos que llegan al cambiar el estado de una boleta
@Data
public class CambioEstado {
    private String estado;
}
