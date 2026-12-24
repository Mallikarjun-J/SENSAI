"use client";

import React, { useState } from "react";
import MDEditor from "@uiw/react-md-editor";
import rehypeSanitize from "rehype-sanitize";
import { Button } from "@/components/ui/button";
import { Copy, Check, Eye, Edit3, UserCheck, Loader2, Save } from "lucide-react";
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

const CoverLetterPreview = ({ content: initialContent = "", id }) => {
  const [content, setContent] = useState(initialContent);
  const [copied, setCopied] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [autoFilling, setAutoFilling] = useState(false);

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
          ["your name", "candidate name", "full name", "name"],
          info.candidateName
        );
      }
      if (info.hasRealEmail && info.candidateEmail !== "[Your Email]") {
        registerGroup(
          "email",
          ["your email", "candidate email", "email address", "email"],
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
            "phone",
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
        ["date", "today's date", "current date"],
        info.currentDate
      );

      const filledFields = new Set();
      const placeholderRegex =
        /\[(Your Name|Candidate Name|Full Name|Name|Your Email|Candidate Email|Email Address|Email|Your Phone Number|Your Phone|Candidate Phone|Phone Number|Phone|Your LinkedIn Profile\/Portfolio URL|Your LinkedIn Profile|Your Portfolio URL|LinkedIn Profile|Portfolio URL|LinkedIn\/Portfolio URL|Your Portfolio\/LinkedIn URL|Date|Today's Date|Current Date)\]/gi;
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
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleAutoFill}
              disabled={autoFilling}
              className="bg-white text-black border border-white/25 hover:bg-white/90 hover:text-black"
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
                className="bg-white text-black border border-white/25 hover:bg-white/90"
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

        {/* Markdown Editor / Preview with line-break preservation */}
        <MDEditor
          value={content}
          onChange={(val) => setContent(val ?? "")}
          preview={isEditing ? "edit" : "preview"}
          height={960}
          visibleDragbar={false}
          previewOptions={{
            style: {
              whiteSpace: "pre-line",
            },
            rehypePlugins: [[rehypeSanitize]],
          }}
        />
      </div>
    </div>
  );
};

export default CoverLetterPreview;
