import "server-only";

export class PayloadTooLargeError extends Error {
  constructor(message = "Request payload too large.") {
    super(message);
    this.name = "PayloadTooLargeError";
  }
}

export class InvalidContentLengthError extends Error {
  constructor(message = "Invalid Content-Length header.") {
    super(message);
    this.name = "InvalidContentLengthError";
  }
}

export function getMediaType(request) {
  return (request.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
}

export function getFirstHeaderIp(rawHeader, isValidIpFn) {
  if (typeof rawHeader !== "string" || !rawHeader.trim()) return "unknown";
  const candidate = rawHeader.split(",")[0].trim();
  if (!candidate || candidate.length > 64 || !isValidIpFn(candidate)) {
    return "unknown";
  }
  return candidate;
}

export async function readBoundedBytes(request, maxBytes) {
  const rawLength = request.headers.get("content-length");
  if (rawLength !== null && rawLength !== "") {
    const trimmed = rawLength.trim();
    if (!/^\d+$/.test(trimmed)) {
      throw new InvalidContentLengthError();
    }
    const declared = Number(trimmed);
    if (!Number.isSafeInteger(declared) || declared <= 0) {
      throw new InvalidContentLengthError();
    }
    if (declared > maxBytes) {
      throw new PayloadTooLargeError();
    }
  }

  if (!request.body) {
    return new Uint8Array(0);
  }

  const reader = request.body.getReader();
  const chunks = [];
  let total = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value || value.byteLength === 0) continue;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel().catch(() => {});
        throw new PayloadTooLargeError();
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const combined = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    combined.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return combined;
}

export async function readBoundedJson(request, maxBytes) {
  const bytes = await readBoundedBytes(request, maxBytes);
  const text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  return JSON.parse(text);
}
