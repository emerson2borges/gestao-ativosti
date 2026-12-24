package com.ativosti.service;

import com.ativosti.dto.EstoqueSubativoRequestDTO;
import com.ativosti.dto.EstoqueSubativoResponseDTO;
import com.ativosti.dto.HistoricoSubativoResponseDTO;
import java.util.List;

public interface EstoqueSubativoService {
    List<EstoqueSubativoResponseDTO> listarTodos();
    EstoqueSubativoResponseDTO buscarPorId(Long id);
    EstoqueSubativoResponseDTO criar(EstoqueSubativoRequestDTO dto);
    EstoqueSubativoResponseDTO atualizar(Long id, EstoqueSubativoRequestDTO dto);
    void deletar(Long id);
    List<HistoricoSubativoResponseDTO> listarHistorico(Long estoqueSubativoId);
}
