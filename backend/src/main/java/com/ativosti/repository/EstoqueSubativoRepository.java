package com.ativosti.repository;

import com.ativosti.model.EstoqueSubativo;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EstoqueSubativoRepository extends JpaRepository<EstoqueSubativo, Long> {
    List<EstoqueSubativo> findByOrdemCompraId(Long ordemCompraId);
}
