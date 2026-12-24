import { AtivoResponse } from '../../core/models/ativo.model';
import { EstoqueInsumoResponse } from '../../core/models/estoque-insumo.model';
import { EstoqueSubativoResponse } from '../../core/models/estoque-subativo.model';
import { LocalizacaoResponse } from '../../core/models/localizacao.model';
import { TIPO_MOVIMENTACAO_SUBATIVO_LABELS, TipoMovimentacaoInsumo, TipoMovimentacaoSubativo } from '../enums/app-enums';

export function formatarLabelAtivo(ativo: AtivoResponse): string {
  const tipo = ativo.tipoNome ? ` — ${ativo.tipoNome}` : '';
  const loc = ativo.localizacaoNome ? ` (${ativo.localizacaoNome})` : '';
  return `${ativo.patrimonio}${tipo}${loc}`;
}

export function formatarLabelLocalizacao(loc: LocalizacaoResponse): string {
  return loc.nomeCidade ? `${loc.nomePonto} — ${loc.nomeCidade}` : loc.nomePonto;
}

export function formatarLabelEstoqueSubativo(item: EstoqueSubativoResponse): string {
  return `${item.tipoComponente} - ${item.especificacao} (Disp.: ${item.quantidadeDisponivel})`;
}

export function formatarLabelEstoqueInsumo(item: EstoqueInsumoResponse): string {
  return `${item.nomeItem} (Disp.: ${item.quantidadeDisponivel})`;
}

export function formatarTipoMovimentacaoSubativo(tipo: string): string {
  return TIPO_MOVIMENTACAO_SUBATIVO_LABELS[tipo] || tipo;
}

export function isMovimentacaoPositiva(tipo: string): boolean {
  return (
    tipo === TipoMovimentacaoInsumo.Entrada ||
    tipo === TipoMovimentacaoSubativo.Entrada ||
    tipo === TipoMovimentacaoSubativo.Devolucao
  );
}
