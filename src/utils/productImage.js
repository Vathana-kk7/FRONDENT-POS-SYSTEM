const R2_PUBLIC_URL =
  import.meta.env?.VITE_R2_PUBLIC_URL ||
  "https://pub-8f3f766f3f35427da03f412a30e5df8b.r2.dev";

const FALLBACK_IMAGE = "/Images/no.png";

export function getProductImageUrl(image) {
  if (typeof image !== "string" || !image.trim()) return FALLBACK_IMAGE;

  const value = image.trim();
  if (/^(data|blob):/i.test(value)) return value;
  if (value.startsWith("//")) return value;

  let path = value;
  if (/^https?:\/\//i.test(value)) {
    let url;
    try {
      url = new URL(value);
    } catch {
      return FALLBACK_IMAGE;
    }

    if (!["localhost", "127.0.0.1", "::1"].includes(url.hostname)) {
      return value;
    }
    path = url.pathname;
  }

  path = path
    .replace(/^\/+/, "")
    .replace(/^(?:public\/)?storage\//i, "");

  if (!path) return FALLBACK_IMAGE;
  if (!path.toLowerCase().startsWith("products/")) {
    path = `products/${path}`;
  }

  return `${R2_PUBLIC_URL.replace(/\/+$/, "")}/${path}`;
}
