"use client";

import React, { useMemo, useState } from "react";
import MDEditor from "@uiw/react-md-editor";
import rehypeSanitize from "rehype-sanitize";
import { Button } from "@/components/ui/button";
import { AlertCircle, Copy, Check, Eye, Edit3, UserCheck, Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { updateCoverLetter, getUserContactInfo } from "@/actions/cover-letter";

/** Convert raw markdown into clean plain text for pasting without syntax artifacts (e.g. asterisks) */
function markdownToPlainText(md) {
  if (!md) return "";
  return md
    // Bold & italic (non-backtracking line-bounded matches)
    .replace(/\*\*\*([^*\r\n]+)\*\*\*/g, "$1")
    .replace(/\*\*([^*\r\n]+)\*\*/g, "$1")
    .replace(/\*([^*\r\n]+)\*/g, "$1")
    .replace(/___([^_\r\n]+)___/g, "$1")
    .replace(/__([^_\r\n]+)__/g, "$1")
    .replace(/_([^_\r\n]+)_/g, "$1")
    // Headers
    .replace(/^#{1,6}\s+/gm, "")
    // Links [text](url) -> url if text is placeholder or identical, else text
    .replace(/\[([^\[\]]{1,500})\]\(([^)\r\n]{1,1000})\)/g, (match, text, url) => {
      return text.trim() === url.trim() ? text : `${text} (${url})`;
    })
    // Blockquotes
    .replace(/^>\s+/gm, "")
    // Horizontal rules
    .replace(/^(-{3,}|\*{3,}|_{3,})$/gm, "")
    .trim();
}

function findUnresolvedPlaceholders(md) {
  if (typeof md !== "string" || !md) return [];
  const seen = new Set();
  const re = /\[([A-Za-z][^\]\r\n]{1,48})\](?!\()/g;
  let match;
  while ((match = re.exec(md)) !== null) {
    const token = match[0];
    if (!seen.has(token)) seen.add(token);
  }
  return [...seen].slice(0, 6);
}

const CoverLetterPreview = ({ content: initialContent = "", id }) => {
  const [content, setContent] = useState(initialContent);
  const [copied, setCopied] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [autoFilling, setAutoFilling] = useState(false);
  const unresolvedPlaceholders = useMemo(
    () => findUnresolvedPlaceholders(content),
    [content]
  );

  // Copy clean formatted letter (without ** or raw markdown syntax)
  const handleCopyClean = async () => {
    const plainText = markdownToPlainText(content);
    try {
      if (typeof window !== "undefined" && navigator.clipboard && window.ClipboardItem) {
        // Rich text HTML version for email clients and word processors
        const htmlFormatted = `<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 15px; line-height: 1.6; color: #111; white-space: pre-line;">${
          content
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
            .replace(/\*(.*?)\*/g, "<em>$1</em>")
        }</div>`;

        const plainBlob = new Blob([plainText], { type: "text/plain" });
        const htmlBlob = new Blob([htmlFormatted], { type: "text/html" });

        await navigator.clipboard.write([
          new ClipboardItem({
            "text/plain": plainBlob,
            "text/html": htmlBlob,
          }),
        ]);
      } else {
        await navigator.clipboard.writeText(plainText);
      }
      setCopied(true);
      toast.success("Copied clean cover letter (no markdown syntax)!");
      setTimeout(() => setCopied(false), 2500);
    } catch {
      try {
        await navigator.clipboard.writeText(plainText);
        setCopied(true);
        toast.success("Copied clean cover letter!");
        setTimeout(() => setCopied(false), 2500);
      } catch {
        toast.error("Failed to copy to clipboard");
      }
    }
  };

  const handleSave = async () => {
    if (!id) return;
    setSaving(true);
    try {
      await updateCoverLetter(id, content);
      toast.success("Cover letter saved successfully!");
      setIsEditing(false);
    } catch {
      toast.error("Failed to save cover letter");
    } finally {
      setSaving(false);
    }
  };

  const handleAutoFill = async () => {
    setAutoFilling(true);
    try {
      const info = await getUserContactInfo();
      if (!info) {
        toast.error("Could not fetch user profile/resume info.");
        return;
      }

      const replacements = new Map();
      const registerGroup = (field, tokens, value) => {
        for (const token of tokens) {
          replacements.set(token, { field, value });
        }
      };

      if (info.hasRealName && info.candidateName !== "[Your Name]") {
        registerGroup(
          "name",
          ["your name", "candidate name", "full name"],
          info.candidateName
        );
      }
      if (info.hasRealEmail && info.candidateEmail !== "[Your Email]") {
        registerGroup(
          "email",
          ["your email", "candidate email", "email address"],
          info.candidateEmail
        );
      }
      if (info.hasRealPhone && info.candidatePhone !== "[Your Phone Number]") {
        registerGroup(
          "phone",
          [
            "your phone number",
            "your phone",
            "candidate phone",
            "phone number",
          ],
          info.candidatePhone
        );
      }
      if (
        info.hasRealLink &&
        info.candidateLink !== "[Your LinkedIn Profile/Portfolio URL]"
      ) {
        registerGroup(
          "link",
          [
            "your linkedin profile/portfolio url",
            "your linkedin profile",
            "your portfolio url",
            "linkedin profile",
            "portfolio url",
            "linkedin/portfolio url",
            "your portfolio/linkedin url",
          ],
          info.candidateLink
        );
      }
      registerGroup(
        "date",
        ["today's date", "current date"],
        info.currentDate
      );

      const filledFields = new Set();
      const placeholderRegex =
        /\[(Your Name|Candidate Name|Full Name|Your Email|Candidate Email|Email Address|Your Phone Number|Your Phone|Candidate Phone|Phone Number|Your LinkedIn Profile\/Portfolio URL|Your LinkedIn Profile|Your Portfolio URL|LinkedIn Profile|Portfolio URL|LinkedIn\/Portfolio URL|Your Portfolio\/LinkedIn URL|Today's Date|Current Date)\]/gi;
      const updated = content.replace(placeholderRegex, (match, token) => {
        const entry = replacements.get(token.toLowerCase());
        if (!entry) return match;
        filledFields.add(entry.field);
        return entry.value;
      });
      const filledCount = filledFields.size;

      if (updated === content) {
        toast.info("No matching placeholders found to fill.");
      } else {
        setContent(updated);
        toast.success(`Filled ${filledCount} detail${filledCount === 1 ? "" : "s"} from your profile/resume!`);
      }
    } catch {
      toast.error("Failed to auto-fill details");
    } finally {
      setAutoFilling(false);
    }
  };

  return (
    <div className="pt-2">
      {/* Unified Document Container (Merged Toolbar + Editor/Preview) */}
      <div
        className="rounded-xl overflow-hidden border border-white/15 bg-[#0e0e11] [&_.w-md-editor]:!bg-transparent [&_.w-md-editor]:!shadow-none [&_.w-md-editor-toolbar]:!bg-[#141417] [&_.w-md-editor-toolbar]:!border-b [&_.w-md-editor-toolbar]:!border-white/10 [&_.w-md-editor-content]:!bg-transparent [&_.wmde-markdown]:!bg-transparent [&_.wmde-markdown]:!text-[#E4E4E7] [&_.wmde-markdown]:!whitespace-pre-line [&_.wmde-markdown_p]:!whitespace-pre-line [&_.wmde-markdown_div]:!whitespace-pre-line [&_.w-md-editor-preview]:!whitespace-pre-line [&_.w-md-editor-preview_p]:!whitespace-pre-line"
        data-color-mode="dark"
      >
        {/* Integrated Action Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#141417] px-3 py-2.5">
          {/* Mode switch */}
          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              variant={!isEditing ? "secondary" : "ghost"}
              onClick={() => setIsEditing(false)}
            >
              <Eye className="h-4 w-4" />
              Preview
            </Button>
            <Button
              type="button"
              variant={isEditing ? "secondary" : "ghost"}
              onClick={() => setIsEditing(true)}
            >
              <Edit3 className="h-4 w-4" />
              Edit
            </Button>
          </div>

          {/* Action buttons */}
          <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center">
            <Button
              type="button"
              variant="outline"
              onClick={handleAutoFill}
              disabled={autoFilling}
              className="border-white/15 bg-transparent text-white hover:bg-white/10 hover:text-white"
              title="Replace [Your Name], [Your Email], etc. with available profile/resume data"
            >
              {autoFilling ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <UserCheck className="h-4 w-4" />
              )}
              Fill Available Info
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={handleCopyClean}
              className="border-white/15 bg-transparent text-white hover:bg-white/10 hover:text-white"
              title="Copy clean letter without markdown asterisks or syntax"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4" />
                  Copied Clean
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  Copy Clean Text
                </>
              )}
            </Button>

            {id && (
              <Button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="col-span-2 bg-white text-black border border-white/25 hover:bg-white/90 sm:col-span-1"
              >
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                Save Changes
              </Button>
            )}
          </div>
        </div>

        {/* Unresolved placeholder hint */}
        {unresolvedPlaceholders.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/20 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200">
            <div className="flex min-w-0 items-start gap-2">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
              <p className="min-w-0 break-words leading-snug">
                <span className="font-medium text-amber-100">
                  {unresolvedPlaceholders.length}{" "}
                  {unresolvedPlaceholders.length === 1 ? "placeholder" : "placeholders"} still to fill:
                </span>{" "}
                {unresolvedPlaceholders.join(", ")}
              </p>
            </div>
            {!isEditing && (
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="shrink-0 cursor-pointer font-medium text-amber-100 underline-offset-2 hover:underline"
              >
                Edit to update
              </button>
            )}
          </div>
        )}

        {/* Clean read-only Preview (no disabled toolbar / fixed scrollbar) vs MDEditor in Edit mode */}
        {isEditing ? (
          <MDEditor
            value={content}
            onChange={(val) => setContent(val ?? "")}
            preview="edit"
            height={640}
            visibleDragbar={false}
            previewOptions={{
              style: {
                whiteSpace: "pre-line",
              },
              rehypePlugins: [[rehypeSanitize]],
            }}
          />
        ) : (
          <div className="p-5 sm:p-8">
            <MDEditor.Markdown
              source={content}
              rehypePlugins={[[rehypeSanitize]]}
              style={{
                backgroundColor: "transparent",
                color: "#E4E4E7",
                whiteSpace: "pre-line",
              }}
              className="[overflow-wrap:anywhere] [&_a]:break-all [&_a]:text-sky-300"
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default CoverLetterPreview;
