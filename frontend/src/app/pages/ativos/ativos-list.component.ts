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

import { AtivoRequest, AtivoResponse } from '../../core/models/ativo.model';
import { TipoAtivoResponse } from '../../core/models/tipo-ativo.model';
import { LocalizacaoResponse } from '../../core/models/localizacao.model';
import { OrdemCompraResponse } from '../../core/models/ordem-compra.model';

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

  displayModal = false;
  isEdit = false;
  selectedId: number | null = null;

  formAtivo!: FormGroup;

  statusOptions = [
    { label: 'Em Uso', value: 'Em Uso' },
    { label: 'Disponível', value: 'Disponível' },
    { label: 'Em Manutenção', value: 'Em Manutenção' },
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
