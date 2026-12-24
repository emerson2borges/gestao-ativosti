package com.ativosti.dto;

import java.time.LocalDateTime;

public class HistoricoSubativoResponseDTO {

    private Long id;
    private Long estoqueSubativoId;
    private String tipoComponente;
    private String especificacao;
    private Long ativoId;
    private String ativoPatrimonio;
    private String cidadeNome;
    private String tipoMovimentacao;
    private Integer quantidade;
    private String chamadoGlpi;
    private String observacao;
    private LocalDateTime dataMovimentacao;
    private String usuarioNome;

    public HistoricoSubativoResponseDTO() {}

    public HistoricoSubativoResponseDTO(
        Long id, Long estoqueSubativoId, String tipoComponente, String especificacao,
        Long ativoId, String ativoPatrimonio, String cidadeNome,
        String tipoMovimentacao, Integer quantidade, String chamadoGlpi,
        String observacao, LocalDateTime dataMovimentacao, String usuarioNome
    ) {
        this.id = id;
        this.estoqueSubativoId = estoqueSubativoId;
        this.tipoComponente = tipoComponente;
        this.especificacao = especificacao;
        this.ativoId = ativoId;
        this.ativoPatrimonio = ativoPatrimonio;
        this.cidadeNome = cidadeNome;
        this.tipoMovimentacao = tipoMovimentacao;
        this.quantidade = quantidade;
        this.chamadoGlpi = chamadoGlpi;
        this.observacao = observacao;
        this.dataMovimentacao = dataMovimentacao;
        this.usuarioNome = usuarioNome;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getEstoqueSubativoId() { return estoqueSubativoId; }
    public void setEstoqueSubativoId(Long estoqueSubativoId) { this.estoqueSubativoId = estoqueSubativoId; }

    public String getTipoComponente() { return tipoComponente; }
    public void setTipoComponente(String tipoComponente) { this.tipoComponente = tipoComponente; }

    public String getEspecificacao() { return especificacao; }
    public void setEspecificacao(String especificacao) { this.especificacao = especificacao; }

    public Long getAtivoId() { return ativoId; }
    public void setAtivoId(Long ativoId) { this.ativoId = ativoId; }

    public String getAtivoPatrimonio() { return ativoPatrimonio; }
    public void setAtivoPatrimonio(String ativoPatrimonio) { this.ativoPatrimonio = ativoPatrimonio; }

    public String getCidadeNome() { return cidadeNome; }
    public void setCidadeNome(String cidadeNome) { this.cidadeNome = cidadeNome; }

    public String getTipoMovimentacao() { return tipoMovimentacao; }
    public void setTipoMovimentacao(String tipoMovimentacao) { this.tipoMovimentacao = tipoMovimentacao; }

    public Integer getQuantidade() { return quantidade; }
    public void setQuantidade(Integer quantidade) { this.quantidade = quantidade; }

    public String getChamadoGlpi() { return chamadoGlpi; }
    public void setChamadoGlpi(String chamadoGlpi) { this.chamadoGlpi = chamadoGlpi; }

    public String getObservacao() { return observacao; }
    public void setObservacao(String observacao) { this.observacao = observacao; }

    public LocalDateTime getDataMovimentacao() { return dataMovimentacao; }
    public void setDataMovimentacao(LocalDateTime dataMovimentacao) { this.dataMovimentacao = dataMovimentacao; }

    public String getUsuarioNome() { return usuarioNome; }
    public void setUsuarioNome(String usuarioNome) { this.usuarioNome = usuarioNome; }
}
