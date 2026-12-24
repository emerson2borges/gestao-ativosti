import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService, MessageService } from 'primeng/api';

import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { TIPO_MOVIMENTACAO_INSUMO_OPTIONS, TipoMovimentacaoInsumo } from '../../shared/enums/app-enums';
import {
  formatarLabelAtivo,
  formatarLabelEstoqueInsumo,
  formatarLabelEstoqueSubativo,
  formatarLabelLocalizacao,
  isMovimentacaoPositiva
} from '../../shared/utils/formatters';
import { confirmarExclusao, notificarErro, notificarInfo, notificarSucesso } from '../../shared/utils/feedback.util';

import { AtivoService } from '../../core/services/ativo.service';
import { SubativoService } from '../../core/services/subativo.service';
import { EstoqueSubativoService } from '../../core/services/estoque-subativo.service';
import { EstoqueService } from '../../core/services/estoque.service';
import { LocalizacaoService } from '../../core/services/localizacao.service';
import { HistoricoService } from '../../core/services/historico.service';

import { AtivoResponse } from '../../core/models/ativo.model';
import { SubativoInternoRequest, SubativoInternoResponse, TIPOS_COMPONENTE_OPTIONS } from '../../core/models/subativo.model';
import { EstoqueSubativoResponse } from '../../core/models/estoque-subativo.model';
import { EstoqueInsumoResponse } from '../../core/models/estoque-insumo.model';
import { LocalizacaoResponse } from '../../core/models/localizacao.model';
import { HistoricoInsumoRequest, HistoricoInsumoResponse } from '../../core/models/historico.model';

@Component({
  selector: 'app-movimentacoes',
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
  templateUrl: './movimentacoes.component.html',
  styleUrl: './movimentacoes.component.scss'
})
export class MovimentacoesComponent implements OnInit {
  private fb = inject(FormBuilder);
  private ativoService = inject(AtivoService);
  private subativoService = inject(SubativoService);
  private estoqueSubativoService = inject(EstoqueSubativoService);
  private estoqueService = inject(EstoqueService);
  private localizacaoService = inject(LocalizacaoService);
  private historicoService = inject(HistoricoService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);

  readonly tiposComponenteOptions = TIPOS_COMPONENTE_OPTIONS;
  readonly tiposMovimentacaoInsumo = TIPO_MOVIMENTACAO_INSUMO_OPTIONS;
  readonly isMovimentacaoPositiva = isMovimentacaoPositiva;

  activeTab = signal<'componentes' | 'insumos'>('componentes');

  ativos = signal<AtivoResponse[]>([]);
  subativosInstalados = signal<SubativoInternoResponse[]>([]);
  estoqueSubativos = signal<EstoqueSubativoResponse[]>([]);
  insumos = signal<EstoqueInsumoResponse[]>([]);
  localizacoes = signal<LocalizacaoResponse[]>([]);
  historicoInsumos = signal<HistoricoInsumoResponse[]>([]);

  ativosOptions = computed(() =>
    this.ativos().map(a => ({ id: a.id, label: formatarLabelAtivo(a) }))
  );
  estoqueSubativosOptions = computed(() =>
    this.estoqueSubativos().map(i => ({ id: i.id, label: formatarLabelEstoqueSubativo(i) }))
  );
  insumosOptions = computed(() =>
    this.insumos().map(i => ({ id: i.id, label: formatarLabelEstoqueInsumo(i) }))
  );
  localizacoesOptions = computed(() =>
    this.localizacoes().map(l => ({ id: l.id, label: formatarLabelLocalizacao(l) }))
  );

  displayInstalarModal = false;
  displayRemoverModal = false;
  displayInsumoModal = false;
  compParaRemover = signal<SubativoInternoResponse | null>(null);
  glpiRemocao = '';

  formInstalar!: FormGroup;
  formInsumo!: FormGroup;

  ngOnInit(): void {
    this.formInstalar = this.fb.group({
      ativoId: [null, Validators.required],
      estoqueSubativoId: [null],
      tipoComponente: ['', [Validators.required, Validators.maxLength(50)]],
      especificacao: ['', [Validators.required, Validators.maxLength(150)]],
      quantidade: [1, [Validators.required, Validators.min(1)]],
      chamadoGlpi: ['', Validators.maxLength(20)]
    });

    this.formInsumo = this.fb.group({
      insumoId: [null, Validators.required],
      tipoMovimentacao: [TipoMovimentacaoInsumo.Saida, Validators.required],
      quantidade: [1, [Validators.required, Validators.min(1)]],
      localizacaoId: [null],
      chamadoGlpi: ['', Validators.maxLength(20)],
      observacao: ['', Validators.maxLength(255)]
    });

    this.carregarDados();
  }

  carregarDados(): void {
    this.ativoService.listar().subscribe({
      next: (res) => this.ativos.set(res),
      error: () => notificarErro(this.messageService, 'Não foi possível carregar os ativos.')
    });
    this.subativoService.listar().subscribe({
      next: (res) => this.subativosInstalados.set(res),
      error: () => notificarErro(this.messageService, 'Não foi possível carregar os componentes instalados.')
    });
    this.estoqueSubativoService.listar().subscribe({
      next: (res) => this.estoqueSubativos.set(res),
      error: () => notificarErro(this.messageService, 'Não foi possível carregar o estoque de subativos.')
    });
    this.estoqueService.listar().subscribe({
      next: (res) => this.insumos.set(res),
      error: () => notificarErro(this.messageService, 'Não foi possível carregar o estoque de insumos.')
    });
    this.localizacaoService.listar().subscribe({
      next: (res) => this.localizacoes.set(res),
      error: () => notificarErro(this.messageService, 'Não foi possível carregar as localizações.')
    });
    this.historicoService.listarHistoricoInsumos().subscribe({
      next: (res) => this.historicoInsumos.set(res),
      error: () => notificarErro(this.messageService, 'Não foi possível carregar as movimentações de insumos.')
    });
  }

  abrirModalInstalar(): void {
    this.formInstalar.reset({
      ativoId: null,
      estoqueSubativoId: null,
      tipoComponente: '',
      especificacao: '',
      quantidade: 1,
      chamadoGlpi: ''
    });
    this.displayInstalarModal = true;
  }

  onEstoqueSubativoChange(estoqueSubativoId: number | null): void {
    if (!estoqueSubativoId) return;
    const item = this.estoqueSubativos().find(i => i.id === estoqueSubativoId);
    if (item) {
      this.formInstalar.patchValue({
        tipoComponente: item.tipoComponente,
        especificacao: item.especificacao
      });
    }
  }

  instalarComponente(): void {
    if (this.formInstalar.invalid) return;
    const payload: SubativoInternoRequest = this.formInstalar.value;

    this.subativoService.criar(payload).subscribe({
      next: () => {
        notificarSucesso(
          this.messageService,
          payload.estoqueSubativoId
            ? 'Componente instalado e baixado do estoque!'
            : 'Componente vinculado ao ativo com sucesso!'
        );
        this.displayInstalarModal = false;
        this.carregarDados();
      },
      error: () => notificarErro(this.messageService, 'Não foi possível instalar o componente. Verifique o saldo disponível.')
    });
  }

  solicitarRemocao(comp: SubativoInternoResponse): void {
    if (comp.estoqueSubativoId) {
      this.compParaRemover.set(comp);
      this.glpiRemocao = '';
      this.displayRemoverModal = true;
      return;
    }

    confirmarExclusao(
      this.confirmationService,
      `Deseja remover "${comp.tipoComponente}" (${comp.especificacao}) do ativo ${comp.ativoPatrimonio || ''}?`,
      () => this.executarRemocao(comp, false),
      { acceptLabel: 'Remover' }
    );
  }

  confirmarRemocao(devolverAoEstoque: boolean): void {
    const comp = this.compParaRemover();
    if (!comp) return;
    this.displayRemoverModal = false;
    this.executarRemocao(comp, devolverAoEstoque, this.glpiRemocao || undefined);
  }

  private executarRemocao(comp: SubativoInternoResponse, devolverAoEstoque: boolean, chamadoGlpi?: string): void {
    this.subativoService.deletar(comp.id, devolverAoEstoque, chamadoGlpi).subscribe({
      next: () => {
        notificarInfo(
          this.messageService,
          devolverAoEstoque
            ? 'Componente removido e devolvido ao estoque.'
            : 'Componente removido (descartado).'
        );
        this.carregarDados();
      },
      error: () => notificarErro(this.messageService, 'Não foi possível remover o componente.')
    });
  }

  abrirModalInsumo(): void {
    this.formInsumo.reset({
      insumoId: null,
      tipoMovimentacao: TipoMovimentacaoInsumo.Saida,
      quantidade: 1,
      localizacaoId: null,
      chamadoGlpi: '',
      observacao: ''
    });
    this.displayInsumoModal = true;
  }

  registrarMovimentacaoInsumo(): void {
    if (this.formInsumo.invalid) return;
    const payload: HistoricoInsumoRequest = this.formInsumo.value;

    this.historicoService.registrarMovimentacaoInsumo(payload).subscribe({
      next: () => {
        notificarSucesso(this.messageService, 'Movimentação de insumo registrada com sucesso!');
        this.displayInsumoModal = false;
        this.carregarDados();
      },
      error: () => notificarErro(this.messageService, 'Não foi possível registrar a movimentação. Verifique o saldo disponível.')
    });
  }
}
