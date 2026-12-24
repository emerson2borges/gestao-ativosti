import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService, MessageService } from 'primeng/api';

import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { OrdemCompraService } from '../../core/services/ordem-compra.service';
import { OrdemCompraRequest, OrdemCompraResponse } from '../../core/models/ordem-compra.model';

@Component({
  selector: 'app-ordens-compra-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    TableModule,
    ButtonModule,
    DialogModule,
    InputTextModule,
    ToastModule,
    ConfirmDialogModule,
    PageHeaderComponent
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './ordens-compra-list.component.html',
  styleUrl: './ordens-compra-list.component.scss'
})
export class OrdensCompraListComponent implements OnInit {
  private service = inject(OrdemCompraService);
  private fb = inject(FormBuilder);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);

  ordens = signal<OrdemCompraResponse[]>([]);
  displayModal = false;
  isEdit = false;
  selectedId: number | null = null;
  selectedFile: File | null = null;
  arquivoAtual = '';
  form!: FormGroup;

  ngOnInit(): void {
    this.form = this.fb.group({
      numeroOc: ['', [Validators.required, Validators.maxLength(50)]],
      fornecedor: ['', [Validators.required, Validators.maxLength(150)]],
      dataCompra: ['', Validators.required],
      arquivoPath: ['', Validators.maxLength(255)]
    });
    this.carregar();
  }

  carregar(): void {
    this.service.listar().subscribe({
      next: (res) => this.ordens.set(res),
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
    this.selectedFile = null;
    this.arquivoAtual = '';
    this.form.reset();
    this.displayModal = true;
  }

  abrirModalEditar(item: OrdemCompraResponse): void {
    this.isEdit = true;
    this.selectedId = item.id;
    this.selectedFile = null;
    this.arquivoAtual = item.arquivoPath || '';
    this.form.patchValue({
      numeroOc: item.numeroOc,
      fornecedor: item.fornecedor,
      dataCompra: item.dataCompra,
      arquivoPath: item.arquivoPath || ''
    });
    this.displayModal = true;
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.selectedFile = input.files[0];
    } else {
      this.selectedFile = null;
    }
  }

  getArquivoUrl(arquivoPath: string): string {
    return this.service.getArquivoUrl(arquivoPath);
  }

  salvar(): void {
    if (this.form.invalid) return;

    if (this.selectedFile) {
      this.service.uploadArquivo(this.selectedFile).subscribe({
        next: (res) => {
          const req: OrdemCompraRequest = {
            ...this.form.value,
            arquivoPath: res.arquivoPath
          };
          this.persistirOrdem(req);
        },
        error: () => {
          this.messageService.add({
            severity: 'error',
            summary: 'Erro',
            detail: 'Não foi possível enviar o arquivo.'
          });
        }
      });
    } else {
      const req: OrdemCompraRequest = {
        ...this.form.value,
        arquivoPath: this.arquivoAtual || undefined
      };
      this.persistirOrdem(req);
    }
  }

  private persistirOrdem(req: OrdemCompraRequest): void {
    if (this.isEdit && this.selectedId) {
      this.service.atualizar(this.selectedId, req).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: 'Sucesso', detail: 'Ordem de compra atualizada com sucesso!' });
          this.displayModal = false;
          this.carregar();
        },
        error: () => {
          this.messageService.add({
            severity: 'error',
            summary: 'Erro',
            detail: 'Não foi possível atualizar a ordem de compra.'
          });
        }
      });
    } else {
      this.service.criar(req).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: 'Sucesso', detail: 'Ordem de compra cadastrada com sucesso!' });
          this.displayModal = false;
          this.carregar();
        },
        error: () => {
          this.messageService.add({
            severity: 'error',
            summary: 'Erro',
            detail: 'Não foi possível cadastrar a ordem de compra.'
          });
        }
      });
    }
  }

  excluir(item: OrdemCompraResponse): void {
    this.confirmationService.confirm({
      message: `Deseja realmente excluir "${item.numeroOc}"?`,
      header: 'Confirmar exclusão',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Excluir',
      rejectLabel: 'Cancelar',
      acceptButtonStyleClass: 'p-button-danger',
      rejectButtonStyleClass: 'p-button-text',
      accept: () => {
        this.service.deletar(item.id).subscribe({
          next: () => {
            this.messageService.add({ severity: 'info', summary: 'Removido', detail: 'Ordem de compra excluída.' });
            this.carregar();
          },
          error: () => {
            this.messageService.add({
              severity: 'error',
              summary: 'Erro',
              detail: 'Não foi possível excluir a ordem de compra.'
            });
          }
        });
      }
    });
  }
}
