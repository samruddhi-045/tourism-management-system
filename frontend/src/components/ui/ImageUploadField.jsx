import { useRef, useState } from "react";
import { uploadImage } from "../../api/uploads";
import { resolveImageUrl } from "../../utils/resolveImageUrl";
import Alert from "./Alert";
import "./ImageUploadField.css";

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_SIZE = 5 * 1024 * 1024;

function ImageUploadField({ label = "Image", value, onChange, onUploadingChange }) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [urlMode, setUrlMode] = useState(false);

  const setUploadingState = (isUploading) => {
    setUploading(isUploading);
    onUploadingChange?.(isUploading);
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow re-selecting the same file again later
    if (!file) return;

    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError("Please choose a JPEG, PNG, WEBP, or GIF image");
      return;
    }
    if (file.size > MAX_SIZE) {
      setError("Image must be smaller than 5MB");
      return;
    }

    setError("");
    setUploadingState(true);
    try {
      const imageUrl = await uploadImage(file);
      onChange(imageUrl);
    } catch (err) {
      setError(err.response?.data?.message || "Upload failed");
    } finally {
      setUploadingState(false);
    }
  };

  return (
    <div className="field image-upload-field">
      <label>{label} (optional)</label>

      <div className="image-upload-preview">
        {value ? <img src={resolveImageUrl(value)} alt="" /> : <span className="text-muted">No image</span>}
      </div>

      <div className="image-upload-actions">
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
        >
          {uploading ? "Uploading..." : value ? "Replace Image" : "Upload Image"}
        </button>
        {value && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => onChange("")}>
            Remove
          </button>
        )}
        <button type="button" className="image-upload-url-toggle" onClick={() => setUrlMode((v) => !v)}>
          {urlMode ? "Cancel" : "Or paste a URL"}
        </button>
      </div>

      <input ref={inputRef} type="file" accept={ACCEPTED_TYPES.join(",")} onChange={handleFileChange} hidden />

      {uploading && <p className="text-muted image-upload-hint">Uploading image, please wait...</p>}

      {urlMode && (
        <input
          type="text"
          placeholder="https://..."
          value={value?.startsWith("http") ? value : ""}
          onChange={(e) => onChange(e.target.value)}
        />
      )}

      <Alert>{error}</Alert>
    </div>
  );
}

export default ImageUploadField;
