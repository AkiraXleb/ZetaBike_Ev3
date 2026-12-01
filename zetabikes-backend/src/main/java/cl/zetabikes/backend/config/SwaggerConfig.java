package cl.zetabikes.backend.config;

import org.springframework.context.annotation.Configuration;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.enums.SecuritySchemeType;
import io.swagger.v3.oas.annotations.info.Info;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.security.SecurityScheme;

@Configuration
@OpenAPIDefinition(
        info = @Info(title = "API ZetaBikes", version = "v1",
                description = "Tienda y taller de bicicletas ZetaBikes - DSY1104 Evaluación Parcial 3"),
        security = @SecurityRequirement(name = "bearerAuth"))
// Documentación de la API en /swagger-ui.html con el botón Authorize para pegar el token
@SecurityScheme(name = "bearerAuth", type = SecuritySchemeType.HTTP, scheme = "bearer", bearerFormat = "JWT")
public class SwaggerConfig {
}
