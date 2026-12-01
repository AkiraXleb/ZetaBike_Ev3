package cl.zetabikes.backend.entities;

import java.time.LocalDateTime;
import java.util.List;

// Boleta que se devuelve al frontend, con el nombre y correo del cliente
public record BoletaRespuesta(Long id, LocalDateTime fecha, String clienteNombre, String clienteEmail, String cupon,
        Integer subtotal, Integer descuento, Integer total, String estado, List<DetalleBoleta> detalles) {

    public static BoletaRespuesta de(Boleta b) {
        return new BoletaRespuesta(b.getId(), b.getFecha(), b.getUsuario().getNombre(), b.getUsuario().getEmail(),
                b.getCupon(), b.getSubtotal(), b.getDescuento(), b.getTotal(), b.getEstado(), b.getDetalles());
    }
}
