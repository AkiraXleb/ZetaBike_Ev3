package cl.zetabikes.backend;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;

import cl.zetabikes.backend.util.ValidadorRut;

// Pruebas del RUT: dígito verificador y RUT válidos e inválidos
class ValidadorRutTest {

    @Test
    void calculaElDigitoVerificador() {
        assertEquals("5", ValidadorRut.calcularDv("12345678"));
        assertEquals("1", ValidadorRut.calcularDv("11111111"));
        assertEquals("k", ValidadorRut.calcularDv("10000013"));
        assertEquals("0", ValidadorRut.calcularDv("10000004"));
    }

    @Test
    void aceptaRutValidoConYSinPuntos() {
        assertTrue(ValidadorRut.esValido("12345678-5"));
        assertTrue(ValidadorRut.esValido("12.345.678-5"));
        assertTrue(ValidadorRut.esValido("10000013-K"));
        assertTrue(ValidadorRut.esValido("1234567-4"));
    }

    @Test
    void rechazaRutInvalido() {
        assertFalse(ValidadorRut.esValido("12345678-9"));
        assertFalse(ValidadorRut.esValido("12345678"));
        assertFalse(ValidadorRut.esValido("abc"));
        assertFalse(ValidadorRut.esValido(""));
        assertFalse(ValidadorRut.esValido(null));
    }

    @Test
    void normalizaQuitandoPuntos() {
        assertEquals("10000013-k", ValidadorRut.normalizar("10.000.013-K"));
    }
}
