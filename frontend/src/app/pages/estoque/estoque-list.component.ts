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
import { EstoqueService } from '../../core/services/estoque.service';
import { OrdemCompraService } from '../../core/services/ordem-compra.service';
import { EstoqueInsumoRequest, EstoqueInsumoResponse } from '../../core/models/estoque-insumo.model';
import { OrdemCompraResponse } from '../../core/models/ordem-compra.model';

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
  private ordemCompraService = inject(OrdemCompraService);
  private fb = inject(FormBuilder);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);

  estoque = signal<EstoqueInsumoResponse[]>([]);
  ordensCompra = signal<OrdemCompraResponse[]>([]);
  displayModal = false;
  isEdit = false;
  selectedId: number | null = null;
  form!: FormGroup;

  ngOnInit(): void {
    this.form = this.fb.group({
      nomeItem: ['', [Validators.required, Validators.maxLength(100)]],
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
