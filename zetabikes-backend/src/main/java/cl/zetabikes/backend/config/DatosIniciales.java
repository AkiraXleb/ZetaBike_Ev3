package cl.zetabikes.backend.config;

import java.util.List;

import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import cl.zetabikes.backend.entities.Categoria;
import cl.zetabikes.backend.entities.Producto;
import cl.zetabikes.backend.entities.Usuario;
import cl.zetabikes.backend.repository.CategoriaRepository;
import cl.zetabikes.backend.repository.ProductoRepository;
import cl.zetabikes.backend.repository.UsuarioRepository;

// Al arrancar, si la base está vacía, crea usuarios, categorías y productos de prueba
@Component
public class DatosIniciales implements CommandLineRunner {

    private final CategoriaRepository categoriaRepo;
    private final ProductoRepository productoRepo;
    private final UsuarioRepository usuarioRepo;
    private final PasswordEncoder encoder;

    public DatosIniciales(CategoriaRepository categoriaRepo, ProductoRepository productoRepo,
            UsuarioRepository usuarioRepo, PasswordEncoder encoder) {
        this.categoriaRepo = categoriaRepo;
        this.productoRepo = productoRepo;
        this.usuarioRepo = usuarioRepo;
        this.encoder = encoder;
    }

    // Usuarios de prueba (si no hay ninguno)
    @Override
    public void run(String... args) {
        if (usuarioRepo.count() == 0) {
            usuarioRepo.save(new Usuario("11111111-1", "Administrador ZetaBikes", "admin@zetabikes.cl",
                    encoder.encode("admin123"), Usuario.ADMINISTRADOR));
            usuarioRepo.save(new Usuario("12345678-5", "Vendedor ZetaBikes", "vendedor@zetabikes.cl",
                    encoder.encode("vendedor123"), Usuario.VENDEDOR));
            usuarioRepo.save(new Usuario("19011022-2", "Cliente de Prueba", "cliente@gmail.com",
                    encoder.encode("cliente123"), Usuario.CLIENTE));
        }

        // Categorías y los 11 productos del catálogo (si no hay ninguna)
        if (categoriaRepo.count() == 0) {
            Categoria bicicletas = categoriaRepo.save(new Categoria("Bicicletas"));
            Categoria repuestos = categoriaRepo.save(new Categoria("Repuestos"));
            Categoria accesorios = categoriaRepo.save(new Categoria("Accesorios"));

            productoRepo.saveAll(List.of(
                    new Producto("BIC-001", "Bicicleta MTB Aro 29",
                            "Bicicleta de montaña aro 29, cuadro de aluminio, suspensión delantera, ideal para senderos exigentes.",
                            249990, 8, "/img/bic-001.png", bicicletas),
                    new Producto("BIC-002", "Bicicleta Urbana Aro 26",
                            "Bicicleta urbana cómoda para la ciudad, con canasto delantero incluido.",
                            189990, 10, "/img/bic-002.png", bicicletas),
                    new Producto("BIC-003", "Bicicleta de Ruta Aro 700",
                            "Bicicleta de ruta liviana, cuadro de aluminio, ideal para largas distancias.",
                            359990, 5, "/img/bic-003.png", bicicletas),
                    new Producto("BIC-004", "Bicicleta Infantil Aro 16",
                            "Bicicleta infantil con ruedines de apoyo y colores llamativos.",
                            79990, 12, "/img/bic-004.jpg", bicicletas),
                    new Producto("REP-001", "Cadena de Transmisión",
                            "Cadena compatible con bicicletas de 7 a 9 velocidades.",
                            12990, 30, "/img/rep-001.jpg", repuestos),
                    new Producto("REP-002", "Set de Pastillas de Freno",
                            "Pastillas de freno de disco, alto rendimiento.",
                            8990, 40, "/img/rep-002.jpg", repuestos),
                    new Producto("REP-003", "Cámara de Aire Aro 26",
                            "Cámara de aire de repuesto para neumáticos aro 26.",
                            4990, 50, "/img/rep-003.png", repuestos),
                    new Producto("ACC-001", "Casco de Ciclismo",
                            "Casco certificado, ajuste regulable y ventilado.",
                            24990, 20, "/img/acc-001.png", accesorios),
                    new Producto("ACC-002", "Luz LED Delantera y Trasera",
                            "Set de luces recargables por USB para mayor seguridad.",
                            9990, 25, "/img/acc-002.png", accesorios),
                    new Producto("ACC-003", "Candado de Seguridad",
                            "Candado tipo U, alta resistencia al corte.",
                            14990, 15, "/img/acc-003.png", accesorios),
                    new Producto("ACC-004", "Porta Botellas",
                            "Porta botellas para bicicleta, resistente y ligero.",
                            8990, 35, "/img/acc-004.png", accesorios)));
        }
    }
}
