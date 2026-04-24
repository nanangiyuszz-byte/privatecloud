/**
 * Sensor email: ibo***@gmail.com style
 */
export function maskEmail(email?: string | null): string {
  if (!email) return "***";
  const [local, domain] = email.split("@");
  if (!domain) return email;
  if (local.length <= 3) {
    return `${local[0] ?? "*"}***@${domain}`;
  }
  return `${local.slice(0, 3)}***@${domain}`;
}

export function maskName(name?: string | null): string {
  if (!name) return "Pengguna";
  const trimmed = name.trim();
  if (trimmed.length <= 2) return `${trimmed[0]}*`;
  return `${trimmed[0]}${"*".repeat(Math.min(3, trimmed.length - 2))}${trimmed.slice(-1)}`;
}

export function formatBytes(bytes: number): string {
  if (!bytes) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

export function categorizeFile(mime: string): "photo" | "video" | "document" | "other" {
  if (mime.startsWith("image/")) return "photo";
  if (mime.startsWith("video/")) return "video";
  if (
    mime === "application/pdf" ||
    mime.includes("word") ||
    mime.includes("document") ||
    mime.includes("text") ||
    mime.includes("spreadsheet") ||
    mime.includes("presentation")
  )
    return "document";
  return "other";
}
