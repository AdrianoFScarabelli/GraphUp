import { Modal } from "./Modal";

interface ConfirmDialogProps {
  title: string;
  message: string;
  confirmLabel?: string;
  isLoading?: boolean;
  errorMessage?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  title,
  message,
  confirmLabel = "Confirmar",
  isLoading = false,
  errorMessage,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <Modal title={title} onClose={onCancel}>
      <p className="modal-message">{message}</p>

      {errorMessage && (
        <p role="alert" className="error-message">
          {errorMessage}
        </p>
      )}

      <div className="form-actions">
        <button type="button" className="button-ghost" onClick={onCancel} disabled={isLoading}>
          Cancelar
        </button>
        <button
          type="button"
          className="button-destructive"
          onClick={onConfirm}
          disabled={isLoading}
        >
          {isLoading ? "Aguarde..." : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}