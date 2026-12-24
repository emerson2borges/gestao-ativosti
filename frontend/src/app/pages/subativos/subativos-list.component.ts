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
import { SubativoService } from '../../core/services/subativo.service';
import { SubativoInternoRequest, SubativoInternoResponse, TIPOS_COMPONENTE_OPTIONS } from '../../core/models/subativo.model';

@Component({
  selector: 'app-subativos-list',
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
  templateUrl: './subativos-list.component.html',
  styleUrl: './subativos-list.component.scss'
})
export class SubativosListComponent implements OnInit {
  private service = inject(SubativoService);
  private fb = inject(FormBuilder);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);

  readonly tiposComponenteOptions = TIPOS_COMPONENTE_OPTIONS;

  subativos = signal<SubativoInternoResponse[]>([]);
  displayModal = false;
  isEdit = false;
  selectedId: number | null = null;
  form!: FormGroup;

  ngOnInit(): void {
    this.form = this.fb.group({
      ativoId: [null],
      tipoComponente: ['', [Validators.required, Validators.maxLength(50)]],
      especificacao: ['', [Validators.required, Validators.maxLength(150)]],
      quantidade: [1, [Validators.required, Validators.min(1)]],
      chamadoGlpi: ['', Validators.maxLength(20)]
    });
    this.carregar();
  }

  carregar(): void {
    this.service.listar().subscribe({
      next: (res) => this.subativos.set(res),
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Erro',
          detail: 'Não foi possível carregar os subativos internos.'
        });
      }
    });
  }

  abrirModalNovo(): void {
    this.isEdit = false;
    this.selectedId = null;
    this.form.reset({ ativoId: null, quantidade: 1 });
    this.displayModal = true;
  }

  abrirModalEditar(item: SubativoInternoResponse): void {
    this.isEdit = true;
    this.selectedId = item.id;
    this.form.patchValue({
      ativoId: item.ativoId ?? null,
      tipoComponente: item.tipoComponente,
      especificacao: item.especificacao,
      quantidade: item.quantidade,
      chamadoGlpi: item.chamadoGlpi || ''
    });
    this.displayModal = true;
  }

  salvar(): void {
    if (this.form.invalid) return;
    const req: SubativoInternoRequest = this.form.value;

    if (this.isEdit && this.selectedId) {
      this.service.atualizar(this.selectedId, req).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: 'Sucesso', detail: 'Subativo atualizado com sucesso!' });
          this.displayModal = false;
          this.carregar();
        },
        error: () => {
          this.messageService.add({
            severity: 'error',
            summary: 'Erro',
            detail: 'Não foi possível atualizar o subativo.'
          });
        }
      });
    } else {
      this.service.criar(req).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: 'Sucesso', detail: 'Subativo cadastrado com sucesso!' });
          this.displayModal = false;
          this.carregar();
        },
        error: () => {
          this.messageService.add({
            severity: 'error',
            summary: 'Erro',
            detail: 'Não foi possível cadastrar o subativo.'
          });
        }
      });
    }
  }

  excluir(item: SubativoInternoResponse): void {
    this.confirmationService.confirm({
      message: `Deseja realmente excluir "${item.tipoComponente}" (${item.especificacao})?`,
      header: 'Confirmar exclusão',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Excluir',
      rejectLabel: 'Cancelar',
      acceptButtonStyleClass: 'p-button-danger',
      rejectButtonStyleClass: 'p-button-text',
      accept: () => {
        this.service.deletar(item.id).subscribe({
          next: () => {
            this.messageService.add({ severity: 'info', summary: 'Removido', detail: 'Subativo excluído.' });
            this.carregar();
          },
          error: () => {
            this.messageService.add({
              severity: 'error',
              summary: 'Erro',
              detail: 'Não foi possível excluir o subativo.'
            });
          }
        });
      }
    });
  }
}
