"use client";
import { FileText, Columns2, AlignLeft, Terminal, UserSquare2 } from "lucide-react";

const TEMPLATES = [
  { id: "classic", name: "Classic",  hint: "Centered formal layout",            icon: FileText },
  { id: "modern",  name: "Modern",   hint: "Accent header, bordered entries",   icon: Columns2 },
  { id: "minimal", name: "Minimal",  hint: "Clean left-bar sections",           icon: AlignLeft },
  { id: "tech",    name: "Tech",     hint: "Software engineering & FAANG layout", icon: Terminal },
  { id: "photo",   name: "Creative", hint: "Sidebar with candidate photo",      icon: UserSquare2 },
];

export function TemplateSelector({ value, onChange }) {
  return (
    <div className="space-y-1.5">
      <div className="text-sm font-semibold mb-2">Templates</div>
      {TEMPLATES.map((t) => {
        const Icon = t.icon;
        return (
          <button
            key={t.id}
            type="button"
            onClick={() => onChange(t.id)}
            className={`w-full rounded-lg border p-3 text-left transition-all ${
              value === t.id
                ? "border-primary bg-primary/10 shadow-sm shadow-primary/20"
                : "border-white/10 bg-white/5 hover:bg-white/10"
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Icon className="h-4 w-4 shrink-0 text-white/80" />
              <div>
                <div className="text-sm font-medium">{t.name}</div>
                <div className="text-xs text-muted-foreground">{t.hint}</div>
              </div>
              {value === t.id && (
                <div className="ml-auto h-2 w-2 rounded-full bg-primary" />
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
}
