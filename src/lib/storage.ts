import fs from "fs/promises";
import path from "path";
import crypto from "crypto";

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");

const MIME_TO_EXT: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/svg+xml": "svg",
};

export async function ensureUploadDir(): Promise<void> {
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
}

export async function saveUploadedFile(
  buffer: Buffer,
  mimeType: string,
  originalName?: string
): Promise<string> {
  await ensureUploadDir();
  const extFromMime = MIME_TO_EXT[mimeType.toLowerCase()];
  const extFromName = originalName
    ? path.extname(originalName).replace(".", "").toLowerCase()
    : "";
  const ext = extFromMime || (["png", "jpg", "jpeg", "webp", "gif", "svg"].includes(extFromName) ? extFromName : "png");
  const filename = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}.${ext}`;
  const fullPath = path.join(UPLOAD_DIR, filename);
  await fs.writeFile(fullPath, buffer);
  return `/uploads/${filename}`;
}

export async function saveBase64Image(dataUrlOrBase64: string): Promise<string> {
  const match = dataUrlOrBase64.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  let mimeType = "image/png";
  let base64Data = dataUrlOrBase64;
  if (match) {
    mimeType = match[1];
    base64Data = match[2];
  }
  const buffer = Buffer.from(base64Data, "base64");
  return saveUploadedFile(buffer, mimeType);
}

/**
 * Resolves an image input from an Agent:
 * - base64 / data:image/... -> saves to /public/uploads and returns local /uploads/... URL
 * - http(s):// or /uploads/... -> returns as-is
 */
export async function resolveAgentImageInput(input?: string | null): Promise<string> {
  if (!input || !input.trim()) return "";
  const trimmed = input.trim();
  if (trimmed.startsWith("data:image/")) {
    return saveBase64Image(trimmed);
  }
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://") || trimmed.startsWith("/")) {
    return trimmed;
  }
  // Treat long raw base64 string as PNG
  if (trimmed.length > 100 && /^[A-Za-z0-9+/=\s]+$/.test(trimmed)) {
    return saveBase64Image(trimmed.replace(/\s+/g, ""));
  }
  return trimmed;
}
