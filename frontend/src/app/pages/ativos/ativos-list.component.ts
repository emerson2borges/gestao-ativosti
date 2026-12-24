import { Component, OnInit, inject, signal, computed } from '@angular/core';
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
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';

import { AtivoService } from '../../core/services/ativo.service';
import { TipoAtivoService } from '../../core/services/tipo-ativo.service';
import { LocalizacaoService } from '../../core/services/localizacao.service';
import { OrdemCompraService } from '../../core/services/ordem-compra.service';
import { SubativoService } from '../../core/services/subativo.service';
import { EstoqueSubativoService } from '../../core/services/estoque-subativo.service';

import { AtivoRequest, AtivoResponse } from '../../core/models/ativo.model';
import { TipoAtivoResponse } from '../../core/models/tipo-ativo.model';
import { LocalizacaoResponse } from '../../core/models/localizacao.model';
import { OrdemCompraRequest, OrdemCompraResponse } from '../../core/models/ordem-compra.model';
import { SubativoInternoRequest, SubativoInternoResponse, TIPOS_COMPONENTE_OPTIONS } from '../../core/models/subativo.model';
import { EstoqueSubativoResponse } from '../../core/models/estoque-subativo.model';

@Component({
  selector: 'app-ativos-list',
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
    PageHeaderComponent,
    StatusBadgeComponent
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './ativos-list.component.html',
  styleUrl: './ativos-list.component.scss'
})
export class AtivosListComponent implements OnInit {
  private ativoService = inject(AtivoService);
  private tipoAtivoService = inject(TipoAtivoService);
  private localizacaoService = inject(LocalizacaoService);
  private ordemCompraService = inject(OrdemCompraService);
  private subativoService = inject(SubativoService);
  private estoqueSubativoService = inject(EstoqueSubativoService);
  private fb = inject(FormBuilder);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);

  ativos = signal<AtivoResponse[]>([]);
  searchQuery = signal('');
  filteredAtivos = computed(() => {
    const query = this.searchQuery().toLowerCase();
    if (!query) return this.ativos();
    return this.ativos().filter(a =>
      a.patrimonio.toLowerCase().includes(query) ||
      (a.hostnameAtual || '').toLowerCase().includes(query) ||
      (a.responsavel || '').toLowerCase().includes(query) ||
      (a.tipoNome || '').toLowerCase().includes(query)
    );
  });

  tiposAtivo = signal<TipoAtivoResponse[]>([]);
  localizacoes = signal<LocalizacaoResponse[]>([]);
  ordensCompra = signal<OrdemCompraResponse[]>([]);
  estoqueSubativos = signal<EstoqueSubativoResponse[]>([]);
  estoqueSubativosOptions = computed(() =>
    this.estoqueSubativos().map(i => ({
      id: i.id,
      label: `${i.tipoComponente} - ${i.especificacao} (Disp.: ${i.quantidadeDisponivel})`
    }))
  );
  componentes = signal<SubativoInternoResponse[]>([]);
  selectedAtivo = signal<AtivoResponse | null>(null);
  compParaRemover = signal<SubativoInternoResponse | null>(null);

  displayModal = false;
  displayCompModal = false;
  displayRemoverCompModal = false;
  displayNovaOcModal = false;
  salvandoOc = false;
  selectedOcFile: File | null = null;
  isEdit = false;
  selectedId: number | null = null;

  formAtivo!: FormGroup;
  formComponente!: FormGroup;
  formNovaOc!: FormGroup;

  readonly tiposComponenteOptions = TIPOS_COMPONENTE_OPTIONS;

  statusOptions = [
    { label: 'Em Uso', value: 'Em Uso' },
    { label: 'Estoque Sede', value: 'Estoque Sede' },
    { label: 'Manutenção', value: 'Manutenção' },
    { label: 'Descartado', value: 'Descartado' }
  ];

  ngOnInit(): void {
    this.initForm();
    this.carregarDados();
  }

  initForm(): void {
    this.formAtivo = this.fb.group({
      patrimonio: ['', [Validators.required, Validators.maxLength(50)]],
      tipoId: [null, Validators.required],
      hostnameAtual: ['', Validators.maxLength(50)],
      responsavel: ['', Validators.maxLength(100)],
      localizacaoId: [null, Validators.required],
      status: ['Em Uso', Validators.required],
      ordemCompraId: [null]
    });
    this.formComponente = this.fb.group({
      estoqueSubativoId: [null],
      tipoComponente: ['', [Validators.required, Validators.maxLength(50)]],
      especificacao: ['', [Validators.required, Validators.maxLength(150)]],
      quantidade: [1, [Validators.required, Validators.min(1)]],
      chamadoGlpi: ['', Validators.maxLength(20)]
    });
    this.formNovaOc = this.fb.group({
      numeroOc: ['', [Validators.required, Validators.maxLength(50)]],
      fornecedor: ['', [Validators.required, Validators.maxLength(150)]],
      dataCompra: ['', Validators.required]
    });
  }

  carregarDados(): void {
    this.ativoService.listar().subscribe({
      next: (res) => this.ativos.set(res),
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Erro',
          detail: 'Não foi possível carregar os ativos.'
        });
      }
    });

    this.tipoAtivoService.listar().subscribe({
      next: (res) => this.tiposAtivo.set(res),
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Erro',
          detail: 'Não foi possível carregar os tipos de ativo.'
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
  }

  onSearch(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchQuery.set(input.value || '');
  }

  abrirModalNovo(): void {
    this.isEdit = false;
    this.selectedId = null;
    this.formAtivo.reset({ status: 'Em Uso', ordemCompraId: null });
    this.displayModal = true;
  }

  abrirModalEditar(ativo: AtivoResponse): void {
    this.isEdit = true;
    this.selectedId = ativo.id;
    this.formAtivo.patchValue({
      patrimonio: ativo.patrimonio,
      tipoId: ativo.tipoId,
      hostnameAtual: ativo.hostnameAtual,
      responsavel: ativo.responsavel,
      localizacaoId: ativo.localizacaoId,
      status: ativo.status,
      ordemCompraId: ativo.ordemCompraId ?? null
    });
    this.displayModal = true;
  }

  abrirModalNovaOc(): void {
    this.selectedOcFile = null;
    this.formNovaOc.reset({
      numeroOc: '',
      fornecedor: '',
      dataCompra: ''
    });
    this.displayNovaOcModal = true;
  }

  onOcFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.selectedOcFile = input.files && input.files.length > 0 ? input.files[0] : null;
  }

  salvarNovaOc(): void {
    if (this.formNovaOc.invalid || this.salvandoOc) return;

    this.salvandoOc = true;

    if (this.selectedOcFile) {
      this.ordemCompraService.uploadArquivo(this.selectedOcFile).subscribe({
        next: (res) => {
          const req: OrdemCompraRequest = {
            ...this.formNovaOc.value,
            arquivoPath: res.arquivoPath
          };
          this.persistirNovaOc(req);
        },
        error: () => {
          this.salvandoOc = false;
          this.messageService.add({
            severity: 'error',
            summary: 'Erro',
            detail: 'Não foi possível enviar o arquivo da ordem de compra.'
          });
        }
      });
    } else {
      const req: OrdemCompraRequest = {
        ...this.formNovaOc.value
      };
      this.persistirNovaOc(req);
    }
  }

  private persistirNovaOc(req: OrdemCompraRequest): void {
    this.ordemCompraService.criar(req).subscribe({
      next: (novaOc) => {
        this.salvandoOc = false;
        this.ordensCompra.update(lista => [...lista, novaOc]);
        this.formAtivo.patchValue({ ordemCompraId: novaOc.id });
        this.displayNovaOcModal = false;
        this.messageService.add({
          severity: 'success',
          summary: 'Sucesso',
          detail: `Ordem de compra "${novaOc.numeroOc}" cadastrada e vinculada!`
        });
      },
      error: () => {
        this.salvandoOc = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Erro',
          detail: 'Não foi possível cadastrar a ordem de compra.'
        });
      }
    });
  }

  salvarAtivo(): void {
    if (this.formAtivo.invalid) return;

    const payload: AtivoRequest = this.formAtivo.value;

    if (this.isEdit && this.selectedId) {
      this.ativoService.atualizar(this.selectedId, payload).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: 'Sucesso', detail: 'Ativo atualizado com sucesso!' });
          this.displayModal = false;
          this.carregarDados();
        },
        error: () => {
          this.messageService.add({
            severity: 'error',
            summary: 'Erro',
            detail: 'Não foi possível atualizar o ativo.'
          });
        }
      });
    } else {
      this.ativoService.criar(payload).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: 'Sucesso', detail: 'Ativo cadastrado com sucesso!' });
          this.displayModal = false;
          this.carregarDados();
        },
        error: () => {
          this.messageService.add({
            severity: 'error',
            summary: 'Erro',
            detail: 'Não foi possível cadastrar o ativo.'
          });
        }
      });
    }
  }

  abrirModalComponentes(ativo: AtivoResponse): void {
    this.selectedAtivo.set(ativo);
    this.componentes.set([]);
    this.formComponente.reset({ estoqueSubativoId: null, quantidade: 1 });
    this.displayCompModal = true;
    this.carregarComponentes(ativo.id);
    this.carregarEstoqueSubativos();
  }

  private carregarEstoqueSubativos(): void {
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
  }

  onEstoqueSubativoChange(estoqueSubativoId: number | null): void {
    if (!estoqueSubativoId) return;
    const item = this.estoqueSubativos().find(i => i.id === estoqueSubativoId);
    if (item) {
      this.formComponente.patchValue({
        tipoComponente: item.tipoComponente,
        especificacao: item.especificacao
      });
    }
  }

  private carregarComponentes(ativoId: number): void {
    this.subativoService.listarPorAtivo(ativoId).subscribe({
      next: (res) => this.componentes.set(res),
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Erro',
          detail: 'Não foi possível carregar os componentes deste ativo.'
        });
      }
    });
  }

  adicionarComponente(): void {
    const ativo = this.selectedAtivo();
    if (this.formComponente.invalid || !ativo) return;

    const payload: SubativoInternoRequest = {
      ativoId: ativo.id,
      ...this.formComponente.value
    };

    this.subativoService.criar(payload).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Sucesso',
          detail: payload.estoqueSubativoId
            ? 'Componente instalado e baixado do estoque de subativos!'
            : 'Componente adicionado ao ativo!'
        });
        this.formComponente.reset({ estoqueSubativoId: null, quantidade: 1 });
        this.carregarComponentes(ativo.id);
        this.carregarEstoqueSubativos();
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Erro',
          detail: 'Não foi possível adicionar o componente. Verifique o saldo disponível.'
        });
      }
    });
  }

  removerComponente(comp: SubativoInternoResponse): void {
    if (comp.estoqueSubativoId) {
      this.compParaRemover.set(comp);
      this.displayRemoverCompModal = true;
      return;
    }

    const ativo = this.selectedAtivo();
    if (!ativo) return;

    this.confirmationService.confirm({
      message: `Deseja realmente remover "${comp.tipoComponente}" (${comp.especificacao})?`,
      header: 'Confirmar remoção',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Remover',
      rejectLabel: 'Cancelar',
      acceptButtonStyleClass: 'p-button-danger',
      rejectButtonStyleClass: 'p-button-text',
      accept: () => this.executarRemocaoComponente(comp, false)
    });
  }

  confirmarRemocaoComponente(devolverAoEstoque: boolean): void {
    const comp = this.compParaRemover();
    if (!comp) return;
    this.displayRemoverCompModal = false;
    this.executarRemocaoComponente(comp, devolverAoEstoque);
  }

  private executarRemocaoComponente(comp: SubativoInternoResponse, devolverAoEstoque: boolean): void {
    const ativo = this.selectedAtivo();
    if (!ativo) return;

    this.subativoService.deletar(comp.id, devolverAoEstoque).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'info',
          summary: 'Removido',
          detail: devolverAoEstoque
            ? 'Componente removido e devolvido ao estoque.'
            : 'Componente removido (não devolvido ao estoque).'
        });
        this.carregarComponentes(ativo.id);
        this.carregarEstoqueSubativos();
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Erro',
          detail: 'Não foi possível remover o componente.'
        });
      }
    });
  }

  excluirAtivo(ativo: AtivoResponse): void {
    this.confirmationService.confirm({
      message: `Deseja realmente excluir o ativo patrimônio "${ativo.patrimonio}"?`,
      header: 'Confirmar exclusão',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Excluir',
      rejectLabel: 'Cancelar',
      acceptButtonStyleClass: 'p-button-danger',
      rejectButtonStyleClass: 'p-button-text',
      accept: () => {
        this.ativoService.deletar(ativo.id).subscribe({
          next: () => {
            this.messageService.add({ severity: 'info', summary: 'Removido', detail: 'Ativo excluído com sucesso!' });
            this.carregarDados();
          },
          error: () => {
            this.messageService.add({
              severity: 'error',
              summary: 'Erro',
              detail: 'Não foi possível excluir o ativo.'
            });
          }
        });
      }
    });
  }
}
