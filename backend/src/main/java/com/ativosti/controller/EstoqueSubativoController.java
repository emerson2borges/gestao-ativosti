package com.ativosti.controller;

import com.ativosti.dto.EstoqueSubativoRequestDTO;
import com.ativosti.dto.EstoqueSubativoResponseDTO;
import com.ativosti.dto.HistoricoSubativoResponseDTO;
import com.ativosti.service.EstoqueSubativoService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/estoque-subativos")
@CrossOrigin(origins = "http://localhost:4200")
public class EstoqueSubativoController {

    @Autowired
    private EstoqueSubativoService service;

    @GetMapping
    public List<EstoqueSubativoResponseDTO> listar() {
        return service.listarTodos();
    }

    @GetMapping("/{id}")
    public EstoqueSubativoResponseDTO buscarPorId(@PathVariable Long id) {
        return service.buscarPorId(id);
    }

    @GetMapping("/{id}/historico")
    public List<HistoricoSubativoResponseDTO> listarHistorico(@PathVariable Long id) {
        return service.listarHistorico(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public EstoqueSubativoResponseDTO criar(@Valid @RequestBody EstoqueSubativoRequestDTO dto) {
        return service.criar(dto);
    }

    @PutMapping("/{id}")
    public EstoqueSubativoResponseDTO atualizar(@PathVariable Long id, @Valid @RequestBody EstoqueSubativoRequestDTO dto) {
        return service.atualizar(id, dto);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deletar(@PathVariable Long id) {
        service.deletar(id);
    }
}
