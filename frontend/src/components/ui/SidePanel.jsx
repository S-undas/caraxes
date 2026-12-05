import { ArrowLeft } from "lucide-react";
import IconButton from "./IconButton";

function SidePanel({ title, onClose, error, footer, children }) {
  return (
    <aside className="cx-panel" aria-label={title}>
      <div className="cx-panel__head">
        <IconButton icon={ArrowLeft} label="Back" onClick={onClose} />
        <h2>{title}</h2>
      </div>
      <div className="cx-panel__body">{children}</div>
      {error && (
        <p className="cx-error cx-panel__error" role="alert">
          {error}
        </p>
      )}
      {footer && <div className="cx-panel__foot">{footer}</div>}
    </aside>
  );
}

export default SidePanel;
