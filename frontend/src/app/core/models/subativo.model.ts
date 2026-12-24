export interface SubativoInternoResponse {
  id: number;
  ativoId: number;
  ativoPatrimonio?: string;
  tipoComponente: string;
  especificacao: string;
  quantidade: number;
  chamadoGlpi?: string;
}

export interface SubativoInternoRequest {
  ativoId: number;
  tipoComponente: string;
  especificacao: string;
  quantidade: number;
  chamadoGlpi?: string;
}
