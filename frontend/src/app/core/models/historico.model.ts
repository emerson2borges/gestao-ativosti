export interface HistoricoAtivoResponse {
  id: number;
  ativoId: number;
  ativoPatrimonio?: string;
  dataHora: string;
  tipoEvento: string;
  descricao: string;
  chamadoGlpi?: string;
  usuarioResponsavel?: string;
}

export interface HistoricoInsumoResponse {
  id: number;
  insumoId: number;
  insumoNome?: string;
  tipoMovimentacao: 'ENTRADA' | 'SAIDA';
  localizacaoId?: number;
  localizacaoNome?: string;
  quantidade: number;
  chamadoGlpi?: string;
  observacao?: string;
  dataMovimentacao: string;
  usuarioId?: number;
  usuarioNome?: string;
}

export interface HistoricoInsumoRequest {
  insumoId: number;
  tipoMovimentacao: 'ENTRADA' | 'SAIDA';
  localizacaoId?: number | null;
  quantidade: number;
  chamadoGlpi?: string;
  observacao?: string;
}
