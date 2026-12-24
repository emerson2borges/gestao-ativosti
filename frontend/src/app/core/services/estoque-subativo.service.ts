import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  EstoqueSubativoRequest,
  EstoqueSubativoResponse,
  HistoricoSubativoResponse
} from '../models/estoque-subativo.model';

@Injectable({
  providedIn: 'root'
})
export class EstoqueSubativoService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8080/api/estoque-subativos';

  listar(): Observable<EstoqueSubativoResponse[]> {
    return this.http.get<EstoqueSubativoResponse[]>(this.apiUrl);
  }

  buscarPorId(id: number): Observable<EstoqueSubativoResponse> {
    return this.http.get<EstoqueSubativoResponse>(`${this.apiUrl}/${id}`);
  }

  listarHistorico(id: number): Observable<HistoricoSubativoResponse[]> {
    return this.http.get<HistoricoSubativoResponse[]>(`${this.apiUrl}/${id}/historico`);
  }

  criar(req: EstoqueSubativoRequest): Observable<EstoqueSubativoResponse> {
    return this.http.post<EstoqueSubativoResponse>(this.apiUrl, req);
  }

  atualizar(id: number, req: EstoqueSubativoRequest): Observable<EstoqueSubativoResponse> {
    return this.http.put<EstoqueSubativoResponse>(`${this.apiUrl}/${id}`, req);
  }

  deletar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
