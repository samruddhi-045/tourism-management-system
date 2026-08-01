import "./Card.css";

function Card({ className = "", children, ...rest }) {
  return (
    <div className={["card", className].filter(Boolean).join(" ")} {...rest}>
      {children}
    </div>
  );
}

export default Card;
