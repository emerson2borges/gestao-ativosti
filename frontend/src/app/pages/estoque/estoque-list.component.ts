import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService, MessageService } from 'primeng/api';

import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { StatusAtivo, TIPO_MOVIMENTACAO_INSUMO_OPTIONS, TipoMovimentacaoInsumo } from '../../shared/enums/app-enums';
import { EstoqueService } from '../../core/services/estoque.service';
import { EstoqueSubativoService } from '../../core/services/estoque-subativo.service';
import { AtivoService } from '../../core/services/ativo.service';
import { OrdemCompraService } from '../../core/services/ordem-compra.service';
import { LocalizacaoService } from '../../core/services/localizacao.service';
import { HistoricoService } from '../../core/services/historico.service';
import { SubativoService } from '../../core/services/subativo.service';
import { EstoqueInsumoRequest, EstoqueInsumoResponse } from '../../core/models/estoque-insumo.model';
import { EstoqueSubativoRequest, EstoqueSubativoResponse, HistoricoSubativoResponse } from '../../core/models/estoque-subativo.model';
import { AtivoResponse } from '../../core/models/ativo.model';
import { OrdemCompraResponse } from '../../core/models/ordem-compra.model';
import { LocalizacaoResponse } from '../../core/models/localizacao.model';
import { HistoricoInsumoRequest, HistoricoInsumoResponse } from '../../core/models/historico.model';
import { SubativoInternoResponse, TIPOS_COMPONENTE_OPTIONS } from '../../core/models/subativo.model';

@Component({
  selector: 'app-estoque-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    TableModule,
    ButtonModule,
    DialogModule,
    InputTextModule,
    SelectModule,
    ToastModule,
    ConfirmDialogModule,
    PageHeaderComponent
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './estoque-list.component.html',
  styleUrl: './estoque-list.component.scss'
})
export class EstoqueListComponent implements OnInit {
  private service = inject(EstoqueService);
  private estoqueSubativoService = inject(EstoqueSubativoService);
  private ativoService = inject(AtivoService);
  private subativoService = inject(SubativoService);
  private ordemCompraService = inject(OrdemCompraService);
  private localizacaoService = inject(LocalizacaoService);
  private historicoService = inject(HistoricoService);
  private fb = inject(FormBuilder);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);

  readonly tiposComponenteOptions = TIPOS_COMPONENTE_OPTIONS;
  activeTab = signal<'insumos' | 'subativos' | 'ativos'>('insumos');

  estoque = signal<EstoqueInsumoResponse[]>([]);
  estoqueSubativos = signal<EstoqueSubativoResponse[]>([]);
  ativosEmEstoque = signal<AtivoResponse[]>([]);
  ordensCompra = signal<OrdemCompraResponse[]>([]);
  localizacoes = signal<LocalizacaoResponse[]>([]);
  historicoInsumo = signal<HistoricoInsumoResponse[]>([]);
  historicoSubativo = signal<HistoricoSubativoResponse[]>([]);
  usosSubativo = signal<SubativoInternoResponse[]>([]);

  displayModal = false;
  displayMovModal = false;
  displayHistModal = false;
  displaySubModal = false;
  displaySubHistModal = false;
  displaySubUsosModal = false;
  isEdit = false;
  isEditSub = false;
  selectedId: number | null = null;
  selectedSubId: number | null = null;
  selectedInsumo = signal<EstoqueInsumoResponse | null>(null);
  selectedSubativo = signal<EstoqueSubativoResponse | null>(null);
  form!: FormGroup;
  movForm!: FormGroup;
  subForm!: FormGroup;

  readonly tiposMovimentacao = TIPO_MOVIMENTACAO_INSUMO_OPTIONS;

  ngOnInit(): void {
    this.form = this.fb.group({
      nomeItem: ['', [Validators.required, Validators.maxLength(100)]],
      ordemCompraId: [null],
      quantidadeTotal: [0, [Validators.required, Validators.min(0)]],
      quantidadeDisponivel: [0, [Validators.required, Validators.min(0)]]
    });
    this.movForm = this.fb.group({
      tipoMovimentacao: [TipoMovimentacaoInsumo.Saida, Validators.required],
      quantidade: [1, [Validators.required, Validators.min(1)]],
      localizacaoId: [null],
      observacao: ['', Validators.maxLength(255)],
      chamadoGlpi: ['', Validators.maxLength(20)]
    });
    this.subForm = this.fb.group({
      tipoComponente: ['', [Validators.required, Validators.maxLength(50)]],
      especificacao: ['', [Validators.required, Validators.maxLength(150)]],
      ordemCompraId: [null],
      quantidadeTotal: [0, [Validators.required, Validators.min(0)]],
      quantidadeDisponivel: [0, [Validators.required, Validators.min(0)]]
    });
    this.carregar();
  }

  carregar(): void {
    this.service.listar().subscribe({
      next: (res) => this.estoque.set(res),
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Erro',
          detail: 'Não foi possível carregar o estoque de insumos.'
        });
      }
    });
    this.ordemCompraService.listar().subscribe({
      next: (res) => this.ordensCompra.set(res),
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Erro',
          detail: 'Não foi possível carregar as ordens de compra.'
        });
      }
    });
    this.localizacaoService.listar().subscribe({
      next: (res) => this.localizacoes.set(res),
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Erro',
          detail: 'Não foi possível carregar as localizações.'
        });
      }
    });
    this.estoqueSubativoService.listar().subscribe({
      next: (res) => this.estoqueSubativos.set(res),
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Erro',
          detail: 'Não foi possível carregar o estoque de subativos.'
        });
      }
    });
    this.ativoService.listar().subscribe({
      next: (res) => this.ativosEmEstoque.set(res.filter(a => a.status === StatusAtivo.EstoqueSede)),
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Erro',
          detail: 'Não foi possível carregar os ativos em estoque.'
        });
      }
    });
  }

  abrirModalNovoSubativo(): void {
    this.isEditSub = false;
    this.selectedSubId = null;
    this.subForm.reset({ quantidadeTotal: 0, quantidadeDisponivel: 0, ordemCompraId: null });
    this.displaySubModal = true;
  }

  abrirModalEditarSubativo(item: EstoqueSubativoResponse): void {
    this.isEditSub = true;
    this.selectedSubId = item.id;
    this.subForm.patchValue({
      tipoComponente: item.tipoComponente,
      especificacao: item.especificacao,
      ordemCompraId: item.ordemCompraId ?? null,
      quantidadeTotal: item.quantidadeTotal,
      quantidadeDisponivel: item.quantidadeDisponivel
    });
    this.displaySubModal = true;
  }

  salvarSubativo(): void {
    if (this.subForm.invalid) return;
    const req: EstoqueSubativoRequest = this.subForm.value;
    if (this.isEditSub && this.selectedSubId) {
      this.estoqueSubativoService.atualizar(this.selectedSubId, req).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: 'Sucesso', detail: 'Subativo em estoque atualizado!' });
          this.displaySubModal = false;
          this.carregar();
        },
        error: () => {
          this.messageService.add({ severity: 'error', summary: 'Erro', detail: 'Não foi possível atualizar o subativo.' });
        }
      });
    } else {
      this.estoqueSubativoService.criar(req).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: 'Sucesso', detail: 'Subativo cadastrado no estoque!' });
          this.displaySubModal = false;
          this.carregar();
        },
        error: () => {
          this.messageService.add({ severity: 'error', summary: 'Erro', detail: 'Não foi possível cadastrar o subativo.' });
        }
      });
    }
  }

  excluirSubativo(item: EstoqueSubativoResponse): void {
    this.confirmationService.confirm({
      message: `Deseja realmente excluir "${item.tipoComponente} - ${item.especificacao}"?`,
      header: 'Confirmar exclusão',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Excluir',
      rejectLabel: 'Cancelar',
      acceptButtonStyleClass: 'p-button-danger',
      rejectButtonStyleClass: 'p-button-text',
      accept: () => {
        this.estoqueSubativoService.deletar(item.id).subscribe({
          next: () => {
            this.messageService.add({ severity: 'info', summary: 'Removido', detail: 'Subativo removido do estoque.' });
            this.carregar();
          },
          error: () => {
            this.messageService.add({ severity: 'error', summary: 'Erro', detail: 'Não foi possível excluir. Verifique se não está instalado em um ativo.' });
          }
        });
      }
    });
  }

  abrirModalUsosSubativo(item: EstoqueSubativoResponse): void {
    this.selectedSubativo.set(item);
    this.usosSubativo.set([]);
    this.displaySubUsosModal = true;
    this.subativoService.listarPorEstoqueSubativo(item.id).subscribe({
      next: (res) => this.usosSubativo.set(res),
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Erro', detail: 'Não foi possível consultar onde este subativo está instalado.' });
      }
    });
  }

  abrirModalHistoricoSubativo(item: EstoqueSubativoResponse): void {
    this.selectedSubativo.set(item);
    this.historicoSubativo.set([]);
    this.displaySubHistModal = true;
    this.estoqueSubativoService.listarHistorico(item.id).subscribe({
      next: (res) => this.historicoSubativo.set(res),
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Erro', detail: 'Não foi possível carregar o histórico do subativo.' });
      }
    });
  }

  abrirModalNovo(): void {
    this.isEdit = false;
    this.selectedId = null;
    this.form.reset({ quantidadeTotal: 0, quantidadeDisponivel: 0, ordemCompraId: null });
    this.displayModal = true;
  }

  abrirModalEditar(item: EstoqueInsumoResponse): void {
    this.isEdit = true;
    this.selectedId = item.id;
    this.form.patchValue({
      nomeItem: item.nomeItem,
      ordemCompraId: item.ordemCompraId ?? null,
      quantidadeTotal: item.quantidadeTotal,
      quantidadeDisponivel: item.quantidadeDisponivel
    });
    this.displayModal = true;
  }

  salvar(): void {
    if (this.form.invalid) return;
    const req: EstoqueInsumoRequest = this.form.value;

    if (this.isEdit && this.selectedId) {
      this.service.atualizar(this.selectedId, req).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: 'Sucesso', detail: 'Insumo atualizado com sucesso!' });
          this.displayModal = false;
          this.carregar();
        },
        error: () => {
          this.messageService.add({
            severity: 'error',
            summary: 'Erro',
            detail: 'Não foi possível atualizar o insumo.'
          });
        }
      });
    } else {
      this.service.criar(req).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: 'Sucesso', detail: 'Insumo cadastrado com sucesso!' });
          this.displayModal = false;
          this.carregar();
        },
        error: () => {
          this.messageService.add({
            severity: 'error',
            summary: 'Erro',
            detail: 'Não foi possível cadastrar o insumo.'
          });
        }
      });
    }
  }

  abrirModalMovimentar(item: EstoqueInsumoResponse): void {
    this.selectedInsumo.set(item);
    this.movForm.reset({
      tipoMovimentacao: TipoMovimentacaoInsumo.Saida,
      quantidade: 1,
      localizacaoId: null,
      observacao: '',
      chamadoGlpi: ''
    });
    this.displayMovModal = true;
  }

  registrarMovimentacao(): void {
    const insumo = this.selectedInsumo();
    if (this.movForm.invalid || !insumo) return;

    const req: HistoricoInsumoRequest = {
      insumoId: insumo.id,
      ...this.movForm.value
    };

    this.historicoService.registrarMovimentacaoInsumo(req).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Sucesso',
          detail: 'Movimentação registrada com sucesso!'
        });
        this.displayMovModal = false;
        this.carregar();
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Erro',
          detail: 'Não foi possível registrar a movimentação. Verifique a quantidade disponível.'
        });
      }
    });
  }

  abrirModalHistorico(item: EstoqueInsumoResponse): void {
    this.selectedInsumo.set(item);
    this.historicoInsumo.set([]);
    this.displayHistModal = true;
    this.historicoService.listarHistoricoPorInsumo(item.id).subscribe({
      next: (res) => this.historicoInsumo.set(res),
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Erro',
          detail: 'Não foi possível carregar o histórico do insumo.'
        });
      }
    });
  }

  excluir(item: EstoqueInsumoResponse): void {
    this.confirmationService.confirm({
      message: `Deseja realmente excluir "${item.nomeItem}"?`,
      header: 'Confirmar exclusão',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Excluir',
      rejectLabel: 'Cancelar',
      acceptButtonStyleClass: 'p-button-danger',
      rejectButtonStyleClass: 'p-button-text',
      accept: () => {
        this.service.deletar(item.id).subscribe({
          next: () => {
            this.messageService.add({ severity: 'info', summary: 'Removido', detail: 'Insumo excluído.' });
            this.carregar();
          },
          error: () => {
            this.messageService.add({
              severity: 'error',
              summary: 'Erro',
              detail: 'Não foi possível excluir o insumo.'
            });
          }
        });
      }
    });
  }
}
