export const DEFAULT_CUSTOMER_IMAGE_URL =
  "https://pub-8f3f766f3f35427da03f412a30e5df8b.r2.dev/Images/people.png";

export function getCustomerImageUrl(image, version) {
  if (!image || typeof image !== "string") return DEFAULT_CUSTOMER_IMAGE_URL;
  if (/^(data|blob):/i.test(image)) return image;

  let url;
  if (/^(https?:)?\/\//i.test(image)) {
    url = new URL(image, window.location.origin);
  } else {
    const backendOrigin = new URL(
      import.meta.env.VITE_API_URL || "/api",
      window.location.origin
    ).origin;
    const path = image.replace(/^\/+/, "").replace(/^storage\//i, "");
    url = new URL(`/storage/${path}`, backendOrigin);
  }

  if (version) url.searchParams.set("v", String(version));
  return url.toString();
}
