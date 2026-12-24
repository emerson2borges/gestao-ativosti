export enum TipoComponente {
  PlacaMae = 'Placa-mãe',
  Processador = 'Processador',
  MemoriaRam = 'Memória RAM',
  Armazenamento = 'Armazenamento (SSD/HD)',
  Fonte = 'Fonte',
  Gabinete = 'Gabinete',
  PlacaDeVideo = 'Placa de Vídeo'
}

export const TIPOS_COMPONENTE_OPTIONS: readonly TipoComponente[] = Object.values(TipoComponente);

export interface SubativoInternoResponse {
  id: number;
  ativoId?: number | null;
  ativoPatrimonio?: string;
  ativoLocalizacaoNome?: string;
  ativoCidadeNome?: string;
  estoqueSubativoId?: number | null;
  estoqueSubativoDescricao?: string;
  tipoComponente: string;
  especificacao: string;
  quantidade: number;
  chamadoGlpi?: string;
}

export interface SubativoInternoRequest {
  ativoId?: number | null;
  estoqueSubativoId?: number | null;
  tipoComponente: string;
  especificacao: string;
  quantidade: number;
  chamadoGlpi?: string;
}
