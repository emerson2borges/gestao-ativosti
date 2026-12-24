export interface SelectOption<T = string> {
  label: string;
  value: T;
}

export enum StatusAtivo {
  EmUso = 'Em Uso',
  EstoqueSede = 'Estoque Sede',
  Manutencao = 'Manutenção',
  Descartado = 'Descartado'
}

export const STATUS_ATIVO_OPTIONS: SelectOption<StatusAtivo>[] = [
  { label: StatusAtivo.EmUso, value: StatusAtivo.EmUso },
  { label: StatusAtivo.EstoqueSede, value: StatusAtivo.EstoqueSede },
  { label: StatusAtivo.Manutencao, value: StatusAtivo.Manutencao },
  { label: StatusAtivo.Descartado, value: StatusAtivo.Descartado }
];

export enum TipoMovimentacaoInsumo {
  Saida = 'SAIDA',
  Entrada = 'ENTRADA'
}

export const TIPO_MOVIMENTACAO_INSUMO_OPTIONS: SelectOption<TipoMovimentacaoInsumo>[] = [
  { label: 'Saída (Uso / Empréstimo)', value: TipoMovimentacaoInsumo.Saida },
  { label: 'Entrada (Reposição / Devolução)', value: TipoMovimentacaoInsumo.Entrada }
];

export enum TipoMovimentacaoSubativo {
  Entrada = 'ENTRADA',
  Instalacao = 'INSTALACAO',
  Devolucao = 'DEVOLUCAO',
  Descarte = 'DESCARTE'
}

export const TIPO_MOVIMENTACAO_SUBATIVO_LABELS: Record<string, string> = {
  [TipoMovimentacaoSubativo.Entrada]: 'Entrada em Estoque',
  [TipoMovimentacaoSubativo.Instalacao]: 'Instalação em Ativo',
  [TipoMovimentacaoSubativo.Devolucao]: 'Devolução ao Estoque',
  [TipoMovimentacaoSubativo.Descarte]: 'Descarte'
};
