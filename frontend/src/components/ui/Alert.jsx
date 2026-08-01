import "./Alert.css";

function Alert({ variant = "danger", children, className = "" }) {
  if (!children) return null;
  return (
    <div className={["alert", `alert-${variant}`, className].filter(Boolean).join(" ")} role="alert">
      {children}
    </div>
  );
}

export default Alert;
