package cl.zetabikes.backend.entities;

import java.util.ArrayList;
import java.util.List;

import lombok.Data;

// Datos que llegan al pagar: cupón y lista de productos
@Data
public class CompraRequest {
    private String cupon;
    private List<ItemCompra> items = new ArrayList<>();
}
