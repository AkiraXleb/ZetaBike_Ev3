package cl.zetabikes.backend.services;

import java.util.List;
import java.util.Optional;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import cl.zetabikes.backend.entities.RegistroRequest;
import cl.zetabikes.backend.entities.Usuario;
import cl.zetabikes.backend.repository.UsuarioRepository;
import cl.zetabikes.backend.util.ValidadorRut;

// Reglas de negocio de los usuarios, el registro y el login
@Service
public class UsuarioServiceImpl implements UsuarioService {

    private static final List<String> ROLES = List.of(Usuario.ADMINISTRADOR, Usuario.VENDEDOR, Usuario.CLIENTE);

    private final UsuarioRepository usuarioRepo;
    private final PasswordEncoder encoder;

    // Spring entrega el repositorio y el cifrador de contraseñas
    public UsuarioServiceImpl(UsuarioRepository usuarioRepo, PasswordEncoder encoder) {
        this.usuarioRepo = usuarioRepo;
        this.encoder = encoder;
    }

    // Consultas simples
    @Override
    public List<Usuario> obtenerTodos() {
        return usuarioRepo.findAllByOrderById();
    }

    @Override
    public Optional<Usuario> obtenerPorId(Long id) {
        return usuarioRepo.findById(id);
    }

    @Override
    public Optional<Usuario> obtenerPorEmail(String email) {
        return usuarioRepo.findByEmail(email);
    }

    // Crea un usuario con cualquier rol (lo usa el administrador)
    // Valida, normaliza RUN y correo, revisa que no se repitan y cifra la contraseña
    @Override
    public Usuario crear(Usuario usuario) {
        validarDatos(usuario.getRun(), usuario.getNombre(), usuario.getEmail());
        validarPassword(usuario.getPassword());
        validarRol(usuario.getRol());
        String run = ValidadorRut.normalizar(usuario.getRun());
        String email = usuario.getEmail().trim().toLowerCase();
        validarNoRepetido(run, email);

        usuario.setId(null);
        usuario.setRun(run);
        usuario.setNombre(usuario.getNombre().trim());
        usuario.setEmail(email);
        usuario.setPassword(encoder.encode(usuario.getPassword()));
        return usuarioRepo.save(usuario);
    }

    // Registro desde la tienda: igual que crear, pero siempre con rol CLIENTE
    @Override
    public Usuario registrar(RegistroRequest datos) {
        Usuario nuevo = new Usuario(datos.getRun(), datos.getNombre(), datos.getEmail(), datos.getPassword(),
                Usuario.CLIENTE);
        return crear(nuevo);
    }

    // Edita un usuario. La contraseña solo cambia si viene escrita
    // No deja quitarle el rol al único administrador
    @Override
    public Usuario actualizar(Long id, Usuario datos) {
        Usuario existente = buscar(id);
        validarDatos(datos.getRun(), datos.getNombre(), datos.getEmail());
        validarRol(datos.getRol());
        String run = ValidadorRut.normalizar(datos.getRun());
        String email = datos.getEmail().trim().toLowerCase();
        if (!existente.getRun().equals(run) && usuarioRepo.existsByRun(run)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ya existe un usuario con el RUN " + run);
        }
        if (!existente.getEmail().equals(email) && usuarioRepo.existsByEmail(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ya existe un usuario con el correo " + email);
        }
        if (Usuario.ADMINISTRADOR.equals(existente.getRol()) && !Usuario.ADMINISTRADOR.equals(datos.getRol())
                && usuarioRepo.countByRol(Usuario.ADMINISTRADOR) <= 1) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Debe quedar al menos un administrador");
        }

        existente.setRun(run);
        existente.setNombre(datos.getNombre().trim());
        existente.setEmail(email);
        existente.setRol(datos.getRol());
        if (datos.getPassword() != null && !datos.getPassword().isBlank()) {
            validarPassword(datos.getPassword());
            existente.setPassword(encoder.encode(datos.getPassword()));
        }
        return usuarioRepo.save(existente);
    }

    // Elimina un usuario, salvo que sea el único administrador
    @Override
    public void eliminar(Long id) {
        Usuario usuario = buscar(id);
        if (Usuario.ADMINISTRADOR.equals(usuario.getRol()) && usuarioRepo.countByRol(Usuario.ADMINISTRADOR) <= 1) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "No se puede eliminar al único administrador");
        }
        usuarioRepo.delete(usuario);
    }

    // Login: busca por correo y compara la contraseña con BCrypt
    // Si algo no coincide responde 401 con el mismo mensaje
    @Override
    public Usuario login(String email, String password) {
        if (email == null || password == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Correo o contraseña incorrectos");
        }
        Usuario usuario = usuarioRepo.findByEmail(email.trim().toLowerCase())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED,
                        "Correo o contraseña incorrectos"));
        if (!encoder.matches(password, usuario.getPassword())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Correo o contraseña incorrectos");
        }
        return usuario;
    }

    // Ayudantes de validación (cada uno responde 400 o 409 si falla)
    private Usuario buscar(Long id) {
        return usuarioRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuario no encontrado"));
    }

    private void validarDatos(String run, String nombre, String email) {
        if (!ValidadorRut.esValido(run)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El RUN no es válido");
        }
        if (nombre == null || nombre.trim().length() < 3) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El nombre debe tener al menos 3 letras");
        }
        if (email == null || !email.trim().matches("^[^@\\s]+@[^@\\s]+\\.[a-zA-Z]{2,}$")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El correo no es válido");
        }
    }

    private void validarPassword(String password) {
        if (password == null || password.length() < 6) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "La contraseña debe tener al menos 6 caracteres");
        }
    }

    private void validarRol(String rol) {
        if (!ROLES.contains(rol)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Rol no válido: " + rol);
        }
    }

    private void validarNoRepetido(String run, String email) {
        if (usuarioRepo.existsByRun(run)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ya existe un usuario con el RUN " + run);
        }
        if (usuarioRepo.existsByEmail(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ya existe un usuario con el correo " + email);
        }
    }
}
