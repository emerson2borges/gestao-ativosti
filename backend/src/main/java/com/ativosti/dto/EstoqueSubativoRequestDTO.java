package com.ativosti.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class EstoqueSubativoRequestDTO {

    private Long ordemCompraId;

    @NotBlank(message = "Tipo de componente é obrigatório")
    @Size(max = 50, message = "Tipo deve ter no máximo 50 caracteres")
    private String tipoComponente;

    @NotBlank(message = "Especificação é obrigatória")
    @Size(max = 150, message = "Especificação deve ter no máximo 150 caracteres")
    private String especificacao;

    @NotNull(message = "Quantidade total é obrigatória")
    @Min(value = 0, message = "Quantidade total não pode ser negativa")
    private Integer quantidadeTotal;

    @NotNull(message = "Quantidade disponível é obrigatória")
    @Min(value = 0, message = "Quantidade disponível não pode ser negativa")
    private Integer quantidadeDisponivel;

    public Long getOrdemCompraId() { return ordemCompraId; }
    public void setOrdemCompraId(Long ordemCompraId) { this.ordemCompraId = ordemCompraId; }

    public String getTipoComponente() { return tipoComponente; }
    public void setTipoComponente(String tipoComponente) { this.tipoComponente = tipoComponente; }

    public String getEspecificacao() { return especificacao; }
    public void setEspecificacao(String especificacao) { this.especificacao = especificacao; }

    public Integer getQuantidadeTotal() { return quantidadeTotal; }
    public void setQuantidadeTotal(Integer quantidadeTotal) { this.quantidadeTotal = quantidadeTotal; }

    public Integer getQuantidadeDisponivel() { return quantidadeDisponivel; }
    public void setQuantidadeDisponivel(Integer quantidadeDisponivel) { this.quantidadeDisponivel = quantidadeDisponivel; }
}
