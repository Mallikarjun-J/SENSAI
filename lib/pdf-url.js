const ALLOWED_PDF_HOSTS = ["utfs.io", "uploadthing.com", "ufs.sh"];

export function getSafePdfUrl(rawUrl) {
  if (typeof rawUrl !== "string") return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:") return null;
    if (parsed.username || parsed.password || parsed.port) return null;

    const host = parsed.hostname.toLowerCase();
    const pinnedHost = process.env.NEXT_PUBLIC_UPLOADTHING_APP_HOST?.trim().toLowerCase();
    const isAllowed = pinnedHost
      ? host === pinnedHost
      : ALLOWED_PDF_HOSTS.some((d) => host === d || host.endsWith(`.${d}`));

    return isAllowed ? parsed.toString() : null;
  } catch {
    return null;
  }
}

export function isSafePdfUrl(rawUrl) {
  return getSafePdfUrl(rawUrl) !== null;
}
