import { DEFAULT_SECTION_ORDER } from "@/app/(main)/resume/_components/SectionOrderForm";

function safeMdUrl(raw) {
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
    if (!parsed.hostname || !parsed.hostname.includes(".")) return null;
    return parsed
      .toString()
      .replace(/[()<>]/g, (ch) => ({ "(": "%28", ")": "%29", "<": "%3C", ">": "%3E" }[ch]));
  } catch {
    return null;
  }
}

function safeMdMailto(raw) {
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

function singleLine(raw) {
  if (typeof raw !== "string") return "";
  return raw.replace(/[\r\n]+/g, " ").trim();
}

function escapeMdText(raw) {
  if (typeof raw !== "string") return "";
  return raw
    .replace(/\\/g, "\\\\")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/([*_`~[\]])/g, "\\$1")
    .replace(/^(#{1,6}|[-+](?=\s)|-{3,}$)/gm, "\\$&");
}

function escapeMdLinkLabel(raw) {
  return escapeMdText(singleLine(raw));
}

function gpaLabel(gpa) {
  const clean = singleLine(gpa);
  if (!clean) return "";
  return clean.includes("%") ? escapeMdText(clean) : `GPA ${escapeMdText(clean)}`;
}

function contactLine(pi) {
  const parts = [];
  const phone = singleLine(pi.phone);
  if (phone) parts.push(escapeMdText(phone));
  const mailTarget = safeMdMailto(pi.email);
  if (mailTarget) {
    const safeEmail = escapeMdLinkLabel(pi.email);
    parts.push(`[${safeEmail}](${mailTarget})`);
  }

  if (Array.isArray(pi.links) && pi.links.length > 0) {
    for (const l of pi.links) {
      if (!l || typeof l !== "object") continue;
      const label = singleLine(l.label);
      const href = label ? safeMdUrl(l.url) : null;
      if (href) {
        parts.push(`[${escapeMdLinkLabel(label)}](${href})`);
      }
    }
  } else {
    const label1 = singleLine(pi.link1Label);
    const href1 = label1 ? safeMdUrl(pi.link1Url) : null;
    if (href1) {
      parts.push(`[${escapeMdLinkLabel(label1)}](${href1})`);
    }
    const label2 = singleLine(pi.link2Label);
    const href2 = label2 ? safeMdUrl(pi.link2Url) : null;
    if (href2) {
      parts.push(`[${escapeMdLinkLabel(label2)}](${href2})`);
    }
  }

  const location = singleLine(pi.location);
  if (location) parts.push(escapeMdText(location));
  return parts.join(" · ");
}

function bulletLines(text) {
  if (typeof text !== "string") return "";
  return text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => `- ${escapeMdText(l.startsWith("●") ? l.slice(1).trim() : l)}`)
    .join("\n");
}

export function generateMarkdown(data) {
  if (!data || typeof data !== "object") return "";
  const pi = data.personalInfo && typeof data.personalInfo === "object" ? data.personalInfo : {};
  const order = Array.isArray(data.sectionOrder) && data.sectionOrder.length
    ? data.sectionOrder
    : DEFAULT_SECTION_ORDER;
  const hidden = new Set(Array.isArray(data.hiddenSections) ? data.hiddenSections : []);
  const lines = [];

  const fullName = singleLine(pi.fullName);
  const profession = singleLine(pi.profession);
  if (fullName) lines.push(`# ${escapeMdText(fullName)}`);
  if (profession) lines.push(`**${escapeMdText(profession)}**`);
  const contact = contactLine(pi);
  if (contact) lines.push(`\n${contact}`);
  lines.push("");

  const sectionMap = new Map([
    ["summary", () => {
      if (typeof data.professionalSummary !== "string" || !data.professionalSummary.trim()) return;
      lines.push("## Professional Summary", "");
      lines.push(escapeMdText(data.professionalSummary.trim()));
      lines.push("");
    }],
    ["experience", () => {
      if (!Array.isArray(data.experience) || !data.experience.length) return;
      lines.push("## Professional Experience", "");
      for (const e of data.experience) {
        if (!e || typeof e !== "object") continue;
        const title = [singleLine(e.position), singleLine(e.company)].filter(Boolean).map(escapeMdText).join(" - ");
        const dates = [singleLine(e.startDate), e.isCurrent ? "Present" : singleLine(e.endDate)].filter(Boolean).map(escapeMdText).join(" – ");
        lines.push(`### ${title}`);
        if (dates) lines.push(`*${dates}*`);
        lines.push("");
        if (typeof e.description === "string" && e.description.trim()) {
          lines.push(bulletLines(e.description));
          lines.push("");
        }
      }
    }],
    ["education", () => {
      if (!Array.isArray(data.education) || !data.education.length) return;
      lines.push("## Education", "");
      for (const e of data.education) {
        if (!e || typeof e !== "object") continue;
        lines.push(`### ${escapeMdText(singleLine(e.institution))}`);
        const deg = [singleLine(e.degree), singleLine(e.field)].filter(Boolean).map(escapeMdText).join(", ");
        const gpa = gpaLabel(e.gpa);
        const meta = [deg, gpa].filter(Boolean).join(" · ");
        if (meta) lines.push(meta);
        const gradDate = singleLine(e.graduationDate);
        if (gradDate) lines.push(`*${escapeMdText(gradDate)}*`);
        lines.push("");
      }
    }],
    ["projects", () => {
      if (!Array.isArray(data.projects) || !data.projects.length) return;
      lines.push("## Projects", "");
      for (const p of data.projects) {
        if (!p || typeof p !== "object") continue;
        const rawTitle = [singleLine(p.name), singleLine(p.type)].filter(Boolean).join(" - ");
        const name = escapeMdText(rawTitle);
        const href = safeMdUrl(p.link);
        if (href) {
          lines.push(`### [${escapeMdLinkLabel(rawTitle)}](${href})`);
        } else {
          lines.push(`### ${name}`);
        }
        lines.push("");
        if (typeof p.description === "string" && p.description.trim()) {
          lines.push(bulletLines(p.description));
          lines.push("");
        }
      }
    }],
    ["skills", () => {
      if (!Array.isArray(data.skills) || !data.skills.length) return;
      lines.push("## Skills", "");
      for (const s of data.skills) {
        if (typeof s !== "string") continue;
        const clean = singleLine(s);
        if (!clean) continue;
        const [cat, ...rest] = clean.split(":");
        const detail = rest.join(":").trim();
        lines.push(
          detail
            ? `- **${escapeMdText(cat.trim())}:** ${escapeMdText(detail)}`
            : `- ${escapeMdText(clean)}`
        );
      }
      lines.push("");
    }],
  ]);

  for (const key of order) {
    if (hidden.has(key)) continue;
    sectionMap.get(key)?.();
  }

  return lines.join("\n").replace(/\n{3,}/g, "\n\n").trimEnd();
}

export function downloadMarkdown(data) {
  const md = generateMarkdown(data);
  const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  const fullName =
    typeof data?.personalInfo?.fullName === "string"
      ? data.personalInfo.fullName
      : "resume";
  const rawName = fullName
    .toLowerCase()
    .replace(/\s+/g, "_")
    .replace(/[^a-z0-9_-]/g, "")
    .slice(0, 60);
  const name = rawName || "resume";
  a.download = `${name}_resume.md`;
  a.click();
  URL.revokeObjectURL(url);
}
