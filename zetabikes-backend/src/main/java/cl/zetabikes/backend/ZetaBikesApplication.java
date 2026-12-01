package cl.zetabikes.backend;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

// Punto de partida: al ejecutar main se levanta toda la API en el puerto 8080
@SpringBootApplication
public class ZetaBikesApplication {

	public static void main(String[] args) {
		SpringApplication.run(ZetaBikesApplication.class, args);
	}

}
