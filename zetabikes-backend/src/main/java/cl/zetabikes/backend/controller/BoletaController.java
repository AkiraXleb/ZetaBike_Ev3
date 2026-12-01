package cl.zetabikes.backend.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import cl.zetabikes.backend.entities.BoletaRespuesta;
import cl.zetabikes.backend.entities.CambioEstado;
import cl.zetabikes.backend.entities.CompraRequest;
import cl.zetabikes.backend.services.BoletaService;

// Rutas de boletas: /api/v1/boletas (los permisos de cada una están en SeguridadConfig)
@RestController
@RequestMapping("api/v1/boletas")
public class BoletaController {

    private final BoletaService boletaService;

    // Spring entrega el servicio por el constructor
    public BoletaController(BoletaService boletaService) {
        this.boletaService = boletaService;
    }

    // GET (ADMINISTRADOR o VENDEDOR): todas las boletas
    @GetMapping
    public List<BoletaRespuesta> listar() {
        return boletaService.obtenerTodas().stream()
                .map(BoletaRespuesta::de)
                .toList();
    }

    // GET /mias (con token): las boletas del usuario logueado
    @GetMapping("/mias")
    public List<BoletaRespuesta> misCompras(Authentication autenticacion) {
        return boletaService.obtenerDelCliente(autenticacion.getName()).stream()
                .map(BoletaRespuesta::de)
                .toList();
    }

    // GET /{id} (ADMINISTRADOR o VENDEDOR): una boleta, o 404
    @GetMapping("/{id}")
    public ResponseEntity<BoletaRespuesta> obtenerPorId(@PathVariable Long id) {
        return boletaService.obtenerPorId(id)
                .map(b -> ResponseEntity.ok(BoletaRespuesta.de(b)))
                .orElse(ResponseEntity.notFound().build());
    }

    // POST (CLIENTE o ADMINISTRADOR): crea la boleta. El cliente sale del token, no del cuerpo
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public BoletaRespuesta comprar(@RequestBody CompraRequest compra, Authentication autenticacion) {
        return BoletaRespuesta.de(boletaService.crear(autenticacion.getName(), compra));
    }

    // PUT /{id}/estado (ADMINISTRADOR): cambia el estado
    @PutMapping("/{id}/estado")
    public BoletaRespuesta cambiarEstado(@PathVariable Long id, @RequestBody CambioEstado cambio) {
        return BoletaRespuesta.de(boletaService.cambiarEstado(id, cambio.getEstado()));
    }

    // DELETE /{id} (ADMINISTRADOR): elimina
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(@PathVariable Long id) {
        boletaService.eliminar(id);
    }
}
