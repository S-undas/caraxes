import { useId } from "react";

function TextField({ label, id, right, className = "", ...inputProps }) {
  const autoId = useId();
  const inputId = id || autoId;

  return (
    <div className={`cx-field ${className}`}>
      <label htmlFor={inputId}>{label}</label>
      <div className="cx-input">
        <input id={inputId} {...inputProps} />
        {right}
      </div>
    </div>
  );
}

export default TextField;
