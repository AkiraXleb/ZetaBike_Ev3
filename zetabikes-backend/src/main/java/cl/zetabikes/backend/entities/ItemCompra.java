package cl.zetabikes.backend.entities;

import lombok.Data;

// Un producto del carrito al comprar: su id y la cantidad
@Data
public class ItemCompra {
    private Long productoId;
    private Integer cantidad;

    public ItemCompra() {
    }

    public ItemCompra(Long productoId, Integer cantidad) {
        this.productoId = productoId;
        this.cantidad = cantidad;
    }
}
