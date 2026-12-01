package cl.zetabikes.backend.seguridad;

import java.nio.charset.StandardCharsets;
import java.util.Date;

import javax.crypto.SecretKey;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import cl.zetabikes.backend.entities.Usuario;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

// Crea y lee los tokens JWT (cabecera.datos.firma)
@Service
public class JwtServicio {

    private final SecretKey clave;
    private final long minutos;

    // Lee la clave secreta y los minutos de duración desde application.yaml
    public JwtServicio(@Value("${jwt.secreto}") String secreto, @Value("${jwt.minutos}") long minutos) {
        this.clave = Keys.hmacShaKeyFor(secreto.getBytes(StandardCharsets.UTF_8));
        this.minutos = minutos;
    }

    // Crea un token con el correo, el rol y el nombre, firmado con la clave
    public String generarToken(Usuario usuario) {
        Date ahora = new Date();
        Date vence = new Date(ahora.getTime() + minutos * 60 * 1000);
        return Jwts.builder()
                .subject(usuario.getEmail())
                .claim("rol", usuario.getRol())
                .claim("nombre", usuario.getNombre())
                .issuedAt(ahora)
                .expiration(vence)
                .signWith(clave)
                .compact();
    }

    // Lee un token: si la firma no coincide o venció, lanza un error
    public Claims leerToken(String token) {
        return Jwts.parser()
                .verifyWith(clave)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }
}
