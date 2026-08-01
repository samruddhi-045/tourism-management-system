import "./Button.css";

function Button({
  as = "button",
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  className = "",
  children,
  ...rest
}) {
  const Comp = as;
  const classes = ["btn", `btn-${variant}`, `btn-${size}`, className].filter(Boolean).join(" ");
  const isNativeButton = Comp === "button";
  const extraProps = isNativeButton
    ? { disabled: disabled || loading, "aria-busy": loading }
    : { "aria-busy": loading, "aria-disabled": disabled || loading };

  return (
    <Comp className={classes} {...extraProps} {...rest}>
      {loading && <span className="btn-spinner" aria-hidden="true" />}
      {children}
    </Comp>
  );
}

export default Button;
