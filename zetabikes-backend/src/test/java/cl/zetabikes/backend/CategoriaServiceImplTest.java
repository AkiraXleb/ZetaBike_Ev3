package cl.zetabikes.backend;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import cl.zetabikes.backend.entities.Categoria;
import cl.zetabikes.backend.repository.CategoriaRepository;
import cl.zetabikes.backend.repository.ProductoRepository;
import cl.zetabikes.backend.services.CategoriaServiceImpl;

// Pruebas del servicio de categorías. Los repositorios son mocks (no usan MySQL)
class CategoriaServiceImplTest {

    private CategoriaRepository categoriaRepo;
    private ProductoRepository productoRepo;
    private CategoriaServiceImpl service;

    // Antes de cada prueba: mocks nuevos y save devuelve lo mismo que recibe
    @BeforeEach
    void preparar() {
        categoriaRepo = mock(CategoriaRepository.class);
        productoRepo = mock(ProductoRepository.class);
        service = new CategoriaServiceImpl(categoriaRepo, productoRepo);
        when(categoriaRepo.save(any(Categoria.class))).thenAnswer(inv -> inv.getArgument(0));
    }

    private Categoria existente() {
        Categoria c = new Categoria("Repuestos");
        c.setId(2L);
        return c;
    }

    @Test
    void crearQuitaEspacios() {
        Categoria creada = service.crear(new Categoria("  Ropa  "));
        assertEquals("Ropa", creada.getNombre());
    }

    @Test
    void crearSinNombreEs400() {
        ResponseStatusException e = assertThrows(ResponseStatusException.class,
                () -> service.crear(new Categoria(" ")));
        assertEquals(HttpStatus.BAD_REQUEST, e.getStatusCode());
    }

    @Test
    void crearRepetidaEs409() {
        when(categoriaRepo.existsByNombreIgnoreCase("Repuestos")).thenReturn(true);
        ResponseStatusException e = assertThrows(ResponseStatusException.class,
                () -> service.crear(new Categoria("Repuestos")));
        assertEquals(HttpStatus.CONFLICT, e.getStatusCode());
    }

    @Test
    void actualizarCambiaElNombre() {
        when(categoriaRepo.findById(2L)).thenReturn(Optional.of(existente()));
        assertEquals("Piezas", service.actualizar(2L, new Categoria("Piezas")).getNombre());
    }

    @Test
    void actualizarConMismoNombreNoChocaConsigoMisma() {
        when(categoriaRepo.findById(2L)).thenReturn(Optional.of(existente()));
        when(categoriaRepo.existsByNombreIgnoreCase("repuestos")).thenReturn(true);
        assertEquals("repuestos", service.actualizar(2L, new Categoria("repuestos")).getNombre());
    }

    @Test
    void actualizarInexistenteEs404() {
        when(categoriaRepo.findById(9L)).thenReturn(Optional.empty());
        ResponseStatusException e = assertThrows(ResponseStatusException.class,
                () -> service.actualizar(9L, new Categoria("X")));
        assertEquals(HttpStatus.NOT_FOUND, e.getStatusCode());
    }

    @Test
    void eliminarSinProductosLaBorra() {
        Categoria c = existente();
        when(categoriaRepo.findById(2L)).thenReturn(Optional.of(c));
        service.eliminar(2L);
        verify(categoriaRepo).delete(c);
    }

    @Test
    void eliminarConProductosEs409() {
        when(categoriaRepo.findById(2L)).thenReturn(Optional.of(existente()));
        when(productoRepo.existsByCategoriaId(2L)).thenReturn(true);
        assertThrows(ResponseStatusException.class, () -> service.eliminar(2L));
        verify(categoriaRepo, never()).delete(any());
    }
}
