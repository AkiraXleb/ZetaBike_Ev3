package cl.zetabikes.backend;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import cl.zetabikes.backend.entities.Categoria;
import cl.zetabikes.backend.entities.Producto;
import cl.zetabikes.backend.repository.CategoriaRepository;
import cl.zetabikes.backend.repository.DetalleBoletaRepository;
import cl.zetabikes.backend.repository.ProductoRepository;
import cl.zetabikes.backend.services.ProductoServiceImpl;

// Pruebas del servicio de productos. Los repositorios son mocks (no usan MySQL)
class ProductoServiceImplTest {

    private ProductoRepository productoRepo;
    private CategoriaRepository categoriaRepo;
    private DetalleBoletaRepository detalleRepo;
    private ProductoServiceImpl service;
    private Categoria accesorios;

    // Antes de cada prueba: mocks nuevos, una categoría Accesorios y save devuelve lo que recibe
    @BeforeEach
    void preparar() {
        productoRepo = mock(ProductoRepository.class);
        categoriaRepo = mock(CategoriaRepository.class);
        detalleRepo = mock(DetalleBoletaRepository.class);
        service = new ProductoServiceImpl(productoRepo, categoriaRepo, detalleRepo);
        accesorios = new Categoria("Accesorios");
        accesorios.setId(3L);
        when(categoriaRepo.findById(3L)).thenReturn(Optional.of(accesorios));
        when(productoRepo.save(any(Producto.class))).thenAnswer(inv -> inv.getArgument(0));
    }

    private Producto nuevo() {
        Categoria soloId = new Categoria();
        soloId.setId(3L);
        return new Producto("acc-009", "Bombín", "Bombín de mano", 9990, 10, "/img/acc-001.png", soloId);
    }

    private Producto guardado() {
        Producto p = nuevo();
        p.setId(5L);
        p.setCodigo("ACC-009");
        p.setCategoria(accesorios);
        return p;
    }

    @Test
    void listarSinFiltroDevuelveTodos() {
        when(productoRepo.findAllByOrderById()).thenReturn(List.of(guardado()));
        assertEquals(1, service.obtenerTodos(null).size());
    }

    @Test
    void listarPorCategoriaUsaElFiltro() {
        when(productoRepo.findByCategoriaIdOrderById(3L)).thenReturn(List.of());
        assertEquals(0, service.obtenerTodos(3L).size());
        verify(productoRepo).findByCategoriaIdOrderById(3L);
    }

    @Test
    void crearPasaElCodigoAMayusculasYBuscaLaCategoria() {
        Producto creado = service.crear(nuevo());
        assertEquals("ACC-009", creado.getCodigo());
        assertSame(accesorios, creado.getCategoria());
    }

    @Test
    void crearConCodigoRepetidoEs409() {
        when(productoRepo.existsByCodigo("ACC-009")).thenReturn(true);
        ResponseStatusException e = assertThrows(ResponseStatusException.class, () -> service.crear(nuevo()));
        assertEquals(HttpStatus.CONFLICT, e.getStatusCode());
    }

    @Test
    void crearConPrecioCeroEs400() {
        Producto p = nuevo();
        p.setPrecio(0);
        ResponseStatusException e = assertThrows(ResponseStatusException.class, () -> service.crear(p));
        assertEquals(HttpStatus.BAD_REQUEST, e.getStatusCode());
    }

    @Test
    void crearConStockNegativoEs400() {
        Producto p = nuevo();
        p.setStock(-1);
        assertThrows(ResponseStatusException.class, () -> service.crear(p));
    }

    @Test
    void crearSinNombreOSinCodigoEs400() {
        Producto sinNombre = nuevo();
        sinNombre.setNombre("");
        assertThrows(ResponseStatusException.class, () -> service.crear(sinNombre));
        Producto sinCodigo = nuevo();
        sinCodigo.setCodigo(null);
        assertThrows(ResponseStatusException.class, () -> service.crear(sinCodigo));
    }

    @Test
    void crearConCategoriaInexistenteEs400() {
        Producto p = nuevo();
        p.getCategoria().setId(99L);
        when(categoriaRepo.findById(99L)).thenReturn(Optional.empty());
        assertThrows(ResponseStatusException.class, () -> service.crear(p));
    }

    @Test
    void crearSinCategoriaEs400() {
        Producto p = nuevo();
        p.setCategoria(null);
        assertThrows(ResponseStatusException.class, () -> service.crear(p));
    }

    @Test
    void actualizarCambiaPrecioYStock() {
        when(productoRepo.findById(5L)).thenReturn(Optional.of(guardado()));
        Producto datos = nuevo();
        datos.setPrecio(7990);
        datos.setStock(3);
        Producto actualizado = service.actualizar(5L, datos);
        assertEquals(7990, actualizado.getPrecio());
        assertEquals(3, actualizado.getStock());
    }

    @Test
    void actualizarInexistenteEs404() {
        when(productoRepo.findById(5L)).thenReturn(Optional.empty());
        ResponseStatusException e = assertThrows(ResponseStatusException.class,
                () -> service.actualizar(5L, nuevo()));
        assertEquals(HttpStatus.NOT_FOUND, e.getStatusCode());
    }

    @Test
    void actualizarAUnCodigoDeOtroProductoEs409() {
        when(productoRepo.findById(5L)).thenReturn(Optional.of(guardado()));
        when(productoRepo.existsByCodigo("ACC-001")).thenReturn(true);
        Producto datos = nuevo();
        datos.setCodigo("ACC-001");
        assertThrows(ResponseStatusException.class, () -> service.actualizar(5L, datos));
    }

    @Test
    void eliminarSinVentasLoBorra() {
        Producto p = guardado();
        when(productoRepo.findById(5L)).thenReturn(Optional.of(p));
        service.eliminar(5L);
        verify(productoRepo).delete(p);
    }

    @Test
    void eliminarConVentasEs409() {
        when(productoRepo.findById(5L)).thenReturn(Optional.of(guardado()));
        when(detalleRepo.existsByProductoId(5L)).thenReturn(true);
        ResponseStatusException e = assertThrows(ResponseStatusException.class, () -> service.eliminar(5L));
        assertEquals(HttpStatus.CONFLICT, e.getStatusCode());
        verify(productoRepo, never()).delete(any());
    }
}
