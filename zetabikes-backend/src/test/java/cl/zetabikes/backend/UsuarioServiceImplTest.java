package cl.zetabikes.backend;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

import cl.zetabikes.backend.entities.RegistroRequest;
import cl.zetabikes.backend.entities.Usuario;
import cl.zetabikes.backend.repository.UsuarioRepository;
import cl.zetabikes.backend.services.UsuarioServiceImpl;

// Pruebas del servicio de usuarios. El repositorio es mock; BCrypt es el real
class UsuarioServiceImplTest {

    private UsuarioRepository repo;
    private PasswordEncoder encoder;
    private UsuarioServiceImpl service;

    // Antes de cada prueba: mock nuevo y save devuelve lo que recibe
    @BeforeEach
    void preparar() {
        repo = mock(UsuarioRepository.class);
        encoder = new BCryptPasswordEncoder();
        service = new UsuarioServiceImpl(repo, encoder);
        when(repo.save(any(Usuario.class))).thenAnswer(inv -> inv.getArgument(0));
    }

    private Usuario nuevo(String rol) {
        return new Usuario("12.345.678-5", "Krishna Araya", "Krishna@Gmail.com", "secreta1", rol);
    }

    private Usuario guardado(Long id, String rol) {
        Usuario u = new Usuario("12345678-5", "Krishna Araya", "krishna@gmail.com", encoder.encode("secreta1"), rol);
        u.setId(id);
        return u;
    }

    private RegistroRequest registro() {
        RegistroRequest r = new RegistroRequest();
        r.setRun("19011022-2");
        r.setNombre("Benjamín Godoy");
        r.setEmail("benja@duoc.cl");
        r.setPassword("bici123");
        return r;
    }

    @Test
    void crearNormalizaRunYCorreoYCifraLaContrasena() {
        Usuario creado = service.crear(nuevo(Usuario.VENDEDOR));
        assertEquals("12345678-5", creado.getRun());
        assertEquals("krishna@gmail.com", creado.getEmail());
        assertNotEquals("secreta1", creado.getPassword());
        assertTrue(encoder.matches("secreta1", creado.getPassword()));
    }

    @Test
    void registrarSiempreQuedaComoCliente() {
        Usuario creado = service.registrar(registro());
        assertEquals(Usuario.CLIENTE, creado.getRol());
    }

    @Test
    void crearConRunInvalidoEs400() {
        Usuario u = nuevo(Usuario.CLIENTE);
        u.setRun("12345678-9");
        ResponseStatusException e = assertThrows(ResponseStatusException.class, () -> service.crear(u));
        assertEquals(HttpStatus.BAD_REQUEST, e.getStatusCode());
    }

    @Test
    void crearConNombreCortoEs400() {
        Usuario u = nuevo(Usuario.CLIENTE);
        u.setNombre("Jo");
        assertThrows(ResponseStatusException.class, () -> service.crear(u));
    }

    @Test
    void crearConCorreoInvalidoEs400() {
        Usuario u = nuevo(Usuario.CLIENTE);
        u.setEmail("correo-sin-arroba");
        assertThrows(ResponseStatusException.class, () -> service.crear(u));
    }

    @Test
    void crearConContrasenaCortaEs400() {
        Usuario u = nuevo(Usuario.CLIENTE);
        u.setPassword("123");
        assertThrows(ResponseStatusException.class, () -> service.crear(u));
    }

    @Test
    void crearConRolInventadoEs400() {
        assertThrows(ResponseStatusException.class, () -> service.crear(nuevo("JEFE")));
    }

    @Test
    void crearConCorreoRepetidoEs409() {
        when(repo.existsByEmail("krishna@gmail.com")).thenReturn(true);
        ResponseStatusException e = assertThrows(ResponseStatusException.class,
                () -> service.crear(nuevo(Usuario.CLIENTE)));
        assertEquals(HttpStatus.CONFLICT, e.getStatusCode());
    }

    @Test
    void crearConRunRepetidoEs409() {
        when(repo.existsByRun("12345678-5")).thenReturn(true);
        assertThrows(ResponseStatusException.class, () -> service.crear(nuevo(Usuario.CLIENTE)));
    }

    @Test
    void loginCorrectoDevuelveElUsuario() {
        Usuario u = guardado(1L, Usuario.CLIENTE);
        when(repo.findByEmail("krishna@gmail.com")).thenReturn(Optional.of(u));
        assertSame(u, service.login(" Krishna@gmail.com ", "secreta1"));
    }

    @Test
    void loginConContrasenaMalaEs401() {
        when(repo.findByEmail("krishna@gmail.com")).thenReturn(Optional.of(guardado(1L, Usuario.CLIENTE)));
        ResponseStatusException e = assertThrows(ResponseStatusException.class,
                () -> service.login("krishna@gmail.com", "otra"));
        assertEquals(HttpStatus.UNAUTHORIZED, e.getStatusCode());
    }

    @Test
    void loginConCorreoInexistenteEs401() {
        when(repo.findByEmail("nadie@gmail.com")).thenReturn(Optional.empty());
        ResponseStatusException e = assertThrows(ResponseStatusException.class,
                () -> service.login("nadie@gmail.com", "x"));
        assertEquals(HttpStatus.UNAUTHORIZED, e.getStatusCode());
    }

    @Test
    void loginSinDatosEs401() {
        assertThrows(ResponseStatusException.class, () -> service.login(null, null));
    }

    @Test
    void actualizarSinContrasenaMantieneLaAnterior() {
        Usuario existente = guardado(1L, Usuario.CLIENTE);
        String anterior = existente.getPassword();
        when(repo.findById(1L)).thenReturn(Optional.of(existente));
        Usuario datos = nuevo(Usuario.VENDEDOR);
        datos.setPassword("");
        Usuario actualizado = service.actualizar(1L, datos);
        assertEquals(anterior, actualizado.getPassword());
        assertEquals(Usuario.VENDEDOR, actualizado.getRol());
    }

    @Test
    void actualizarConContrasenaNuevaLaCifra() {
        when(repo.findById(1L)).thenReturn(Optional.of(guardado(1L, Usuario.CLIENTE)));
        Usuario datos = nuevo(Usuario.CLIENTE);
        datos.setPassword("nueva123");
        assertTrue(encoder.matches("nueva123", service.actualizar(1L, datos).getPassword()));
    }

    @Test
    void actualizarAlCorreoDeOtroEs409() {
        when(repo.findById(1L)).thenReturn(Optional.of(guardado(1L, Usuario.CLIENTE)));
        when(repo.existsByEmail("otro@gmail.com")).thenReturn(true);
        Usuario datos = nuevo(Usuario.CLIENTE);
        datos.setEmail("otro@gmail.com");
        assertThrows(ResponseStatusException.class, () -> service.actualizar(1L, datos));
    }

    @Test
    void noSePuedeQuitarElRolAlUnicoAdministrador() {
        when(repo.findById(1L)).thenReturn(Optional.of(guardado(1L, Usuario.ADMINISTRADOR)));
        when(repo.countByRol(Usuario.ADMINISTRADOR)).thenReturn(1L);
        ResponseStatusException e = assertThrows(ResponseStatusException.class,
                () -> service.actualizar(1L, nuevo(Usuario.CLIENTE)));
        assertEquals(HttpStatus.CONFLICT, e.getStatusCode());
    }

    @Test
    void actualizarInexistenteEs404() {
        when(repo.findById(9L)).thenReturn(Optional.empty());
        ResponseStatusException e = assertThrows(ResponseStatusException.class,
                () -> service.actualizar(9L, nuevo(Usuario.CLIENTE)));
        assertEquals(HttpStatus.NOT_FOUND, e.getStatusCode());
    }

    @Test
    void eliminarClienteLoBorra() {
        Usuario u = guardado(3L, Usuario.CLIENTE);
        when(repo.findById(3L)).thenReturn(Optional.of(u));
        service.eliminar(3L);
        verify(repo).delete(u);
    }

    @Test
    void eliminarAlUnicoAdministradorEs409() {
        when(repo.findById(1L)).thenReturn(Optional.of(guardado(1L, Usuario.ADMINISTRADOR)));
        when(repo.countByRol(Usuario.ADMINISTRADOR)).thenReturn(1L);
        assertThrows(ResponseStatusException.class, () -> service.eliminar(1L));
        verify(repo, never()).delete(any());
    }

    @Test
    void eliminarAdministradorSiHayOtroSiSePuede() {
        Usuario u = guardado(1L, Usuario.ADMINISTRADOR);
        when(repo.findById(1L)).thenReturn(Optional.of(u));
        when(repo.countByRol(Usuario.ADMINISTRADOR)).thenReturn(2L);
        service.eliminar(1L);
        verify(repo).delete(u);
    }
}
