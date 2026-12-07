import { useId } from "react";

function TextField({
  label,
  id,
  right,
  error,
  className = "",
  ...inputProps
}) {
  const autoId = useId();
  const inputId = id || autoId;

  return (
    <div className={`cx-field ${error ? "is-invalid" : ""} ${className}`}>
      <label htmlFor={inputId}>{label}</label>
      <div className="cx-input">
        <input id={inputId} aria-invalid={!!error} {...inputProps} />
        {right}
      </div>
      {error && (
        <p className="cx-error cx-field__error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export default TextField;
