"use client";
import { useRef, useEffect, useState } from "react";
import { ClassicTemplate } from "../_templates/ClassicTemplate";
import { ModernTemplate } from "../_templates/ModernTemplate";
import { MinimalTemplate } from "../_templates/MinimalTemplate";
import { PhotoTemplate } from "../_templates/PhotoTemplate";
import { TechTemplate } from "../_templates/TechTemplate";
import { getFontConfig } from "./FontSelector";

const A4_W = 794;
const A4_H = 1123;
const PADDING = 36;

export function ResumePreview({ data }) {
  const Template =
    data.template === "modern"
      ? ModernTemplate
      : data.template === "minimal"
        ? MinimalTemplate
        : data.template === "photo"
          ? PhotoTemplate
          : data.template === "tech"
            ? TechTemplate
            : ClassicTemplate;

  const wrapperRef = useRef(null);
  const [panelScale, setPanelScale] = useState(1);

  // Font config - read from data.font (set in BuilderClient state) or
  // fall back to personalInfo._font (where it's persisted in DB)
  const fontConfig = getFontConfig(data.font ?? data.personalInfo?._font);

  // Inject Google Fonts link into <head> when font changes (origin-checked)
  useEffect(() => {
    if (!fontConfig.url) return; // system font - nothing to load
    let safeFontUrl = "";
    try {
      const parsed = new URL(fontConfig.url);
      if (parsed.protocol === "https:" && parsed.hostname === "fonts.googleapis.com") {
        safeFontUrl = parsed.toString();
      }
    } catch {
      return;
    }
    if (!safeFontUrl) return;
    const existing = document.querySelector(`link[data-resume-font]`);
    if (existing) existing.remove();
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = safeFontUrl;
    link.setAttribute("data-resume-font", fontConfig.id);
    document.head.appendChild(link);
    return () => link.remove();
  }, [fontConfig.url, fontConfig.id]);

  // Apply the user's chosen font size directly - no auto-shrink in preview.
  // Clamp to [7, 14] and treat legacy scale values (≤ 2) or non-finite values as 10.5pt.
  const rawScale = Number(data.fontScale);
  const fontSize =
    Number.isFinite(rawScale) && rawScale > 2
      ? Math.min(14, Math.max(7, rawScale))
      : 10.5;

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const update = () => {
      const w = el.clientWidth || A4_W;
      setPanelScale(Math.min(1, w / A4_W));
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const safeAccent =
    typeof data.ascentColor === "string" && /^#[0-9a-fA-F]{6}$/.test(data.ascentColor)
      ? data.ascentColor
      : "#a78bfa";

  return (
    <div ref={wrapperRef} className="w-full" style={{ height: A4_H * panelScale }}>
      <div
        id="resume-print-root"
        style={{
          width: A4_W,
          height: A4_H,
          transformOrigin: "top left",
          transform: `scale(${panelScale})`,
          background: "white",
          boxShadow: "0 8px 40px rgba(0,0,0,0.35)",
          overflow: "hidden",
          position: "relative",
          boxSizing: "border-box",
        }}
      >
        <div
          data-content
          style={{
            width: "100%",
            padding: PADDING,
            fontSize: `${fontSize}pt`,
            fontFamily: fontConfig.family,
            lineHeight: 1.35,
            boxSizing: "border-box",
            textAlign: "justify",
            "--accent": safeAccent,
          }}
        >
          <Template data={data} />
        </div>
      </div>
    </div>
  );
}
