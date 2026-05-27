export const MAX_IMAGE_UPLOAD_BYTES = 5 * 1024 * 1024;
export const MAX_DOCUMENT_UPLOAD_BYTES = 20 * 1024 * 1024;

const IMAGE_MIMES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
const COMPRESSIBLE_IMAGE_MIMES = new Set(["image/jpeg", "image/png", "image/webp"]);

const BLOCKED_EXTENSIONS = new Set([
  ".exe",
  ".msi",
  ".bat",
  ".cmd",
  ".sh",
  ".app",
  ".dmg",
  ".scr",
  ".com",
  ".jar",
  ".vbs",
  ".ps1",
]);

export function fileExtension(filename: string): string {
  const i = filename.lastIndexOf(".");
  return i >= 0 ? filename.slice(i).toLowerCase() : "";
}

export function isBlockedAttachmentFilename(filename: string): boolean {
  return BLOCKED_EXTENSIONS.has(fileExtension(filename));
}

export function isImageMime(type: string): boolean {
  return IMAGE_MIMES.has(type) || type.startsWith("image/");
}

export function isCompressibleImageMime(type: string): boolean {
  return COMPRESSIBLE_IMAGE_MIMES.has(type);
}

export function isImageAttachmentUrl(url: string): boolean {
  return /\.(jpe?g|png|webp|gif|bmp|svg)(\?|#|$)/i.test(url);
}

export function isPdfAttachmentUrl(url: string): boolean {
  return /\.pdf(\?|#|$)/i.test(url);
}

export function filenameFromAttachmentUrl(url: string): string {
  try {
    const pathname = new URL(url).pathname;
    const segment = pathname.split("/").pop() ?? "document";
    return decodeURIComponent(segment);
  } catch {
    const segment = url.split("/").pop()?.split("?")[0] ?? "document";
    return decodeURIComponent(segment);
  }
}

export function attachmentLabel(url: string): string {
  const name = filenameFromAttachmentUrl(url);
  if (isPdfAttachmentUrl(url)) return name.endsWith(".pdf") ? name : "Document PDF";
  if (isImageAttachmentUrl(url)) return "Image jointe";
  return name;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;
}
