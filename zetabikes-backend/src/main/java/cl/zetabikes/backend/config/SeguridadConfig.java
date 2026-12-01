package cl.zetabikes.backend.config;

import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import cl.zetabikes.backend.entities.Usuario;
import cl.zetabikes.backend.seguridad.JwtFiltro;
import cl.zetabikes.backend.seguridad.JwtServicio;

// Configuración de seguridad: qué rol puede usar cada ruta, CORS y cifrado de contraseñas
@Configuration
public class SeguridadConfig {

    private static final String ADMIN = Usuario.ADMINISTRADOR;
    private static final String VENDEDOR = Usuario.VENDEDOR;
    private static final String CLIENTE = Usuario.CLIENTE;

    @Value("${frontend.url}")
    private String frontendUrl;

    // Reglas de acceso. Se revisan de arriba hacia abajo y gana la primera que coincide
    // Sin token -> 401. Con token pero sin el rol -> 403
    @Bean
    public SecurityFilterChain filtroSeguridad(HttpSecurity http, JwtServicio jwtServicio) throws Exception {
        http
                .csrf(csrf -> csrf.disable())
                .cors(Customizer.withDefaults())
                .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .exceptionHandling(e -> e.authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)))
                .authorizeHttpRequests(rutas -> rutas
                        .requestMatchers("/error", "/swagger-ui.html", "/swagger-ui/**", "/v3/api-docs/**").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/v1/auth/login", "/api/v1/auth/registro").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/v1/productos/**", "/api/v1/categorias/**").permitAll()
                        .requestMatchers("/api/v1/productos/**", "/api/v1/categorias/**").hasRole(ADMIN)
                        .requestMatchers("/api/v1/usuarios/**").hasRole(ADMIN)
                        .requestMatchers(HttpMethod.GET, "/api/v1/boletas/mias").authenticated()
                        .requestMatchers(HttpMethod.POST, "/api/v1/boletas").hasAnyRole(CLIENTE, ADMIN)
                        .requestMatchers(HttpMethod.GET, "/api/v1/boletas/**").hasAnyRole(ADMIN, VENDEDOR)
                        .requestMatchers("/api/v1/boletas/**").hasRole(ADMIN)
                        .anyRequest().authenticated())
                .addFilterBefore(new JwtFiltro(jwtServicio), UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }

    // CORS: permite que el frontend (localhost:3000) llame a la API
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOrigins(List.of(frontendUrl));
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("Authorization", "Content-Type"));
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }

    // BCrypt para cifrar y comparar contraseñas
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}
