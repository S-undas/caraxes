function PageHeader({ icon: Icon, title, subtitle, children }) {
  return (
    <header className="cx-pagehead">
      <div className="cx-icontile">
        <Icon className="cx-icon" />
      </div>
      <div className="cx-pagehead__text">
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {children && <div className="cx-pagehead__actions">{children}</div>}
    </header>
  );
}

export default PageHeader;
