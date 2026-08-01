import "./StarRating.css";

function Star({ filled, half, onClick, onMouseEnter, interactive, size }) {
  return (
    <span
      className={`star ${filled ? "star-filled" : ""} ${interactive ? "star-interactive" : ""}`}
      style={{ fontSize: size }}
      onClick={onClick}
      onMouseEnter={onMouseEnter}
    >
      {half ? "★" : filled ? "★" : "☆"}
    </span>
  );
}

function StarRating({ value = 0, onChange, size = 18, showValue = false, count }) {
  const interactive = typeof onChange === "function";
  const stars = [1, 2, 3, 4, 5];

  return (
    <span className="star-rating" role={interactive ? "radiogroup" : undefined}>
      {stars.map((n) => (
        <Star
          key={n}
          filled={n <= Math.round(value)}
          interactive={interactive}
          size={size}
          onClick={interactive ? () => onChange(n) : undefined}
        />
      ))}
      {showValue && (
        <span className="star-rating-value">
          {value ? value.toFixed(1) : "No ratings"}
          {typeof count === "number" && ` (${count})`}
        </span>
      )}
    </span>
  );
}

export default StarRating;
