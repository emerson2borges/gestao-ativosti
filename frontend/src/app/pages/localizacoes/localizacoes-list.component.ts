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
import { LocalizacaoService } from '../../core/services/localizacao.service';
import { CidadeService } from '../../core/services/cidade.service';
import { LocalizacaoRequest, LocalizacaoResponse } from '../../core/models/localizacao.model';
import { CidadeResponse } from '../../core/models/cidade.model';

@Component({
  selector: 'app-localizacoes-list',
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
  templateUrl: './localizacoes-list.component.html',
  styleUrl: './localizacoes-list.component.scss'
})
export class LocalizacoesListComponent implements OnInit {
  private service = inject(LocalizacaoService);
  private cidadeService = inject(CidadeService);
  private fb = inject(FormBuilder);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);

  localizacoes = signal<LocalizacaoResponse[]>([]);
  cidades = signal<CidadeResponse[]>([]);
  displayModal = false;
  isEdit = false;
  selectedId: number | null = null;
  form!: FormGroup;

  ngOnInit(): void {
    this.form = this.fb.group({
      cidadeId: [null, Validators.required],
      tipoPonto: ['', [Validators.required, Validators.maxLength(50)]],
      nomePonto: ['', [Validators.required, Validators.maxLength(100)]]
    });
    this.carregar();
  }

  carregar(): void {
    this.service.listar().subscribe({
      next: (res) => this.localizacoes.set(res),
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Erro',
          detail: 'Não foi possível carregar as localizações.'
        });
      }
    });
    this.cidadeService.listar().subscribe({
      next: (res) => this.cidades.set(res),
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Erro',
          detail: 'Não foi possível carregar as cidades.'
        });
      }
    });
  }

  abrirModalNovo(): void {
    this.isEdit = false;
    this.selectedId = null;
    this.form.reset();
    this.displayModal = true;
  }

  abrirModalEditar(item: LocalizacaoResponse): void {
    this.isEdit = true;
    this.selectedId = item.id;
    this.form.patchValue({
      cidadeId: item.cidadeId,
      tipoPonto: item.tipoPonto,
      nomePonto: item.nomePonto
    });
    this.displayModal = true;
  }

  salvar(): void {
    if (this.form.invalid) return;
    const req: LocalizacaoRequest = this.form.value;

    if (this.isEdit && this.selectedId) {
      this.service.atualizar(this.selectedId, req).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: 'Sucesso', detail: 'Localização atualizada com sucesso!' });
          this.displayModal = false;
          this.carregar();
        },
        error: () => {
          this.messageService.add({
            severity: 'error',
            summary: 'Erro',
            detail: 'Não foi possível atualizar a localização.'
          });
        }
      });
    } else {
      this.service.criar(req).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: 'Sucesso', detail: 'Localização cadastrada com sucesso!' });
          this.displayModal = false;
          this.carregar();
        },
        error: () => {
          this.messageService.add({
            severity: 'error',
            summary: 'Erro',
            detail: 'Não foi possível cadastrar a localização.'
          });
        }
      });
    }
  }

  excluir(item: LocalizacaoResponse): void {
    this.confirmationService.confirm({
      message: `Deseja realmente excluir "${item.nomePonto} (${item.tipoPonto})"?`,
      header: 'Confirmar exclusão',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Excluir',
      rejectLabel: 'Cancelar',
      acceptButtonStyleClass: 'p-button-danger',
      rejectButtonStyleClass: 'p-button-text',
      accept: () => {
        this.service.deletar(item.id).subscribe({
          next: () => {
            this.messageService.add({ severity: 'info', summary: 'Removido', detail: 'Localização excluída.' });
            this.carregar();
          },
          error: () => {
            this.messageService.add({
              severity: 'error',
              summary: 'Erro',
              detail: 'Não foi possível excluir a localização.'
            });
          }
        });
      }
    });
  }
}
