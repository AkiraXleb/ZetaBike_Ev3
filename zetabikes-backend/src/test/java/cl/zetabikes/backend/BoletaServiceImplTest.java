package cl.zetabikes.backend;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import cl.zetabikes.backend.entities.Boleta;
import cl.zetabikes.backend.entities.Categoria;
import cl.zetabikes.backend.entities.CompraRequest;
import cl.zetabikes.backend.entities.DetalleBoleta;
import cl.zetabikes.backend.entities.ItemCompra;
import cl.zetabikes.backend.entities.Producto;
import cl.zetabikes.backend.entities.Usuario;
import cl.zetabikes.backend.repository.BoletaRepository;
import cl.zetabikes.backend.repository.ProductoRepository;
import cl.zetabikes.backend.repository.UsuarioRepository;
import cl.zetabikes.backend.services.BoletaServiceImpl;

// Pruebas del servicio de boletas: totales, stock, cupones y estados. Repositorios mock
class BoletaServiceImplTest {

    private static final String EMAIL = "cliente@gmail.com";

    private BoletaRepository boletaRepo;
    private ProductoRepository productoRepo;
    private UsuarioRepository usuarioRepo;
    private BoletaServiceImpl service;
    private Producto casco;
    private Producto cadena;

    // Antes de cada prueba: un cliente, un casco (stock 20) y una cadena (stock 2)
    @BeforeEach
    void preparar() {
        boletaRepo = mock(BoletaRepository.class);
        productoRepo = mock(ProductoRepository.class);
        usuarioRepo = mock(UsuarioRepository.class);
        service = new BoletaServiceImpl(boletaRepo, productoRepo, usuarioRepo);

        Categoria cat = new Categoria("Accesorios");
        casco = new Producto("ACC-001", "Casco de Ciclismo", "", 24990, 20, "", cat);
        casco.setId(8L);
        cadena = new Producto("REP-001", "Cadena de Transmisión", "", 12990, 2, "", cat);
        cadena.setId(5L);

        when(usuarioRepo.findByEmail(EMAIL)).thenReturn(Optional.of(
                new Usuario("19011022-2", "Cliente de Prueba", EMAIL, "x", Usuario.CLIENTE)));
        when(productoRepo.findById(8L)).thenReturn(Optional.of(casco));
        when(productoRepo.findById(5L)).thenReturn(Optional.of(cadena));
        when(boletaRepo.save(any(Boleta.class))).thenAnswer(inv -> inv.getArgument(0));
    }

    private CompraRequest compra(String cupon, ItemCompra... items) {
        CompraRequest c = new CompraRequest();
        c.setCupon(cupon);
        c.setItems(List.of(items));
        return c;
    }

    private Boleta boletaConEstado(String estado) {
        Boleta b = new Boleta();
        b.setId(1L);
        b.setEstado(estado);
        b.getDetalles().add(new DetalleBoleta(cadena, 2));
        return b;
    }

    @Test
    void crearCalculaTotalesYQuedaPagada() {
        Boleta b = service.crear(EMAIL, compra(null, new ItemCompra(8L, 2), new ItemCompra(5L, 1)));
        assertEquals(24990 * 2 + 12990, b.getSubtotal());
        assertEquals(0, b.getDescuento());
        assertEquals(b.getSubtotal(), b.getTotal());
        assertEquals(Boleta.PAGADA, b.getEstado());
        assertEquals(2, b.getDetalles().size());
        assertEquals(EMAIL, b.getUsuario().getEmail());
        assertNull(b.getCupon());
    }

    @Test
    void crearDescuentaElStock() {
        service.crear(EMAIL, compra(null, new ItemCompra(8L, 3)));
        assertEquals(17, casco.getStock());
        verify(productoRepo).save(casco);
    }

    @Test
    void crearConCuponAplicaDescuento() {
        Boleta b = service.crear(EMAIL, compra("bici20", new ItemCompra(8L, 1)));
        assertEquals("BICI20", b.getCupon());
        assertEquals(4998, b.getDescuento());
        assertEquals(24990 - 4998, b.getTotal());
    }

    @Test
    void cuponInvalidoNoDescuentaNada() {
        Boleta b = service.crear(EMAIL, compra("GRATIS", new ItemCompra(8L, 1)));
        assertEquals(0, b.getDescuento());
        assertNull(b.getCupon());
    }

    @Test
    void elDetalleGuardaElPrecioDelMomento() {
        Boleta b = service.crear(EMAIL, compra(null, new ItemCompra(5L, 2)));
        assertEquals(12990, b.getDetalles().get(0).getPrecioUnitario());
        assertEquals(25980, b.getDetalles().get(0).getSubtotal());
    }

    @Test
    void sinStockSuficienteEs409() {
        ResponseStatusException e = assertThrows(ResponseStatusException.class,
                () -> service.crear(EMAIL, compra(null, new ItemCompra(5L, 3))));
        assertEquals(HttpStatus.CONFLICT, e.getStatusCode());
    }

    @Test
    void carritoVacioEs400() {
        ResponseStatusException e = assertThrows(ResponseStatusException.class,
                () -> service.crear(EMAIL, compra(null)));
        assertEquals(HttpStatus.BAD_REQUEST, e.getStatusCode());
    }

    @Test
    void cantidadCeroEs400() {
        assertThrows(ResponseStatusException.class, () -> service.crear(EMAIL, compra(null, new ItemCompra(8L, 0))));
    }

    @Test
    void productoInexistenteEs400() {
        when(productoRepo.findById(99L)).thenReturn(Optional.empty());
        assertThrows(ResponseStatusException.class,
                () -> service.crear(EMAIL, compra(null, new ItemCompra(99L, 1))));
    }

    @Test
    void usuarioDelTokenInexistenteEs401() {
        when(usuarioRepo.findByEmail("fantasma@gmail.com")).thenReturn(Optional.empty());
        ResponseStatusException e = assertThrows(ResponseStatusException.class,
                () -> service.crear("fantasma@gmail.com", compra(null, new ItemCompra(8L, 1))));
        assertEquals(HttpStatus.UNAUTHORIZED, e.getStatusCode());
    }

    @Test
    void cambiarADespachada() {
        when(boletaRepo.findById(1L)).thenReturn(Optional.of(boletaConEstado(Boleta.PAGADA)));
        assertEquals(Boleta.DESPACHADA, service.cambiarEstado(1L, Boleta.DESPACHADA).getEstado());
        assertEquals(2, cadena.getStock());
    }

    @Test
    void anularDevuelveElStock() {
        when(boletaRepo.findById(1L)).thenReturn(Optional.of(boletaConEstado(Boleta.PAGADA)));
        service.cambiarEstado(1L, Boleta.ANULADA);
        assertEquals(4, cadena.getStock());
    }

    @Test
    void estadoInventadoEs400() {
        when(boletaRepo.findById(1L)).thenReturn(Optional.of(boletaConEstado(Boleta.PAGADA)));
        ResponseStatusException e = assertThrows(ResponseStatusException.class,
                () -> service.cambiarEstado(1L, "Perdida"));
        assertEquals(HttpStatus.BAD_REQUEST, e.getStatusCode());
    }

    @Test
    void unaBoletaAnuladaNoCambiaMas() {
        when(boletaRepo.findById(1L)).thenReturn(Optional.of(boletaConEstado(Boleta.ANULADA)));
        ResponseStatusException e = assertThrows(ResponseStatusException.class,
                () -> service.cambiarEstado(1L, Boleta.PAGADA));
        assertEquals(HttpStatus.CONFLICT, e.getStatusCode());
    }

    @Test
    void boletaInexistenteEs404() {
        when(boletaRepo.findById(7L)).thenReturn(Optional.empty());
        ResponseStatusException e = assertThrows(ResponseStatusException.class,
                () -> service.cambiarEstado(7L, Boleta.PAGADA));
        assertEquals(HttpStatus.NOT_FOUND, e.getStatusCode());
    }

    @Test
    void eliminarBoletaPagadaDevuelveStock() {
        Boleta b = boletaConEstado(Boleta.PAGADA);
        when(boletaRepo.findById(1L)).thenReturn(Optional.of(b));
        service.eliminar(1L);
        assertEquals(4, cadena.getStock());
        verify(boletaRepo).delete(b);
    }

    @Test
    void eliminarBoletaAnuladaNoDevuelveDosVeces() {
        when(boletaRepo.findById(1L)).thenReturn(Optional.of(boletaConEstado(Boleta.ANULADA)));
        service.eliminar(1L);
        assertEquals(2, cadena.getStock());
    }

    @Test
    void misComprasFiltraPorCorreo() {
        when(boletaRepo.findByUsuarioEmailOrderByIdDesc(EMAIL)).thenReturn(List.of(new Boleta()));
        assertEquals(1, service.obtenerDelCliente(EMAIL).size());
    }
}
