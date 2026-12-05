function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="cx-empty">
      <div className="cx-icontile">
        <Icon className="cx-icon" />
      </div>
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {action}
    </div>
  );
}

export default EmptyState;
