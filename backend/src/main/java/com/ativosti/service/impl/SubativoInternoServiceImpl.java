package com.ativosti.service.impl;

import com.ativosti.dto.SubativoInternoRequestDTO;
import com.ativosti.dto.SubativoInternoResponseDTO;
import com.ativosti.model.Ativo;
import com.ativosti.model.EstoqueSubativo;
import com.ativosti.model.HistoricoSubativo;
import com.ativosti.model.SubativoInterno;
import com.ativosti.repository.AtivoRepository;
import com.ativosti.repository.EstoqueSubativoRepository;
import com.ativosti.repository.HistoricoSubativoRepository;
import com.ativosti.repository.SubativoInternoRepository;
import com.ativosti.service.SubativoInternoService;
import com.ativosti.utils.MessageUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class SubativoInternoServiceImpl implements SubativoInternoService {

    @Autowired
    private SubativoInternoRepository subativoInternoRepository;

    @Autowired
    private AtivoRepository ativoRepository;

    @Autowired
    private EstoqueSubativoRepository estoqueSubativoRepository;

    @Autowired
    private HistoricoSubativoRepository historicoSubativoRepository;

    @Override
    public List<SubativoInternoResponseDTO> listarTodos() {
        return subativoInternoRepository.findAll()
                .stream()
                .map(this::toResponseDTO)
                .collect(Collectors.toList());
    }

    @Override
    public SubativoInternoResponseDTO buscarPorId(Long id) {
        SubativoInterno subativo = subativoInternoRepository.findById(id)
                .orElseThrow(() -> MessageUtils.notFound("Subativo interno", id));
        return toResponseDTO(subativo);
    }

    @Override
    public List<SubativoInternoResponseDTO> buscarPorAtivo(Long ativoId) {
        if (!ativoRepository.existsById(ativoId)) {
            throw MessageUtils.notFound("Ativo", ativoId);
        }
        return subativoInternoRepository.findByAtivoId(ativoId)
                .stream()
                .map(this::toResponseDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<SubativoInternoResponseDTO> buscarPorEstoqueSubativo(Long estoqueSubativoId) {
        if (!estoqueSubativoRepository.existsById(estoqueSubativoId)) {
            throw MessageUtils.notFound("Subativo em estoque", estoqueSubativoId);
        }
        return subativoInternoRepository.findByEstoqueSubativoId(estoqueSubativoId)
                .stream()
                .map(this::toResponseDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public SubativoInternoResponseDTO criar(SubativoInternoRequestDTO dto) {
        Ativo ativo = null;
        if (dto.getAtivoId() != null) {
            ativo = ativoRepository.findById(dto.getAtivoId())
                    .orElseThrow(() -> MessageUtils.notFound("Ativo", dto.getAtivoId()));
        }

        SubativoInterno subativo = new SubativoInterno();
        subativo.setAtivo(ativo);
        subativo.setTipoComponente(dto.getTipoComponente());
        subativo.setEspecificacao(dto.getEspecificacao());
        subativo.setQuantidade(dto.getQuantidade());
        subativo.setChamadoGlpi(dto.getChamadoGlpi());

        if (dto.getEstoqueSubativoId() != null) {
            EstoqueSubativo estoque = estoqueSubativoRepository.findById(dto.getEstoqueSubativoId())
                    .orElseThrow(() -> MessageUtils.notFound("Subativo em estoque", dto.getEstoqueSubativoId()));

            if (estoque.getQuantidadeDisponivel() < dto.getQuantidade()) {
                throw MessageUtils.invalidStock("quantidade disponível",
                        "insuficiente para instalação. Disponível: " + estoque.getQuantidadeDisponivel());
            }

            estoque.setQuantidadeDisponivel(estoque.getQuantidadeDisponivel() - dto.getQuantidade());
            estoqueSubativoRepository.save(estoque);

            HistoricoSubativo historico = new HistoricoSubativo();
            historico.setEstoqueSubativo(estoque);
            historico.setAtivo(ativo);
            historico.setTipoMovimentacao("INSTALACAO");
            historico.setQuantidade(dto.getQuantidade());
            historico.setChamadoGlpi(dto.getChamadoGlpi());
            historico.setObservacao(ativo != null
                    ? "Instalado no ativo " + ativo.getPatrimonio()
                    : "Retirado do estoque sem ativo vinculado");
            historico.setUsuarioId(1L);
            historicoSubativoRepository.save(historico);

            subativo.setEstoqueSubativo(estoque);
        }

        SubativoInterno salvo = subativoInternoRepository.save(subativo);
        return toResponseDTO(salvo);
    }

    @Override
    @Transactional
    public SubativoInternoResponseDTO atualizar(Long id, SubativoInternoRequestDTO dto) {
        SubativoInterno subativo = subativoInternoRepository.findById(id)
                .orElseThrow(() -> MessageUtils.notFound("Subativo interno", id));

        Ativo ativo = null;
        if (dto.getAtivoId() != null) {
            ativo = ativoRepository.findById(dto.getAtivoId())
                    .orElseThrow(() -> MessageUtils.notFound("Ativo", dto.getAtivoId()));
        }

        subativo.setAtivo(ativo);
        subativo.setTipoComponente(dto.getTipoComponente());
        subativo.setEspecificacao(dto.getEspecificacao());
        subativo.setQuantidade(dto.getQuantidade());
        subativo.setChamadoGlpi(dto.getChamadoGlpi());

        SubativoInterno atualizado = subativoInternoRepository.save(subativo);
        return toResponseDTO(atualizado);
    }

    @Override
    @Transactional
    public void deletar(Long id) {
        deletar(id, false, null);
    }

    @Override
    @Transactional
    public void deletar(Long id, boolean devolverAoEstoque, String chamadoGlpi) {
        SubativoInterno subativo = subativoInternoRepository.findById(id)
                .orElseThrow(() -> MessageUtils.notFound("Subativo interno", id));

        if (subativo.getEstoqueSubativo() != null) {
            EstoqueSubativo estoque = subativo.getEstoqueSubativo();
            String pat = subativo.getAtivo() != null ? subativo.getAtivo().getPatrimonio() : "N/A";

            HistoricoSubativo historico = new HistoricoSubativo();
            historico.setEstoqueSubativo(estoque);
            historico.setAtivo(subativo.getAtivo());
            historico.setQuantidade(subativo.getQuantidade());
            historico.setChamadoGlpi(chamadoGlpi != null && !chamadoGlpi.isBlank() ? chamadoGlpi : subativo.getChamadoGlpi());
            historico.setUsuarioId(1L);

            if (devolverAoEstoque) {
                estoque.setQuantidadeDisponivel(estoque.getQuantidadeDisponivel() + subativo.getQuantidade());
                estoqueSubativoRepository.save(estoque);
                historico.setTipoMovimentacao("DEVOLUCAO");
                historico.setObservacao("Devolvido do ativo " + pat);
            } else {
                historico.setTipoMovimentacao("DESCARTE");
                historico.setObservacao("Removido e descartado do ativo " + pat);
            }

            historicoSubativoRepository.save(historico);
        }

        subativoInternoRepository.delete(subativo);
    }

    private SubativoInternoResponseDTO toResponseDTO(SubativoInterno subativo) {
        Long ativoId = subativo.getAtivo() != null ? subativo.getAtivo().getId() : null;
        String ativoPatrimonio = subativo.getAtivo() != null ? subativo.getAtivo().getPatrimonio() : null;
        String ativoLocalizacaoNome = (subativo.getAtivo() != null && subativo.getAtivo().getLocalizacao() != null)
            ? subativo.getAtivo().getLocalizacao().getNomePonto()
            : null;
        String ativoCidadeNome = (subativo.getAtivo() != null
                && subativo.getAtivo().getLocalizacao() != null
                && subativo.getAtivo().getLocalizacao().getCidade() != null)
            ? subativo.getAtivo().getLocalizacao().getCidade().getNome()
            : null;
        Long estoqueSubativoId = subativo.getEstoqueSubativo() != null ? subativo.getEstoqueSubativo().getId() : null;
        String estoqueSubativoDescricao = subativo.getEstoqueSubativo() != null
            ? subativo.getEstoqueSubativo().getTipoComponente() + " - " + subativo.getEstoqueSubativo().getEspecificacao()
            : null;

        return new SubativoInternoResponseDTO(
            subativo.getId(),
            ativoId,
            ativoPatrimonio,
            ativoLocalizacaoNome,
            ativoCidadeNome,
            estoqueSubativoId,
            estoqueSubativoDescricao,
            subativo.getTipoComponente(),
            subativo.getEspecificacao(),
            subativo.getQuantidade(),
            subativo.getChamadoGlpi()
        );
    }
}