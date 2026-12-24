export interface OrdemCompraResponse {
  id: number;
  numeroOc: string;
  dataCompra: string;
  fornecedor: string;
  arquivoPath?: string;
}

export interface OrdemCompraRequest {
  numeroOc: string;
  dataCompra: string;
  fornecedor: string;
  arquivoPath?: string;
}
