import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { catchError, forkJoin, of } from 'rxjs';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { HistoricoService } from '../../core/services/historico.service';
import { EstoqueSubativoService } from '../../core/services/estoque-subativo.service';
import { HistoricoAtivoResponse, HistoricoInsumoResponse } from '../../core/models/historico.model';
import { HistoricoSubativoResponse } from '../../core/models/estoque-subativo.model';
import { formatarTipoMovimentacaoSubativo, isMovimentacaoPositiva } from '../../shared/utils/formatters';

@Component({
  selector: 'app-historico-list',
  standalone: true,
  imports: [
    CommonModule,
    TableModule,
    PageHeaderComponent
  ],
  templateUrl: './historico-list.component.html',
  styleUrl: './historico-list.component.scss'
})
export class HistoricoListComponent implements OnInit {
  private service = inject(HistoricoService);
  private estoqueSubativoService = inject(EstoqueSubativoService);

  activeTab: 'ativos' | 'subativos' | 'insumos' = 'ativos';
  historicoAtivos: HistoricoAtivoResponse[] = [];
  historicoSubativos: HistoricoSubativoResponse[] = [];
  historicoInsumos: HistoricoInsumoResponse[] = [];

  readonly formatarTipoMovimentacaoSubativo = formatarTipoMovimentacaoSubativo;
  readonly isMovimentacaoPositiva = isMovimentacaoPositiva;

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.service.listarHistoricoAtivos().subscribe({
      next: (res) => this.historicoAtivos = res,
      error: () => this.historicoAtivos = []
    });

    this.service.listarHistoricoInsumos().subscribe({
      next: (res) => this.historicoInsumos = res,
      error: () => this.historicoInsumos = []
    });

    this.estoqueSubativoService.listar().subscribe({
      next: (itens) => {
        if (!itens.length) {
          this.historicoSubativos = [];
          return;
        }
        const requests = itens.map(item =>
          this.estoqueSubativoService.listarHistorico(item.id).pipe(catchError(() => of([])))
        );
        forkJoin(requests).subscribe((listas) => {
          this.historicoSubativos = listas
            .flat()
            .sort((a, b) => new Date(b.dataMovimentacao).getTime() - new Date(a.dataMovimentacao).getTime());
        });
      },
      error: () => this.historicoSubativos = []
    });
  }
}
