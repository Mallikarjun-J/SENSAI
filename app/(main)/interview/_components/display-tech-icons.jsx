"use client";

import { useState } from "react";
import {
  techMappings,
  techIconFiles,
  darkTechIconClasses,
} from "@/constants/interview";

const CDN_BASE = "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons";

const TOOLTIP_BASE_CLASS =
  "pointer-events-none absolute bottom-full mb-1.5 hidden group-hover:block px-2 py-0.5 text-xs text-white bg-zinc-900 border border-white/15 rounded-md shadow-md z-50";

/**
 * Normalizes a skill/technology label and resolves its Devicon folder slug.
 * Returns null for non-tool domain skills (e.g. "Project Management", "SDLC").
 */
function resolveTechSlug(tech) {
  const cleaned = String(tech ?? "")
    .trim()
    .replace(/\s*\([^)]*\)/g, "")
    .toLowerCase();
  if (!cleaned) return null;

  const candidates = [
    cleaned,
    cleaned.replace(/\s+/g, ""),
    cleaned.replace(/\.js$/, "").replace(/\s+/g, ""),
    cleaned.replace(/[^a-z0-9]/g, ""),
  ];

  for (const candidate of candidates) {
    if (techMappings[candidate]) return techMappings[candidate];
  }
  return null;
}

/**
 * Resolves a tech name to its Devicon CDN URL and optional dark-surface contrast class.
 */
function getTechIconConfig(tech) {
  const slug = resolveTechSlug(tech);
  if (!slug) return null;

  const fileName = techIconFiles[slug] ?? `${slug}-original.svg`;
  return {
    src: `${CDN_BASE}/${slug}/${fileName}`,
    invertClass: darkTechIconClasses[slug] ?? "",
  };
}

/**
 * Builds a concise 1-2 character monogram fallback for non-icon skills or CDN errors.
 */
function getSkillInitials(tech) {
  const words = String(tech ?? "")
    .trim()
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .split(/[\s/_.-]+/)
    .filter(Boolean);

  if (words.length === 0) return "?";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

/**
 * Renders up to 3 tech stack icons from the Devicon CDN, with high-contrast
 * monogram fallbacks for non-library skills or failed icon loads.
 */
const DisplayTechIcons = ({ techStack }) => {
  const [failedUrls, setFailedUrls] = useState({});

  if (!techStack?.length) return null;

  const visible = techStack.slice(0, 3);
  const extra = techStack.length - visible.length;

  return (
    <div className="flex items-center gap-1.5">
      {visible.map((tech, index) => {
        const icon = getTechIconConfig(tech);
        const showImage = Boolean(icon && !failedUrls[icon.src]);

        return (
          <div
            key={`${tech}-${index}`}
            className="relative group"
            style={{ zIndex: visible.length - index }}
          >
            <div className="flex items-center justify-center size-8 rounded-full bg-white/10 border border-white/20 overflow-hidden">
              {showImage ? (
                /* Use native <img> for external Devicon SVGs without dangerouslyAllowSVG */
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={icon.src}
                  alt={tech}
                  width={20}
                  height={20}
                  loading="lazy"
                  decoding="async"
                  className={`size-5 object-contain ${icon.invertClass}`.trim()}
                  onError={() =>
                    setFailedUrls((prev) =>
                      prev[icon.src] ? prev : { ...prev, [icon.src]: true }
                    )
                  }
                />
              ) : (
                <span
                  aria-label={tech}
                  className="text-[11px] font-semibold tracking-tight text-zinc-200 select-none leading-none"
                >
                  {getSkillInitials(tech)}
                </span>
              )}
            </div>
            {/* Tooltip */}
            <span
              className={`${TOOLTIP_BASE_CLASS} whitespace-nowrap ${
                index === 0 ? "left-0" : "left-1/2 -translate-x-1/2"
              }`}
            >
              {tech}
            </span>
          </div>
        );
      })}

      {extra > 0 && (
        <div className="relative group">
          <div className="flex items-center justify-center size-8 rounded-full bg-white/10 border border-white/20 text-xs text-zinc-200 font-medium select-none">
            +{extra}
          </div>
          <span
            className={`${TOOLTIP_BASE_CLASS} left-1/2 -translate-x-1/2 w-max max-w-52 py-1 text-center`}
          >
            {techStack.slice(3).join(", ")}
          </span>
        </div>
      )}
    </div>
  );
};

export default DisplayTechIcons;
