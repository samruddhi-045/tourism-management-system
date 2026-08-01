import "./Spinner.css";

function Spinner({ size = 32, label = "Loading..." }) {
  return (
    <div className="spinner-wrap" role="status" aria-live="polite">
      <span className="spinner" style={{ width: size, height: size }} />
      {label && <p className="text-muted spinner-label">{label}</p>}
    </div>
  );
}

export default Spinner;
