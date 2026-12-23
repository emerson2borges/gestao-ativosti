export interface LocalizacaoResponse {
  id: number;
  cidadeId: number;
  nomeCidade: string;
  tipoPonto: string;
  nomePonto: string;
}

export interface LocalizacaoRequest {
  cidadeId: number;
  tipoPonto: string;
  nomePonto: string
}
