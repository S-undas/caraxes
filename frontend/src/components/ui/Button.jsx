function Button({
  variant = "primary",
  size = "md",
  icon: Icon,
  collapse = false,
  block = false,
  className = "",
  children,
  type = "button",
  ...props
}) {
  const classes = [
    "cx-btn",
    `cx-btn--${variant}`,
    size === "sm" && "cx-btn--sm",
    collapse && "cx-btn--collapse",
    block && "cx-btn--block",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const ariaLabel =
    collapse && typeof children === "string" ? children : props["aria-label"];

  return (
    <button type={type} className={classes} {...props} aria-label={ariaLabel}>
      {Icon && <Icon className="cx-icon" size={size === "sm" ? 15 : 16} />}
      {children != null && children !== false && (
        <span className="cx-btn__label">{children}</span>
      )}
    </button>
  );
}

export default Button;
