import { useState } from "react";
import ConfirmModal from "./ConfirmModal";
import { useDirty } from "./ui/dirtyContext";

function useDiscardGuard() {
  const { dirty } = useDirty();
  const [pending, setPending] = useState(null);

  function guard(action) {
    if (dirty) setPending(() => action);
    else action();
  }

  const modal = (
    <ConfirmModal
      isOpen={!!pending}
      question="Discard changes?"
      message="You have unsaved changes that will be lost."
      confirmLabel="Discard"
      onConfirm={() => {
        pending();
        setPending(null);
      }}
      onCancel={() => setPending(null)}
    />
  );

  return [guard, modal];
}

export default useDiscardGuard;
