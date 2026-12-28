const R2_PUBLIC_URL =
  import.meta.env?.VITE_R2_PUBLIC_URL ||
  "https://pub-8f3f766f3f35427da03f412a30e5df8b.r2.dev";

export function getAvatarUrl(avatar) {
  if (typeof avatar !== "string" || !avatar.trim()) return null;

  const value = avatar.trim();
  if (/^(data|blob):/i.test(value) || value.startsWith("//")) return value;

  let path = value;
  if (/^https?:\/\//i.test(value)) {
    let url;
    try {
      url = new URL(value);
    } catch {
      return null;
    }

    if (!["localhost", "127.0.0.1", "::1"].includes(url.hostname)) {
      return value;
    }
    path = url.pathname;
  }

  path = path
    .replace(/^\/+/, "")
    .replace(/^(?:public\/)?storage\//i, "");

  return path ? `${R2_PUBLIC_URL.replace(/\/+$/, "")}/${path}` : null;
}
