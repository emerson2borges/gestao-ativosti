import { ConfirmationService, MessageService } from 'primeng/api';

export function notificarSucesso(messageService: MessageService, detail: string, summary = 'Sucesso'): void {
  messageService.add({ severity: 'success', summary, detail });
}

export function notificarErro(messageService: MessageService, detail: string, summary = 'Erro'): void {
  messageService.add({ severity: 'error', summary, detail });
}

export function notificarInfo(messageService: MessageService, detail: string, summary = 'Informação'): void {
  messageService.add({ severity: 'info', summary, detail });
}

export function confirmarExclusao(
  confirmationService: ConfirmationService,
  message: string,
  accept: () => void,
  options?: { header?: string; acceptLabel?: string; rejectLabel?: string }
): void {
  confirmationService.confirm({
    message,
    header: options?.header ?? 'Confirmar exclusão',
    icon: 'pi pi-exclamation-triangle',
    acceptLabel: options?.acceptLabel ?? 'Excluir',
    rejectLabel: options?.rejectLabel ?? 'Cancelar',
    acceptButtonStyleClass: 'p-button-danger',
    rejectButtonStyleClass: 'p-button-text',
    accept
  });
}
