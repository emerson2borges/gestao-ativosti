export interface EstoqueSubativoResponse {
  id: number;
  ordemCompraId?: number | null;
  ordemCompraNumero?: string;
  tipoComponente: string;
  especificacao: string;
  quantidadeTotal: number;
  quantidadeDisponivel: number;
}

export interface EstoqueSubativoRequest {
  ordemCompraId?: number | null;
  tipoComponente: string;
  especificacao: string;
  quantidadeTotal: number;
  quantidadeDisponivel: number;
}

export interface HistoricoSubativoResponse {
  id: number;
  estoqueSubativoId: number;
  tipoComponente: string;
  especificacao: string;
  ativoId?: number | null;
  ativoPatrimonio?: string;
  cidadeNome?: string;
  tipoMovimentacao: string;
  quantidade: number;
  chamadoGlpi?: string;
  observacao?: string;
  dataMovimentacao: string;
  usuarioNome?: string;
}
