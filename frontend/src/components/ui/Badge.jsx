import "./Badge.css";

const STATUS_TONE = {
  pending: "warning",
  confirmed: "success",
  cancelled: "danger",
};

function Badge({ tone, status, children, className = "" }) {
  const resolvedTone = tone || STATUS_TONE[status] || "info";
  return (
    <span className={["badge", `badge-${resolvedTone}`, className].filter(Boolean).join(" ")}>
      {children || status}
    </span>
  );
}

export default Badge;
