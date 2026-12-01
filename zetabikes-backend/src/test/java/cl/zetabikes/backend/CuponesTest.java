package cl.zetabikes.backend;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.Test;

import cl.zetabikes.backend.util.Cupones;

// Pruebas de los cupones y del cálculo del descuento
class CuponesTest {

    @Test
    void reconoceLosTresCupones() {
        assertEquals(10, Cupones.porcentaje("BICI10"));
        assertEquals(20, Cupones.porcentaje("bici20"));
        assertEquals(30, Cupones.porcentaje(" BICI30 "));
    }

    @Test
    void cuponInexistenteOVacioEsCero() {
        assertEquals(0, Cupones.porcentaje("BICI50"));
        assertEquals(0, Cupones.porcentaje(""));
        assertEquals(0, Cupones.porcentaje(null));
    }

    @Test
    void calculaElDescuentoRedondeado() {
        assertEquals(25000, Cupones.descuento(250000, 10));
        assertEquals(2598, Cupones.descuento(12990, 20));
        assertEquals(1235, Cupones.descuento(12345, 10));
        assertEquals(0, Cupones.descuento(12990, 0));
    }
}
