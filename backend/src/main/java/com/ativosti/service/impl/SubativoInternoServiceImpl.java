package com.ativosti.service.impl;

import com.ativosti.dto.SubativoInternoRequestDTO;
import com.ativosti.dto.SubativoInternoResponseDTO;
import com.ativosti.model.Ativo;
import com.ativosti.model.EstoqueInsumo;
import com.ativosti.model.HistoricoInsumo;
import com.ativosti.model.SubativoInterno;
import com.ativosti.repository.AtivoRepository;
import com.ativosti.repository.EstoqueInsumoRepository;
import com.ativosti.repository.HistoricoInsumoRepository;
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
    private EstoqueInsumoRepository estoqueInsumoRepository;

    @Autowired
    private HistoricoInsumoRepository historicoInsumoRepository;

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
    @Transactional
    public SubativoInternoResponseDTO criar(SubativoInternoRequestDTO dto) {
        Ativo ativo = ativoRepository.findById(dto.getAtivoId())
                .orElseThrow(() -> MessageUtils.notFound("Ativo", dto.getAtivoId()));

        SubativoInterno subativo = new SubativoInterno();
        subativo.setAtivo(ativo);
        subativo.setTipoComponente(dto.getTipoComponente());
        subativo.setEspecificacao(dto.getEspecificacao());
        subativo.setQuantidade(dto.getQuantidade());
        subativo.setChamadoGlpi(dto.getChamadoGlpi());

        if (dto.getInsumoId() != null) {
            EstoqueInsumo insumo = estoqueInsumoRepository.findById(dto.getInsumoId())
                    .orElseThrow(() -> MessageUtils.notFound("Insumo", dto.getInsumoId()));

            if (insumo.getQuantidadeDisponivel() < dto.getQuantidade()) {
                throw MessageUtils.invalidStock("quantidade disponível",
                        "insuficiente para instalação. Disponível: " + insumo.getQuantidadeDisponivel());
            }

            insumo.setQuantidadeDisponivel(insumo.getQuantidadeDisponivel() - dto.getQuantidade());
            estoqueInsumoRepository.save(insumo);

            HistoricoInsumo historico = new HistoricoInsumo();
            historico.setInsumo(insumo);
            historico.setTipoMovimentacao("SAIDA");
            historico.setQuantidade(dto.getQuantidade());
            historico.setLocalizacao(ativo.getLocalizacao());
            historico.setChamadoGlpi(dto.getChamadoGlpi());
            historico.setObservacao("Instalado no ativo " + ativo.getPatrimonio() + " (" + dto.getTipoComponente() + ")");
            historico.setUsuarioId(1L);
            historicoInsumoRepository.save(historico);

            subativo.setInsumo(insumo);
        }

        SubativoInterno salvo = subativoInternoRepository.save(subativo);
        return toResponseDTO(salvo);
    }

    @Override
    @Transactional
    public SubativoInternoResponseDTO atualizar(Long id, SubativoInternoRequestDTO dto) {
        SubativoInterno subativo = subativoInternoRepository.findById(id)
                .orElseThrow(() -> MessageUtils.notFound("Subativo interno", id));

        Ativo ativo = ativoRepository.findById(dto.getAtivoId())
                .orElseThrow(() -> MessageUtils.notFound("Ativo", dto.getAtivoId()));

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

        if (devolverAoEstoque && subativo.getInsumo() != null) {
            EstoqueInsumo insumo = subativo.getInsumo();
            insumo.setQuantidadeDisponivel(insumo.getQuantidadeDisponivel() + subativo.getQuantidade());
            estoqueInsumoRepository.save(insumo);

            String pat = subativo.getAtivo() != null ? subativo.getAtivo().getPatrimonio() : "N/A";
            HistoricoInsumo historico = new HistoricoInsumo();
            historico.setInsumo(insumo);
            historico.setTipoMovimentacao("ENTRADA");
            historico.setQuantidade(subativo.getQuantidade());
            historico.setLocalizacao(subativo.getAtivo() != null ? subativo.getAtivo().getLocalizacao() : null);
            historico.setChamadoGlpi(chamadoGlpi != null && !chamadoGlpi.isBlank() ? chamadoGlpi : subativo.getChamadoGlpi());
            historico.setObservacao("Devolvido do ativo " + pat + " (" + subativo.getTipoComponente() + ")");
            historico.setUsuarioId(1L);
            historicoInsumoRepository.save(historico);
        }

        subativoInternoRepository.delete(subativo);
    }

    private SubativoInternoResponseDTO toResponseDTO(SubativoInterno subativo) {
        Long ativoId = subativo.getAtivo() != null ? subativo.getAtivo().getId() : null;
        String ativoPatrimonio = subativo.getAtivo() != null ? subativo.getAtivo().getPatrimonio() : null;
        String ativoLocalizacaoNome = (subativo.getAtivo() != null && subativo.getAtivo().getLocalizacao() != null)
            ? subativo.getAtivo().getLocalizacao().getNomePonto()
            : null;
        Long insumoId = subativo.getInsumo() != null ? subativo.getInsumo().getId() : null;
        String insumoNome = subativo.getInsumo() != null ? subativo.getInsumo().getNomeItem() : null;

        return new SubativoInternoResponseDTO(
            subativo.getId(),
            ativoId,
            ativoPatrimonio,
            ativoLocalizacaoNome,
            insumoId,
            insumoNome,
            subativo.getTipoComponente(),
            subativo.getEspecificacao(),
            subativo.getQuantidade(),
            subativo.getChamadoGlpi()
        );
    }
}