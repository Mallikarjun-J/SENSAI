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

function escapeMdText(raw) {
  return String(raw ?? "")
    .replace(/\\/g, "\\\\")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/([*_`~[\]])/g, "\\$1");
}

function escapeMdLinkLabel(raw) {
  return escapeMdText(raw);
}

function gpaLabel(gpa) {
  if (!gpa?.trim()) return "";
  return gpa.includes("%") ? escapeMdText(gpa.trim()) : `GPA ${escapeMdText(gpa.trim())}`;
}

function contactLine(pi) {
  const parts = [];
  if (pi.phone?.trim()) parts.push(escapeMdText(pi.phone.trim()));
  if (pi.email?.trim()) {
    const safeEmail = escapeMdLinkLabel(pi.email.trim());
    const mailTarget = encodeURIComponent(pi.email.trim())
      .replace(/%40/g, "@")
      .replace(/[()]/g, (ch) => (ch === "(" ? "%28" : "%29"));
    parts.push(`[${safeEmail}](mailto:${mailTarget})`);
  }

  if (Array.isArray(pi.links) && pi.links.length > 0) {
    for (const l of pi.links) {
      const href = l?.label?.trim() ? safeMdUrl(l.url) : null;
      if (href) {
        parts.push(`[${escapeMdLinkLabel(l.label.trim())}](${href})`);
      }
    }
  } else {
    const href1 = pi.link1Label?.trim() ? safeMdUrl(pi.link1Url) : null;
    if (href1) {
      parts.push(`[${escapeMdLinkLabel(pi.link1Label.trim())}](${href1})`);
    }
    const href2 = pi.link2Label?.trim() ? safeMdUrl(pi.link2Url) : null;
    if (href2) {
      parts.push(`[${escapeMdLinkLabel(pi.link2Label.trim())}](${href2})`);
    }
  }

  if (pi.location?.trim()) parts.push(escapeMdText(pi.location.trim()));
  return parts.join(" · ");
}

function bulletLines(text) {
  return text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => `- ${escapeMdText(l.startsWith("●") ? l.slice(1).trim() : l)}`)
    .join("\n");
}

export function generateMarkdown(data) {
  const pi = data.personalInfo ?? {};
  const order = data.sectionOrder?.length ? data.sectionOrder : DEFAULT_SECTION_ORDER;
  const hidden = new Set(data.hiddenSections ?? []);
  const lines = [];

  if (pi.fullName?.trim()) lines.push(`# ${escapeMdText(pi.fullName.trim())}`);
  if (pi.profession?.trim()) lines.push(`**${escapeMdText(pi.profession.trim())}**`);
  const contact = contactLine(pi);
  if (contact) lines.push(`\n${contact}`);
  lines.push("");

  const sectionMap = {
    summary: () => {
      if (!data.professionalSummary?.trim()) return;
      lines.push("## Professional Summary", "");
      lines.push(escapeMdText(data.professionalSummary.trim()));
      lines.push("");
    },
    experience: () => {
      if (!data.experience?.length) return;
      lines.push("## Professional Experience", "");
      for (const e of data.experience) {
        const title = [e.position, e.company].filter(Boolean).map(escapeMdText).join(" - ");
        const dates = [e.startDate, e.isCurrent ? "Present" : e.endDate].filter(Boolean).map(escapeMdText).join(" – ");
        lines.push(`### ${title}`);
        if (dates) lines.push(`*${dates}*`);
        lines.push("");
        if (e.description?.trim()) {
          lines.push(bulletLines(e.description));
          lines.push("");
        }
      }
    },
    education: () => {
      if (!data.education?.length) return;
      lines.push("## Education", "");
      for (const e of data.education) {
        lines.push(`### ${escapeMdText(e.institution)}`);
        const deg = [e.degree, e.field].filter(Boolean).map(escapeMdText).join(", ");
        const gpa = gpaLabel(e.gpa);
        const meta = [deg, gpa].filter(Boolean).join(" · ");
        if (meta) lines.push(meta);
        if (e.graduationDate) lines.push(`*${escapeMdText(e.graduationDate)}*`);
        lines.push("");
      }
    },
    projects: () => {
      if (!data.projects?.length) return;
      lines.push("## Projects", "");
      for (const p of data.projects) {
        const name = [p.name, p.type].filter(Boolean).map(escapeMdText).join(" - ");
        const href = safeMdUrl(p.link);
        if (href) {
          lines.push(`### [${escapeMdLinkLabel([p.name, p.type].filter(Boolean).join(" - "))}](${href})`);
        } else {
          lines.push(`### ${name}`);
        }
        lines.push("");
        if (p.description?.trim()) {
          lines.push(bulletLines(p.description));
          lines.push("");
        }
      }
    },
    skills: () => {
      if (!data.skills?.length) return;
      lines.push("## Skills", "");
      for (const s of data.skills) {
        const [cat, ...rest] = s.split(":");
        const detail = rest.join(":").trim();
        lines.push(
          detail
            ? `- **${escapeMdText(cat.trim())}:** ${escapeMdText(detail)}`
            : `- ${escapeMdText(s)}`
        );
      }
      lines.push("");
    },
  };

  for (const key of order) {
    if (hidden.has(key)) continue;
    sectionMap[key]?.();
  }

  return lines.join("\n").replace(/\n{3,}/g, "\n\n").trimEnd();
}

export function downloadMarkdown(data) {
  const md = generateMarkdown(data);
  const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  const rawName = (data.personalInfo?.fullName ?? "resume")
    .toLowerCase()
    .replace(/\s+/g, "_")
    .replace(/[^a-z0-9_-]/g, "")
    .slice(0, 60);
  const name = rawName || "resume";
  a.download = `${name}_resume.md`;
  a.click();
  URL.revokeObjectURL(url);
}
