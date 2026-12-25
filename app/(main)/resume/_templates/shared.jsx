"use client";

export function SectionLabel({ children, className = "" }) {
  return (
    <div
      className={`font-mono text-[0.905em] font-semibold text-left uppercase tracking-wide ${className}`}
      style={{ color: "var(--accent)" }}
    >
      {children}
    </div>
  );
}

const MAX_PHOTO_DATA_URL_LENGTH = 1_400_000;
const SAFE_PHOTO_DATA_URL_RE =
  /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]*={0,2}$/;

export function isSafePhotoDataUrl(val) {
  return (
    typeof val === "string" &&
    val.length <= MAX_PHOTO_DATA_URL_LENGTH &&
    SAFE_PHOTO_DATA_URL_RE.test(val)
  );
}

export function has(v) {
  return Array.isArray(v) && v.length > 0;
}

export function safeHref(raw) {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 1000) return null;
  const hasScheme = /^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(trimmed);
  let candidate = trimmed;
  if (!hasScheme) {
    if (/\s/.test(trimmed) || !/^[\w-]+(\.[\w-]+)+([/?#].*)?$/.test(trimmed)) {
      return null;
    }
    candidate = `https://${trimmed}`;
  }
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
    if (parsed.username || parsed.password) return null;
    if (!parsed.hostname || !parsed.hostname.includes(".")) return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

export function safeMailtoHref(raw) {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 254 || /[\s\x00-\x1f\x7f]/.test(trimmed)) return null;
  const parts = trimmed.split("@");
  if (
    parts.length !== 2 ||
    !parts[0] ||
    parts[1].length < 3 ||
    !parts[1].includes(".") ||
    parts[1].startsWith(".") ||
    parts[1].endsWith(".")
  ) {
    return null;
  }
  const encoded = encodeURIComponent(trimmed)
    .replace(/%40/g, "@")
    .replace(/[()]/g, (ch) => (ch === "(" ? "%28" : "%29"));
  return `mailto:${encoded}`;
}

export function safeTelHref(raw) {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 40) return null;
  const cleaned = trimmed.replace(/[\s\-().]/g, "");
  return /^\+?\d{5,20}$/.test(cleaned) ? `tel:${cleaned}` : null;
}

export function hasText(s) {
  return !!s && s.trim().length > 0;
}

export function ContactLine({ pi }) {
  const items = [];

  const mailHref = safeMailtoHref(pi.email);
  if (mailHref) items.push({ label: pi.email.trim(), href: mailHref });
  const telHref = safeTelHref(pi.phone);
  if (telHref) items.push({ label: pi.phone.trim(), href: telHref });
  if (typeof pi.location === "string" && pi.location.trim()) {
    const loc = pi.location.trim();
    items.push({
      label: loc,
      href: `https://maps.google.com/?q=${encodeURIComponent(loc.slice(0, 200))}`,
    });
  }

  if (Array.isArray(pi.links) && pi.links.length > 0) {
    pi.links.forEach((link) => {
      if (!link) return;
      const { label, url } = link;
      const href = typeof label === "string" && label.trim() ? safeHref(url) : null;
      if (href) {
        items.push({ label: label.trim(), href });
      }
    });
  } else {
    const href1 = typeof pi.link1Label === "string" && pi.link1Label.trim() ? safeHref(pi.link1Url) : null;
    if (href1) {
      items.push({ label: pi.link1Label.trim(), href: href1 });
    }
    const href2 = typeof pi.link2Label === "string" && pi.link2Label.trim() ? safeHref(pi.link2Url) : null;
    if (href2) {
      items.push({ label: pi.link2Label.trim(), href: href2 });
    }
  }

  if (items.length === 0) return null;

  return (
    <span>
      {items.map((item, idx) => (
        <span key={`${item.href}-${idx}`}>
          {idx > 0 && <span className="mx-1 select-none">·</span>}
          <a
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:underline"
            style={{ color: "inherit" }}
          >
            {item.label}
          </a>
        </span>
      ))}
    </span>
  );
}

export function BulletLines({ text, className = "" }) {
  const lines = text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0) return null;
  return (
    <ul className={`mt-0.5 space-y-0.5 ${className}`}>
      {lines.map((line, i) => (
        <li key={i} className="flex gap-1.5">
          <span className="mt-[2px] shrink-0 select-none">●</span>
          <span className="text-justify">
            {line.replace(/^[•●\-*]\s*/, "")}
          </span>
        </li>
      ))}
    </ul>
  );
}

export function SkillLines({ skills }) {
  return (
    <div className="mt-1 space-y-1 text-[0.905em] text-left">
      {skills.map((skill, i) => {
        const [category, ...rest] = skill.split(":");
        const details = rest.join(":").trim();
        if (!details) return <div key={i}>{skill}</div>;
        return (
          <div key={i}>
            <span className="font-semibold">{category.trim()}:</span> {details}
          </div>
        );
      })}
    </div>
  );
}
