import { Trash2 } from "lucide-react";

function ConfirmModal({
  isOpen,
  title,
  question,
  message,
  confirmLabel,
  onConfirm,
  onCancel,
}) {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal confirm-modal" onClick={(e) => e.stopPropagation()}>
        <h2 className="confirm-title">{title}</h2>

        <div className="confirm-box">
          <div className="confirm-icon">
            <Trash2 size={48} strokeWidth={1.5} />
          </div>
          <h3 className="confirm-question">{question}</h3>
          <p className="confirm-message">{message}</p>

          <div className="confirm-actions">
            <button className="btn-secondary" onClick={onCancel}>
              Cancel
            </button>
            <button onClick={onConfirm}>{confirmLabel}</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ConfirmModal;
