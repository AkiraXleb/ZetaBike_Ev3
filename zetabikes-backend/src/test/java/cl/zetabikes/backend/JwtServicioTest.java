package cl.zetabikes.backend;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.Test;

import cl.zetabikes.backend.entities.Usuario;
import cl.zetabikes.backend.seguridad.JwtServicio;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.JwtException;

// Pruebas del token: datos guardados, vencimiento y tokens falsos o alterados
class JwtServicioTest {

    private static final String SECRETO = "clave-de-pruebas-zetabikes-con-mas-de-32-bytes";

    private Usuario vendedor() {
        return new Usuario("12345678-5", "Vendedor", "vendedor@zetabikes.cl", "x", Usuario.VENDEDOR);
    }

    @Test
    void elTokenGuardaCorreoRolYNombre() {
        JwtServicio servicio = new JwtServicio(SECRETO, 60);
        Claims datos = servicio.leerToken(servicio.generarToken(vendedor()));
        assertEquals("vendedor@zetabikes.cl", datos.getSubject());
        assertEquals(Usuario.VENDEDOR, datos.get("rol", String.class));
        assertEquals("Vendedor", datos.get("nombre", String.class));
    }

    @Test
    void venceSegunLosMinutosConfigurados() {
        JwtServicio servicio = new JwtServicio(SECRETO, 60);
        Claims datos = servicio.leerToken(servicio.generarToken(vendedor()));
        long duracion = datos.getExpiration().getTime() - datos.getIssuedAt().getTime();
        assertEquals(60 * 60 * 1000, duracion);
    }

    @Test
    void tokenVencidoSeRechaza() {
        JwtServicio servicio = new JwtServicio(SECRETO, -1);
        String token = servicio.generarToken(vendedor());
        assertThrows(ExpiredJwtException.class, () -> servicio.leerToken(token));
    }

    @Test
    void tokenFirmadoConOtraClaveSeRechaza() {
        JwtServicio otro = new JwtServicio("otra-clave-distinta-tambien-de-32-bytes-o-mas", 60);
        String token = otro.generarToken(vendedor());
        JwtServicio servicio = new JwtServicio(SECRETO, 60);
        assertThrows(JwtException.class, () -> servicio.leerToken(token));
    }

    @Test
    void tokenAlteradoSeRechaza() {
        JwtServicio servicio = new JwtServicio(SECRETO, 60);
        String token = servicio.generarToken(vendedor());
        String alterado = token.substring(0, token.length() - 2) + "xx";
        assertThrows(JwtException.class, () -> servicio.leerToken(alterado));
    }
}
