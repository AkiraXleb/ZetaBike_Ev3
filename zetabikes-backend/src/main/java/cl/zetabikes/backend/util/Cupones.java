package cl.zetabikes.backend.util;

import java.util.Map;

// Cupones de descuento BICI10, BICI20 y BICI30
public final class Cupones {

    private static final Map<String, Integer> PORCENTAJES = Map.of(
            "BICI10", 10,
            "BICI20", 20,
            "BICI30", 30);

    private Cupones() {
    }

    // Porcentaje del cupón, o 0 si no existe
    public static int porcentaje(String cupon) {
        if (cupon == null) {
            return 0;
        }
        return PORCENTAJES.getOrDefault(cupon.trim().toUpperCase(), 0);
    }

    // Descuento en pesos, redondeado
    public static int descuento(int subtotal, int porcentaje) {
        return (int) Math.round(subtotal * porcentaje / 100.0);
    }
}
