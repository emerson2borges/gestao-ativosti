package com.ativosti.repository;

import com.ativosti.model.HistoricoSubativo;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface HistoricoSubativoRepository extends JpaRepository<HistoricoSubativo, Long> {
    List<HistoricoSubativo> findByEstoqueSubativoIdOrderByDataMovimentacaoDesc(Long estoqueSubativoId);
    List<HistoricoSubativo> findByAtivoIdOrderByDataMovimentacaoDesc(Long ativoId);
}
