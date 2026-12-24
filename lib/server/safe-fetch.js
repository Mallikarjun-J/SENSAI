import "server-only";

const ALLOWED_UPLOADTHING_HOSTS = ["utfs.io", "uploadthing.com", "ufs.sh"];
const PDF_MAGIC = [0x25, 0x50, 0x44, 0x46, 0x2d]; // "%PDF-"
export const MAX_PDF_BYTES = 5 * 1024 * 1024; // 5 MB hard cap (UploadThing max is 4 MB)

/**
 * Validates that a URL points strictly to an HTTPS UploadThing host with no
 * embedded credentials or non-standard ports. Blocks SSRF targets (localhost,
 * RFC 1918, cloud metadata, file://, data://, http://).
 */
export function assertTrustedUploadThingUrl(rawUrl) {
  if (typeof rawUrl !== "string" || !rawUrl.trim()) {
    throw new Error("Invalid resume URL");
  }

  let parsed;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    throw new Error("Invalid resume URL");
  }

  if (parsed.protocol !== "https:") {
    throw new Error("Resume URL must use HTTPS");
  }
  if (parsed.username || parsed.password) {
    throw new Error("Resume URL must not contain credentials");
  }
  if (parsed.port && parsed.port !== "443") {
    throw new Error("Resume URL port is not permitted");
  }

  const host = parsed.hostname.toLowerCase();
  const isAllowed = ALLOWED_UPLOADTHING_HOSTS.some(
    (allowed) => host === allowed || host.endsWith(`.${allowed}`)
  );
  if (!isAllowed) {
    throw new Error("Resume URL host is not permitted");
  }

  return parsed.toString();
}

/**
 * Returns true if the leading bytes equal "%PDF-".
 */
export function hasPdfMagicBytes(buffer) {
  if (!buffer || buffer.byteLength < PDF_MAGIC.length) return false;
  const view = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  for (let i = 0; i < PDF_MAGIC.length; i++) {
    if (view[i] !== PDF_MAGIC[i]) return false;
  }
  return true;
}

/**
 * Safely fetches a PDF from a trusted UploadThing URL with:
 * - HTTPS + host allowlist enforcement
 * - redirect: "error" (prevents redirect-based SSRF bypass)
 * - AbortSignal timeout
 * - Content-Type check (must include application/pdf)
 * - Streaming hard byte cap (prevents chunked OOM)
 * - %PDF- magic-byte verification
 */
export async function fetchTrustedPdfBuffer(
  pdfUrl,
  { maxBytes = MAX_PDF_BYTES, timeoutMs = 15_000 } = {}
) {
  const safeUrl = assertTrustedUploadThingUrl(pdfUrl);

  const response = await fetch(safeUrl, {
    redirect: "error",
    signal: AbortSignal.timeout(timeoutMs),
  });

  if (!response.ok) {
    throw new Error("Failed to fetch PDF");
  }

  const contentType = (response.headers.get("content-type") || "").toLowerCase();
  if (contentType && !contentType.includes("application/pdf") && !contentType.includes("application/octet-stream")) {
    throw new Error("Remote file is not a PDF");
  }

  const contentLengthHeader = response.headers.get("content-length");
  if (contentLengthHeader) {
    const declaredLength = Number(contentLengthHeader);
    if (Number.isFinite(declaredLength) && declaredLength > maxBytes) {
      throw new Error("PDF exceeds maximum allowed size");
    }
  }

  // Stream with strict byte cap so chunked responses cannot bypass Content-Length
  const reader = response.body?.getReader();
  let combined;

  if (reader) {
    const chunks = [];
    let totalBytes = 0;
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        totalBytes += value.byteLength;
        if (totalBytes > maxBytes) {
          await reader.cancel();
          throw new Error("PDF exceeds maximum allowed size");
        }
        chunks.push(value);
      }
    } finally {
      reader.releaseLock();
    }
    combined = new Uint8Array(totalBytes);
    let offset = 0;
    for (const chunk of chunks) {
      combined.set(chunk, offset);
      offset += chunk.byteLength;
    }
  } else {
    const arr = await response.arrayBuffer();
    if (arr.byteLength > maxBytes) {
      throw new Error("PDF exceeds maximum allowed size");
    }
    combined = new Uint8Array(arr);
  }

  if (!hasPdfMagicBytes(combined)) {
    throw new Error("File is not a valid PDF document");
  }

  return Buffer.from(combined.buffer, combined.byteOffset, combined.byteLength);
}
