import { Component, EventEmitter, Input, OnInit, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { MessageService } from 'primeng/api';

import { OrdemCompraService } from '../../../core/services/ordem-compra.service';
import { OrdemCompraRequest, OrdemCompraResponse } from '../../../core/models/ordem-compra.model';
import { notificarErro, notificarSucesso } from '../../utils/feedback.util';

@Component({
  selector: 'app-ordem-compra-quick-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, DialogModule, ButtonModule, InputTextModule],
  templateUrl: './ordem-compra-quick-dialog.component.html',
  styleUrl: './ordem-compra-quick-dialog.component.scss'
})
export class OrdemCompraQuickDialogComponent implements OnInit {
  private fb = inject(FormBuilder);
  private ordemCompraService = inject(OrdemCompraService);
  private messageService = inject(MessageService);

  private _visible = false;

  @Input()
  get visible(): boolean {
    return this._visible;
  }
  set visible(value: boolean) {
    this._visible = value;
    if (value && this.form) {
      this.resetForm();
    }
  }

  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() criada = new EventEmitter<OrdemCompraResponse>();

  form!: FormGroup;
  selectedFile: File | null = null;
  salvando = false;

  ngOnInit(): void {
    this.form = this.fb.group({
      numeroOc: ['', [Validators.required, Validators.maxLength(50)]],
      fornecedor: ['', [Validators.required, Validators.maxLength(150)]],
      dataCompra: ['', Validators.required]
    });
  }

  onVisibleChange(value: boolean): void {
    this._visible = value;
    this.visibleChange.emit(value);
  }

  fechar(): void {
    this.onVisibleChange(false);
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.selectedFile = input.files && input.files.length > 0 ? input.files[0] : null;
  }

  salvar(): void {
    if (this.form.invalid || this.salvando) return;
    this.salvando = true;

    if (this.selectedFile) {
      this.ordemCompraService.uploadArquivo(this.selectedFile).subscribe({
        next: (res) => {
          this.persistir({ ...this.form.value, arquivoPath: res.arquivoPath });
        },
        error: () => {
          this.salvando = false;
          notificarErro(this.messageService, 'Não foi possível enviar o arquivo da ordem de compra.');
        }
      });
    } else {
      this.persistir({ ...this.form.value });
    }
  }

  private persistir(req: OrdemCompraRequest): void {
    this.ordemCompraService.criar(req).subscribe({
      next: (novaOc) => {
        this.salvando = false;
        notificarSucesso(this.messageService, `Ordem de compra "${novaOc.numeroOc}" cadastrada e vinculada!`);
        this.criada.emit(novaOc);
        this.fechar();
      },
      error: () => {
        this.salvando = false;
        notificarErro(this.messageService, 'Não foi possível cadastrar a ordem de compra.');
      }
    });
  }

  private resetForm(): void {
    this.selectedFile = null;
    this.form.reset({ numeroOc: '', fornecedor: '', dataCompra: '' });
  }
}
