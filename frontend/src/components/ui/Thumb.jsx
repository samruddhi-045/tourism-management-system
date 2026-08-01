import { useState } from "react";
import { resolveImageUrl } from "../../utils/resolveImageUrl";
import "./Thumb.css";

const CATEGORY_ICON = {
  beach: "🏖️",
  mountain: "⛰️",
  historical: "🏛️",
  adventure: "🧗",
  wildlife: "🦁",
  city: "🏙️",
};

function Thumb({ src, alt = "", icon, category, className = "", height }) {
  const [failed, setFailed] = useState(false);
  const resolvedIcon = icon || CATEGORY_ICON[category] || "🗺️";
  const showImage = src && !failed;

  return (
    <div className={["thumb", className].filter(Boolean).join(" ")} style={{ height }}>
      {showImage ? (
        <img src={resolveImageUrl(src)} alt={alt} onError={() => setFailed(true)} />
      ) : (
        <div className="thumb-placeholder">
          <span>{resolvedIcon}</span>
        </div>
      )}
    </div>
  );
}

export default Thumb;
