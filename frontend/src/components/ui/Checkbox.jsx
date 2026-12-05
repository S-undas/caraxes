function Checkbox({ label, checked, onChange }) {
  return (
    <label className="cx-check">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span>{label}</span>
    </label>
  );
}

export default Checkbox;
