import { Trash2 } from "lucide-react";
import Modal from "./ui/Modal";
import Button from "./ui/Button";

function ConfirmModal({
  isOpen,
  question,
  message,
  confirmLabel,
  onConfirm,
  onCancel,
}) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onCancel}
      icon={Trash2}
      tone="danger"
      title={question}
      width={420}
      footer={
        <>
          <Button variant="ghost" onClick={onCancel} data-autofocus>
            Cancel
          </Button>
          <Button onClick={onConfirm}>{confirmLabel}</Button>
        </>
      }
    >
      <p className="cx-modal__text">{message}</p>
    </Modal>
  );
}

export default ConfirmModal;
