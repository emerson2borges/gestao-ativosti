export interface EstoqueInsumoResponse {
  id: number;
  ordemCompraId?: number;
  ordemCompraNumero?: string;
  nomeItem: string;
  quantidadeTotal: number;
  quantidadeDisponivel: number;
}

export interface EstoqueInsumoRequest {
  ordemCompraId?: number;
  nomeItem: string;
  quantidadeTotal: number;
  quantidadeDisponivel: number;
}
