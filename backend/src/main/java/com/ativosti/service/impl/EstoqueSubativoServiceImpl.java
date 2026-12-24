package com.ativosti.service.impl;

import com.ativosti.dto.EstoqueSubativoRequestDTO;
import com.ativosti.dto.EstoqueSubativoResponseDTO;
import com.ativosti.dto.HistoricoSubativoResponseDTO;
import com.ativosti.model.EstoqueSubativo;
import com.ativosti.model.HistoricoSubativo;
import com.ativosti.model.OrdemCompra;
import com.ativosti.repository.EstoqueSubativoRepository;
import com.ativosti.repository.HistoricoSubativoRepository;
import com.ativosti.repository.OrdemCompraRepository;
import com.ativosti.service.EstoqueSubativoService;
import com.ativosti.utils.MessageUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class EstoqueSubativoServiceImpl implements EstoqueSubativoService {

    @Autowired
    private EstoqueSubativoRepository repository;

    @Autowired
    private HistoricoSubativoRepository historicoRepository;

    @Autowired
    private OrdemCompraRepository ordemCompraRepository;

    @Override
    public List<EstoqueSubativoResponseDTO> listarTodos() {
        return repository.findAll().stream().map(this::toDTO).collect(Collectors.toList());
    }

    @Override
    public EstoqueSubativoResponseDTO buscarPorId(Long id) {
        return toDTO(repository.findById(id)
                .orElseThrow(() -> MessageUtils.notFound("Subativo em estoque", id)));
    }

    @Override
    @Transactional
    public EstoqueSubativoResponseDTO criar(EstoqueSubativoRequestDTO dto) {
        EstoqueSubativo entity = new EstoqueSubativo();
        entity.setTipoComponente(dto.getTipoComponente());
        entity.setEspecificacao(dto.getEspecificacao());
        entity.setQuantidadeTotal(dto.getQuantidadeTotal());
        entity.setQuantidadeDisponivel(dto.getQuantidadeDisponivel());

        if (dto.getOrdemCompraId() != null) {
            OrdemCompra oc = ordemCompraRepository.findById(dto.getOrdemCompraId())
                    .orElseThrow(() -> MessageUtils.notFound("Ordem de compra", dto.getOrdemCompraId()));
            entity.setOrdemCompra(oc);
        }

        EstoqueSubativo salvo = repository.save(entity);

        if (salvo.getQuantidadeTotal() > 0) {
            HistoricoSubativo hist = new HistoricoSubativo();
            hist.setEstoqueSubativo(salvo);
            hist.setTipoMovimentacao("ENTRADA");
            hist.setQuantidade(salvo.getQuantidadeTotal());
            hist.setObservacao(salvo.getOrdemCompra() != null
                    ? "Entrada via OC " + salvo.getOrdemCompra().getNumeroOc()
                    : "Cadastro inicial em estoque");
            hist.setUsuarioId(1L);
            historicoRepository.save(hist);
        }

        return toDTO(salvo);
    }

    @Override
    @Transactional
    public EstoqueSubativoResponseDTO atualizar(Long id, EstoqueSubativoRequestDTO dto) {
        EstoqueSubativo entity = repository.findById(id)
                .orElseThrow(() -> MessageUtils.notFound("Subativo em estoque", id));

        entity.setTipoComponente(dto.getTipoComponente());
        entity.setEspecificacao(dto.getEspecificacao());
        entity.setQuantidadeTotal(dto.getQuantidadeTotal());
        entity.setQuantidadeDisponivel(dto.getQuantidadeDisponivel());

        if (dto.getOrdemCompraId() != null) {
            OrdemCompra oc = ordemCompraRepository.findById(dto.getOrdemCompraId())
                    .orElseThrow(() -> MessageUtils.notFound("Ordem de compra", dto.getOrdemCompraId()));
            entity.setOrdemCompra(oc);
        } else {
            entity.setOrdemCompra(null);
        }

        return toDTO(repository.save(entity));
    }

    @Override
    @Transactional
    public void deletar(Long id) {
        if (!repository.existsById(id)) {
            throw MessageUtils.notFound("Subativo em estoque", id);
        }
        repository.deleteById(id);
    }

    @Override
    public List<HistoricoSubativoResponseDTO> listarHistorico(Long estoqueSubativoId) {
        if (!repository.existsById(estoqueSubativoId)) {
            throw MessageUtils.notFound("Subativo em estoque", estoqueSubativoId);
        }
        return historicoRepository.findByEstoqueSubativoIdOrderByDataMovimentacaoDesc(estoqueSubativoId)
                .stream()
                .map(this::toHistoricoDTO)
                .collect(Collectors.toList());
    }

    private EstoqueSubativoResponseDTO toDTO(EstoqueSubativo entity) {
        return new EstoqueSubativoResponseDTO(
                entity.getId(),
                entity.getOrdemCompra() != null ? entity.getOrdemCompra().getId() : null,
                entity.getOrdemCompra() != null ? entity.getOrdemCompra().getNumeroOc() : null,
                entity.getTipoComponente(),
                entity.getEspecificacao(),
                entity.getQuantidadeTotal(),
                entity.getQuantidadeDisponivel()
        );
    }

    private HistoricoSubativoResponseDTO toHistoricoDTO(HistoricoSubativo h) {
        String cidadeNome = (h.getAtivo() != null
                && h.getAtivo().getLocalizacao() != null
                && h.getAtivo().getLocalizacao().getCidade() != null)
                ? h.getAtivo().getLocalizacao().getCidade().getNome()
                : null;

        return new HistoricoSubativoResponseDTO(
                h.getId(),
                h.getEstoqueSubativo().getId(),
                h.getEstoqueSubativo().getTipoComponente(),
                h.getEstoqueSubativo().getEspecificacao(),
                h.getAtivo() != null ? h.getAtivo().getId() : null,
                h.getAtivo() != null ? h.getAtivo().getPatrimonio() : null,
                cidadeNome,
                h.getTipoMovimentacao(),
                h.getQuantidade(),
                h.getChamadoGlpi(),
                h.getObservacao(),
                h.getDataMovimentacao(),
                "Admin"
        );
    }
}
