function IconButton({
  icon: Icon,
  label,
  size = 16,
  small = false,
  active = false,
  fillActive = false,
  className = "",
  type = "button",
  ...props
}) {
  const classes = [
    "cx-iconbtn",
    small && "cx-iconbtn--sm",
    active && "is-active",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      type={type}
      className={classes}
      aria-label={label}
      title={label}
      {...props}
    >
      <Icon size={size} fill={active && fillActive ? "currentColor" : "none"} />
    </button>
  );
}

export default IconButton;
