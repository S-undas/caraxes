import { useCallback, useRef, useState } from "react";
import { Check, AlertCircle } from "lucide-react";
import { ToastContext } from "./toastContext";

function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(0);

  const toast = useCallback((message, tone = "ok") => {
    const id = nextId.current++;
    setToasts((list) => [...list, { id, message, tone }]);
    setTimeout(() => {
      setToasts((list) => list.filter((t) => t.id !== id));
    }, 2400);
  }, []);

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="cx-toasts" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`cx-toast cx-toast--${t.tone}`}>
            <span className="cx-toast__icon">
              {t.tone === "error" ? (
                <AlertCircle size={14} />
              ) : (
                <Check size={14} />
              )}
            </span>
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export default ToastProvider;
