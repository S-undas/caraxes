import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import IconButton from "./IconButton";

const FOCUSABLE =
  'input, select, textarea, button, [tabindex]:not([tabindex="-1"])';

function Modal({
  isOpen,
  onClose,
  icon: Icon,
  title,
  subtitle,
  children,
  footer,
  width,
  tone,
  suspendKeys = false,
}) {
  const titleId = useId();
  const dialogRef = useRef(null);
  const downOnBackdrop = useRef(false);
  const onCloseRef = useRef(onClose);
  const suspendRef = useRef(suspendKeys);

  useEffect(() => {
    onCloseRef.current = onClose;
    suspendRef.current = suspendKeys;
  });

  useEffect(() => {
    if (!isOpen) return;
    const dialog = dialogRef.current;
    const previouslyFocused = document.activeElement;

    const first = dialog.querySelector("[data-autofocus]");
    (first || dialog.querySelector(".cx-modal__body " + FOCUSABLE))?.focus();

    function onKey(e) {
      if (suspendRef.current) return;
      if (e.key === "Escape") {
        e.stopPropagation();
        onCloseRef.current();
        return;
      }
      if (e.key !== "Tab") return;
      const items = [...dialog.querySelectorAll(FOCUSABLE)].filter(
        (el) => !el.disabled && el.offsetParent !== null,
      );
      if (items.length === 0) return;
      const firstEl = items[0];
      const lastEl = items[items.length - 1];
      if (e.shiftKey && document.activeElement === firstEl) {
        e.preventDefault();
        lastEl.focus();
      } else if (!e.shiftKey && document.activeElement === lastEl) {
        e.preventDefault();
        firstEl.focus();
      }
    }

    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      previouslyFocused?.focus?.();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return createPortal(
    <div
      className="cx-overlay"
      onMouseDown={(e) => {
        downOnBackdrop.current = e.target === e.currentTarget;
      }}
      onClick={(e) => {
        if (downOnBackdrop.current && e.target === e.currentTarget) onClose();
        downOnBackdrop.current = false;
      }}
    >
      <div
        ref={dialogRef}
        className={`cx-modal ${tone ? `cx-modal--${tone}` : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        style={width ? { width } : undefined}
      >
        <div className="cx-modal__head">
          {Icon && (
            <div className="cx-icontile">
              <Icon className="cx-icon" />
            </div>
          )}
          <div>
            <h3 id={titleId}>{title}</h3>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <IconButton
            icon={X}
            label="Close"
            className="cx-modal__close"
            onClick={onClose}
          />
        </div>
        <div className="cx-modal__body">{children}</div>
        {footer && <div className="cx-modal__foot">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}

export default Modal;
