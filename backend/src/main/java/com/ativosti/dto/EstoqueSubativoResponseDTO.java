package com.ativosti.dto;

public class EstoqueSubativoResponseDTO {

    private Long id;
    private Long ordemCompraId;
    private String ordemCompraNumero;
    private String tipoComponente;
    private String especificacao;
    private Integer quantidadeTotal;
    private Integer quantidadeDisponivel;

    public EstoqueSubativoResponseDTO() {}

    public EstoqueSubativoResponseDTO(
        Long id, Long ordemCompraId, String ordemCompraNumero,
        String tipoComponente, String especificacao,
        Integer quantidadeTotal, Integer quantidadeDisponivel
    ) {
        this.id = id;
        this.ordemCompraId = ordemCompraId;
        this.ordemCompraNumero = ordemCompraNumero;
        this.tipoComponente = tipoComponente;
        this.especificacao = especificacao;
        this.quantidadeTotal = quantidadeTotal;
        this.quantidadeDisponivel = quantidadeDisponivel;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getOrdemCompraId() { return ordemCompraId; }
    public void setOrdemCompraId(Long ordemCompraId) { this.ordemCompraId = ordemCompraId; }

    public String getOrdemCompraNumero() { return ordemCompraNumero; }
    public void setOrdemCompraNumero(String ordemCompraNumero) { this.ordemCompraNumero = ordemCompraNumero; }

    public String getTipoComponente() { return tipoComponente; }
    public void setTipoComponente(String tipoComponente) { this.tipoComponente = tipoComponente; }

    public String getEspecificacao() { return especificacao; }
    public void setEspecificacao(String especificacao) { this.especificacao = especificacao; }

    public Integer getQuantidadeTotal() { return quantidadeTotal; }
    public void setQuantidadeTotal(Integer quantidadeTotal) { this.quantidadeTotal = quantidadeTotal; }

    public Integer getQuantidadeDisponivel() { return quantidadeDisponivel; }
    public void setQuantidadeDisponivel(Integer quantidadeDisponivel) { this.quantidadeDisponivel = quantidadeDisponivel; }
}
