export const FALLBACK_IMAGE_SRC =
  "https://res.cloudinary.com/demo/image/upload/samples/landscapes/nature-mountains";

function isAbsoluteHttpUrl(value: string) {
  try {
    const url = new URL(value);
    return (url.protocol === "https:" || url.protocol === "http:") && url.hostname === "res.cloudinary.com";
  } catch {
    return false;
  }
}

export function isAllowedImageSrc(value: string) {
  const trimmedValue = value.trim();

  if (!trimmedValue) {
    return false;
  }

  return trimmedValue.startsWith("/") || isAbsoluteHttpUrl(trimmedValue);
}

export function sanitizeImageSrc(value: string, fallback = FALLBACK_IMAGE_SRC) {
  return isAllowedImageSrc(value) ? value.trim() : fallback;
}

export function sanitizeImageList(values: string[], fallback: string) {
  const sanitizedValues = values.map((value) => sanitizeImageSrc(value, "")).filter(Boolean);
  return sanitizedValues.length > 0 ? sanitizedValues : [fallback];
}
