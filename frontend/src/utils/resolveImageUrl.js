import { API_ORIGIN } from "../api/axios";

// Uploaded images are stored as backend-relative paths ("/uploads/xyz.jpg").
// External image URLs (http/https) are left untouched.
export function resolveImageUrl(src) {
  if (!src) return src;
  if (/^https?:\/\//i.test(src)) return src;
  return `${API_ORIGIN}${src.startsWith("/") ? "" : "/"}${src}`;
}
